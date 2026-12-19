"""Loopback-only static preview, no API proxy. The public build never contains a key."""
import os,pathlib,ctypes,secrets,webbrowser,sys
from ctypes import wintypes
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from urllib.parse import urlsplit
from threading import Timer
import json,re

def windows_key():
    if os.name!='nt': return ''
    path=pathlib.Path(os.environ['LOCALAPPDATA'])/'JiangAnGuide'/'saig23.dpapi'
    if not path.exists():return ''
    class Data(ctypes.Structure):
        _fields_=[('size',wintypes.DWORD),('data',ctypes.c_void_p)]
    encrypted=bytes.fromhex(path.read_text('ascii').strip())
    memory=ctypes.create_string_buffer(encrypted)
    src=Data(len(encrypted),ctypes.addressof(memory))
    dest=Data()
    if not ctypes.windll.crypt32.CryptUnprotectData(ctypes.byref(src),None,None,None,None,1,ctypes.byref(dest)):
        return ''
    try:return ctypes.string_at(dest.data,dest.size).decode('utf-16-le')
    finally:ctypes.windll.kernel32.LocalFree(ctypes.c_void_p(dest.data))

def preview():
    if __package__:from .map_local import local_map
    else:from map_local import local_map
    try:key=windows_key()
    except (ValueError,OSError,UnicodeError):key=''
    if not re.fullmatch('sk-[a-zA-Z0-9_-]{12,}',key):key=''
    page=(pathlib.Path(__file__).resolve().parents[1]/'dist/index.html').read_bytes()
    if key:
        inject='<script>window.__localGuideKey='+json.dumps(key)+';document.currentScript.remove()</script>'
        page=page.replace(b'<head>',b'<head>'+inject.encode(),1)
    nonce='/'+secrets.token_urlsafe(32)
    page=page.replace(b'<head>',b'<head><script>window.__localMapUrl="'+nonce.encode()+b'/map-config";document.currentScript.remove()</script>',1)
    class Handler(BaseHTTPRequestHandler):
        def log_message(self,*args):pass
        def do_GET(self):
            path=urlsplit(self.path).path
            if path=='/amap-tour.html' and self.headers.get('Host')=='localhost:'+str(server.server_port):
                content=(pathlib.Path(__file__).resolve().parents[1]/'dist/amap-tour.html').read_bytes()
                self.send_response(200)
                self.send_header('Content-Type','text/html; charset=utf-8')
                self.send_header('Content-Security-Policy',"frame-ancestors http://"+host)
                self.send_header('Referrer-Policy','no-referrer')
                self.send_header('Permissions-Policy','geolocation=(),microphone=(),camera=()')
                self.send_header('Content-Length',str(len(content)))
                self.end_headers()
                self.wfile.write(content)
                return
            if self.headers.get('Host')!=host:
                self.send_error(404)
                return
            if path==nonce+'/map-config' and self.headers.get('Sec-Fetch-Site') in ('same-origin',None) and self.headers.get('X-Guide-Map')=='1':
                data=json.dumps(local_map() or {}).encode()
                self.send_response(200)
                self.send_header('Content-Type','application/json')
                self.send_header('Cache-Control','no-store')
                self.send_header('Content-Length',str(len(data)))
                self.end_headers()
                self.wfile.write(data)
                return
            if re.fullmatch(r'/photos/(?:0[1-9]|10)-[1-9]\.(?:jpg|png)',path):
                photo=pathlib.Path(__file__).resolve().parents[1]/'dist'/path[1:]
                if not photo.is_file():
                    self.send_error(404)
                    return
                data=photo.read_bytes()
                self.send_response(200)
                self.send_header('Content-Type','image/png' if photo.suffix=='.png' else 'image/jpeg')
                self.send_header('Content-Length',str(len(data)))
                self.end_headers()
                self.wfile.write(data)
                return
            if re.fullmatch(r'/films/(?:zh|en)-(?:0[1-9]|10)\.mp4|/story/(?:zh|en)s(?:10|[1-9])-[0-3](?:-[0-2])?-[a-f0-9]{14}\.mp3|/walk/(?:zh|en)w\d{1,2}-[a-f0-9]{14}\.mp3',path):
                movie=pathlib.Path(__file__).resolve().parents[1]/'dist'/path[1:]
                if not movie.is_file():
                    self.send_error(404)
                    return
                data=movie.read_bytes()
                m=re.fullmatch(r'bytes=(\d+)-(\d*)',self.headers.get('Range',''))
                start=int(m[1]) if m else 0
                end=min(int(m[2]),len(data)-1) if m and m[2] else len(data)-1
                if start>end:
                    self.send_error(416)
                    return
                self.send_response(206 if m else 200)
                self.send_header('Content-Type','audio/mpeg' if path.endswith('.mp3') else 'video/mp4')
                self.send_header('Content-Length',str(end-start+1))
                self.send_header('Accept-Ranges','bytes')
                if m:self.send_header('Content-Range',f'bytes {start}-{end}/{len(data)}')
                self.end_headers()
                try:self.wfile.write(data[start:end+1])
                except (ConnectionAbortedError,BrokenPipeError,ConnectionResetError):pass
                return
            if path!=nonce:
                self.send_error(404)
                return
            self.send_response(200)
            self.send_header('Content-Type','text/html; charset=utf-8')
            self.send_header('Cache-Control','no-store')
            self.send_header('Content-Security-Policy',"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; media-src 'self' https://www.jiangan.gov.cn data: blob:; img-src 'self' https://www.saac.gov.cn data:; connect-src 'self' https://api.deepseek.com; frame-src http://localhost:"+str(server.server_port)+"; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
            self.send_header('Referrer-Policy','no-referrer')
            self.send_header('Content-Length',str(len(page)))
            self.end_headers()
            self.wfile.write(page)
    server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
    host='127.0.0.1:'+str(server.server_port)
    url='http://'+host+nonce
    return server,url,bool(key)
if __name__=='__main__':
    server,url,configured=preview()
    print('JiangAn Guide | '+('DeepSeek' if configured else 'Local archive')+' | Close this window to stop.')
    webbrowser.open(url)
    timer=Timer(7200,server.shutdown)
    timer.daemon=True
    timer.start()
    try:server.serve_forever()
    except KeyboardInterrupt:pass
    finally:server.server_close()
