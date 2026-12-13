#!/usr/bin/env python3
"""Build Puspin into a single self-contained HTML file.

    python3 build.py          -> dist/index.html  (public release build)
    python3 build.py --dev    -> dist/dev.html    (local three.js + debug hooks for tests)

Source layout
    src/index.html   page shell (HUD markup + CSS); the game code goes where <!-- @GAME_JS --> is
    src/js/*.js      game code, concatenated in filename order into ONE shared scope
                     (so functions/consts in one file are visible to the files after it)
    assets/models/   .glb models; referenced in code as ASSET("models/name.glb") and
                     inlined as base64 at build time so the game stays a single file
"""
import base64, pathlib, re, sys, json

ROOT = pathlib.Path(__file__).resolve().parent
DEV = '--dev' in sys.argv
VERSION = json.loads((ROOT / 'package.json').read_text())['version']


def asset(m):
    p = ROOT / 'assets' / m.group(1)
    if not p.exists():
        sys.exit(f'build: missing asset {p}')
    return "'" + base64.b64encode(p.read_bytes()).decode() + "'"


def main():
    mods = sorted((ROOT / 'src' / 'js').glob('*.js'))
    code = ''.join(f.read_text() for f in mods)[:-1]
    code = re.sub(r'ASSET\("([^"]+)"\)', asset, code)
    if DEV:
        code = code.replace('window.__game={keys,', 'window.__game={scene,colliders,watchers,gates,ROUTE,P2W,GATEPTS,toW,distOf,keys,', 1)
        code += ('\nObject.assign(window.__game,{WX,setWeather,FLOOD,WATER,VEHS,LANES,JOBS,REP,TEMPLATES,KM,KPLACE,'
                 'spawnJob,tryLeap,NIGHT,POOL,G,cat,VEHS,VMODEL,scene,INTRO,SCENES,startIntro,camera,CH,peds,TEMPLATES,addWanted,interactables,SND,sfx,voSay,chBubble,chImpact,P,WX,PK,RACE,RIVAL,RACE_CP,RACE_PATH,ROOF,colliders,raceStart,REP});')
    js = '\n{\n' + code + '\n}\n'
    html = (ROOT / 'src' / 'index.html').read_text()
    html = html.replace('<!-- @GAME_JS -->', lambda_safe(js), 1)
    html = html.replace('@@VERSION@@', VERSION)
    if DEV:
        html = html.replace('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', 'three.min.js')
        html = html.replace('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js', 'GLTFLoader.js')
    out = ROOT / 'dist' / ('dev.html' if DEV else 'index.html')
    out.parent.mkdir(exist_ok=True)
    out.write_text(html)
    print(f'build: {out.relative_to(ROOT)}  v{VERSION}  {len(mods)} modules  {out.stat().st_size/1e6:.2f} MB')


def lambda_safe(s):
    return s  # str.replace does not interpret backslashes; kept as a hook for future escaping


if __name__ == '__main__':
    main()
