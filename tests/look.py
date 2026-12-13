#!/usr/bin/env python3
"""Visual check: renders fixed camera shots (gameplay HUD, rooftop at night, street by day) to dist/shots/look_*.png.
Usage: python3 tests/look.py [suffix]   (run tests/smoke.py first so dist/smoke.html exists)"""
import asyncio,sys,pathlib
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from smoke import serve,DIST
SUF=sys.argv[1] if len(sys.argv)>1 else ''
SHOTS=[ # name, clock (min), cat pos, cat yaw, cam yaw, pitch, dist
 ('tank_night',20*60+18,(30,6.76,-11),1.2,2.25,0.42,3.4),
 ('street_day',10*60,(-20,0,-3),1.57,-1.2,0.18,3.6),
 ('roofs_dusk',17*60+40,(-8,5.34,-10.5),1.57,-1.9,0.38,6.5),
]
async def run(port):
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg=await b.new_page(viewport={'width':1088,'height':760});errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(f'http://127.0.0.1:{port}/smoke.html')
        await pg.wait_for_function('window.__bootReady===true',timeout=180000)
        await pg.keyboard.press('Enter');await pg.wait_for_timeout(800);await pg.click('#go');await pg.wait_for_timeout(1200)
        await pg.keyboard.press('Escape');await pg.wait_for_timeout(300)
        await pg.evaluate("(()=>{const g=__game;g.INTRO.on=false;document.body.classList.remove('intro');g.G.paused=false;g.G.overlay=null;document.querySelectorAll('.ovl.open').forEach(e=>e.classList.remove('open'));})()")
        for n,clk,pos,yaw,cy,cp,cd in SHOTS:
            await pg.evaluate(f"""(()=>{{const g=__game;g.WX.auto=false;g.setWeather("sunny",true);g.WX.cloud=0;g.WX.rain=0;g.G.clock={clk};g.P.pos.set({pos[0]},{pos[1]},{pos[2]});g.P.vel.set(0,0,0);g.P.yaw={yaw};
              for(let i=0;i<70;i++){{g.CAM.yaw={cy};g.CAM.pitch={cp};g.CAM.dist={cd};g.P.vel.set(0,0,0);g.step(1/30);}}g.render();}})()""")
            await pg.wait_for_timeout(200)
            await pg.screenshot(path=str(DIST/'shots'/f'look_{n}{SUF}.png'))
        await b.close();return errs
s=serve();errs=asyncio.run(run(s.server_address[1]));s.shutdown()
for e in errs:print('ERR',e)
print('shots written')
