"""Prepare the public submission and the separate static-site zip from explicit allowlists."""
import pathlib,zipfile,shutil,re
from launch import windows_key
from map_local import local_map
from pathlib import Path
root=Path(__file__).resolve().parents[1]
pics=root/'docs/关键截图'
pics.mkdir(exist_ok=True)
for name,shot in [('01-home','chat-home'),('02-answer','chat-lead'),('03-citation','chat-cite'),('04-video','chat-movie'),('05-mobile','chat-mobile-answer')]:
    shutil.copy2(root/'output/playwright'/(shot+'.png'),pics/(name+'.png'))
assert len(list(pics.iterdir()))==5
key=windows_key()
map_values=[v.encode() for v in (local_map() or {}).values()]
def pack(name,files,base):
    path=root/name
    temp=path.with_suffix('.zip.pending')
    with zipfile.ZipFile(temp,'w',zipfile.ZIP_DEFLATED,compresslevel=5) as dest:
        for f in sorted(files):
            if not f.is_file():continue
            assert f.resolve().is_relative_to(base.resolve())
            assert f.suffix not in {'.dpapi','.xlsx','.env','.pyc','.cmd'}
            content=f.read_bytes()
            assert not f.name.startswith('.env') and not any(v in content for v in map_values),f.name
            assert not key or key.encode() not in content
            assert not re.search(rb'\bsk-[0-9a-zA-Z]{24,}',content),f.name
            if f.suffix=='.html':assert b'%VITE_DEEPSEEK_KEY%' not in content
            dest.write(f,f.relative_to(base).as_posix())
    with zipfile.ZipFile(temp) as zip:
        assert zip.testzip() is None
        print(path.name, len(zip.namelist()),temp.stat().st_size,'bytes, no API keys detected')
    temp.replace(path)
files=[root/p for p in ['README.md','index.html','package.json','package-lock.json','vite.config.js','.gitignore','tools/speech.py','tools/films.py','tools/film.html','tools/audit.mjs','tools/fetch_sources.py']]
files.extend(root/p for p in ['tools/stories.mjs','tools/story_voice.py','tools/walk_docs.mjs'])
for folder in ['dist','public','src','tests','docs']:
    files.extend((root/folder).rglob('*'))
pack('SAIG23_江岸听记_参赛包.zip',files,root)
pack('江岸听记_静态部署.zip',(root/'web').rglob('*'),root/'web')
