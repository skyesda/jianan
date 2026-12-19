"""Read the local SAIG Web JS app configuration at preview time only."""
from pathlib import Path
import re,os
def read_map(path):
    if not path.is_file():return None
    env={}
    for line in path.read_text(encoding='utf-8-sig').splitlines():
        name,sep,value=line.partition('=')
        if sep and name.strip() in ('AMAP_JS_KEY','AMAP_JS_SECRET'):
            env[name.strip()]=value.strip().strip("'\"")
    return pair(env)
def pair(source):
    k,s=[source.get(x,'') for x in ('AMAP_JS_KEY','AMAP_JS_SECRET')]
    if all(re.fullmatch('[a-fA-F0-9]{32}',x) for x in [k,s]):return dict(key=k,code=s)
def local_map():
    root=Path(__file__).resolve().parents[1]
    supplied=pair(os.environ) or read_map(root/'.env.local')
    if supplied:return supplied
    try:
        a,b=[read_map(root.parent/name/'.env.local') for name in ['11_豚豚帮我找人带饭','32_巴公房子中英文住客助手']]
        if a and a==b:return a
    except (OSError,ValueError):pass
    return None
