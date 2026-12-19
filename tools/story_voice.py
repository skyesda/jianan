"""Produce the narrated walks from the bilingual script. Existing clips are not billed twice."""
import concurrent.futures, json, os, hashlib, subprocess, requests, pathlib, time, sys
try:from launch import windows_key
except ImportError:windows_key=lambda: ''
root=pathlib.Path(__file__).resolve().parents[1]
walk='walk' in sys.argv
folder=root/('public/walk' if walk else 'public/story')
folder.mkdir(exist_ok=True)
catalog=root/('src/walk-audio.json' if walk else 'src/story-audio.json')
stories=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {stories} from './src/stories.js';import {walkClips} from './src/links.js'; import {prompts} from './src/onsite.js'; console.log(JSON.stringify(process.argv.includes('walk')?walkClips:[...stories.flat(),...prompts,stories[0][2].parts[2],...stories[9][1].parts.slice(0,2)]))"]+sys.argv[1:],cwd=root))
key=os.getenv('DEEPSEEK_API_KEY') or windows_key()
def render(task):
 lang,row=task
 name=lang+row['id']
 text=row[lang]
 tag=hashlib.sha256(('stella-walk-1'+text).encode()).hexdigest()[:14]
 path=folder/(name+'-'+tag+'.mp3')
 if not path.exists():
  assert key,'Missing DeepSeek Key'
  for i in range(4):
   try:
    r=requests.post('https://api.deepseek.com/v1/tools/tts',headers={'Authorization':'Bearer '+key},json={'text':text,'format':'wav','voice_id':'stella'},timeout=65)
    if r.status_code in (401,402):raise SystemExit('TTS access unavailable')
    if not r.content.startswith(b'RIFF'):raise ValueError(str(r.status_code))
    audio=subprocess.run(['ffmpeg','-loglevel','error','-i','pipe:0','-codec:a','libmp3lame','-b:a','64k','-f','mp3','pipe:1'],input=r.content,stdout=subprocess.PIPE,check=True).stdout
    if len(audio)<(8500 if walk or row['id'].endswith('-3') else 34000):raise ValueError('Short clip')
    path.write_bytes(audio)
    break
   except Exception as e:
    print('retry',name,str(e)[:60],flush=True)
    time.sleep(3*(1+i))
 if not path.exists():raise RuntimeError(name)
 sec=round((path.stat().st_size-45)/8000,3)
 print(name,sec,flush=True)
 return name,dict(file='./'+folder.name+'/'+path.name,sec=sec)
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
 clips=dict(pool.map(render,[(lang,s) for s in stories for lang in ['zh','en']]))
catalog.write_text(json.dumps(clips,indent=1),'utf8')
print('Complete',len(clips))
