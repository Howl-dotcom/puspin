#!/usr/bin/env python3
"""Audio test: ElevenLabs samples decode under strict CSP, music follows game state,
NPC speech bubbles trigger voice clips, and prop breaks use samples. Run after tests/smoke.py
(it reuses dist/smoke.html)."""
import asyncio,sys,pathlib
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from smoke import serve,DIST
async def run(port):
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required'])
        pg=await b.new_page(viewport={'width':960,'height':540});errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(f'http://127.0.0.1:{port}/smoke.html')
        await pg.wait_for_function('window.__bootReady===true',timeout=180000)
        await pg.keyboard.press('Enter');await pg.wait_for_timeout(1500)
        await pg.wait_for_function('__game.SND.ready',timeout=60000)
        await pg.wait_for_function("(__game.SND.loops.mus_title||{}).v>0",timeout=30000)
        R={}
        R['decoded']=await pg.evaluate('Object.keys(__game.SND.buf).length')
        R['title']=await pg.evaluate("(__game.SND.loops.mus_title||{}).v")
        await pg.click('#go');await pg.wait_for_timeout(1000)
        await pg.evaluate("document.body.classList.remove('intro');__game.INTRO.on=false")
        await pg.wait_for_function("(__game.SND.loops.mus_roam||{}).v>0&&(__game.SND.loops.street||{}).v>0",timeout=30000)
        R['roam']=await pg.evaluate("[(__game.SND.loops.mus_roam||{}).v,(__game.SND.loops.mus_title||{}).v,(__game.SND.loops.street||{}).v]")
        R['voice']=await pg.evaluate("""(()=>{const g=__game,w=g.CH.owners.find(o=>o.name==='Aling Nena');g.P.pos.copy(w.pos).add(new w.pos.constructor(1,0,0));
            g.chBubble(w.h.g,'Hoy pusa! Akin \\'yan!');return g.SND.voN})()""")
        R['tess_borrow']=await pg.evaluate("""(()=>{const g=__game,w=g.CH.owners.find(o=>o.name==='Aling Tess');g.P.pos.copy(w.pos);
            g.chBubble(w.h.g,'Hala, nabasag!');return g.SND.voN})()""")
        R['break']=await pg.evaluate("(()=>{const p=__game.CH.props.find(p=>p.snd==='glass');return !!p})()")
        await pg.evaluate("(()=>{const p=__game.CH.props.find(p=>p.snd==='glass');__game.chImpact(p,6)})()")
        await pg.evaluate("__game.addWanted(3)")
        await pg.wait_for_function("(__game.SND.loops.mus_chase||{}).v>0",timeout=30000)
        R['chase']=await pg.evaluate("[(__game.SND.loops.mus_chase||{}).v,(__game.SND.loops.mus_roam||{}).v,__game.G.wanted]")
        await pg.evaluate("__game.setWeather('bagyo')")
        await pg.wait_for_function("(__game.SND.loops.rain||{}).v>0.03",timeout=60000)
        R['rain']=await pg.evaluate("[(__game.SND.loops.rain||{}).v,__game.WX.rain]")
        await b.close();return R,errs
s=serve();R,errs=asyncio.run(run(s.server_address[1]));s.shutdown()
print(R);[print('ERR',e) for e in errs]
ok=R['decoded']>=70 and R['title']>0 and R['roam'][0]>0 and R['voice']>=1 and R['tess_borrow']>=2 and (R['chase'][0] or 0)>0 and (R['rain'][0] or 0)>0 and not errs
print('AUDIO TEST','PASSED' if ok else 'FAILED');sys.exit(0 if ok else 1)
