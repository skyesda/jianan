"""Optional, billed build step. Existing audio is reused by content hash."""
import json, subprocess, os, time, hashlib, concurrent.futures, pathlib, requests
root=pathlib.Path(__file__).resolve().parents[1]
voice=root/'src/voice'
voice.mkdir(exist_ok=True)
catalog=voice/'catalog.json'
items=json.loads(subprocess.check_output(['node','--input-type=module','-e',
    "import {facts} from './src/places.js'; import {unknown} from './src/engine.js'; console.log(JSON.stringify([...facts,{...unknown,id:0}]))"], cwd=root))
def make(task):
    lang,item=task
    text=item[lang]
    name=hashlib.sha256(('stella-v1'+text).encode()).hexdigest()[:16]
    file=voice/(name+'.mp3')
    for attempt in range(4):
        try:
            if not file.exists():
                r=requests.post('https://api.deepseek.com/v1/tools/tts',
                   headers={'Authorization':'Bearer '+os.environ['DEEPSEEK_API_KEY']},
                   json={'text':text,'format':'wav','voice_id':'stella'},timeout=40)
                if not r.content.startswith(b'RIFF'):
                    print('TTS status',r.status_code,flush=True)
                    if r.status_code in [401,402]: raise SystemExit('Please check DeepSeek key and balance')
                    raise ValueError()
                data=subprocess.run(['ffmpeg','-loglevel','error','-i','pipe:0','-codec:a','libmp3lame','-b:a','64k','-f','mp3','pipe:1'], input=r.content,stdout=subprocess.PIPE,check=True).stdout
                if len(data)<4000: raise ValueError()
                file.write_bytes(data)
            return lang+str(item['id']),{'name':name,'sec':round((file.stat().st_size-45)/8000,3)}
        except Exception as err:
            print(lang,item['id'],type(err).__name__,flush=True)
            time.sleep(2**attempt)
    return lang+str(item['id']),None
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
    result=dict(pool.map(make,[(l,f) for f in items for l in ['zh','en']]))
catalog.write_text(json.dumps(result,indent=1))
print('Audio',sum(bool(v) for v in result.values()),'of',len(result))

