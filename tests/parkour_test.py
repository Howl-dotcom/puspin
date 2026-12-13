#!/usr/bin/env python3
"""Parkour test: climb a house wall, ledge-grab a crate, wall jump, tightrope the sampayan line,
reach the water tank, and run both race outcomes. Run after tests/smoke.py (reuses dist/smoke.html)."""
import asyncio,sys,pathlib,json
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from smoke import serve
HELP="""
window.SIM=(o)=>{const g=__game,P=g.P;if(o.pos)P.pos.set(...o.pos);P.vel.set(0,0,0);P.onGround=false;P.stun=0;P.napping=false;g.PK.mantle=null;
  if(o.cam!=null)g.CAM.yaw=o.cam;for(const k in g.keys)g.keys[k]=false;(o.hold||[]).forEach(k=>g.keys[k]=true);
  const tr=[];let maxY=-9,climbed=false,mantled=false,wj=null;
  for(let i=0;i<(o.frames||60);i++){if(o.jumpAt&&o.jumpAt.includes(i))g.pressed.Space=true;
    if(o.release&&i===o.release)(o.hold||[]).forEach(k=>g.keys[k]=false);
    if(o.holdLater&&i===o.holdLater[0])o.holdLater[1].forEach(k=>g.keys[k]=true);
    const vy0=P.vel.y;g.step(1/30);maxY=Math.max(maxY,P.pos.y);if(g.PK.climb)climbed=true;if(g.PK.mantle)mantled=true;
    if(o.jumpAt&&o.jumpAt.includes(i)&&i>0&&wj===null&&g.PK.wjCD>.1)wj=[P.vel.x,P.vel.y,P.vel.z];
    if(o.trace)tr.push([i,+P.pos.y.toFixed(2),+P.vel.y.toFixed(2),g.PK.climb?1:0,+g.PK.climbE.toFixed(2),g.PK.wjCD>0?1:0,P.onGround?1:0]);else if(i%10==0)tr.push([+P.pos.x.toFixed(2),+P.pos.y.toFixed(2),+P.pos.z.toFixed(2)]);}
  for(const k in g.keys)g.keys[k]=false;
  return {end:[+P.pos.x.toFixed(2),+P.pos.y.toFixed(2),+P.pos.z.toFixed(2)],maxY:+maxY.toFixed(2),climbed,mantled,wj,onGround:P.onGround,tr};};
"""
async def run(port):
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg=await b.new_page(viewport={'width':640,'height':360});errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(f'http://127.0.0.1:{port}/smoke.html')
        await pg.wait_for_function('window.__bootReady===true',timeout=180000)
        await pg.keyboard.press('Enter');await pg.wait_for_timeout(800);await pg.click('#go');await pg.wait_for_timeout(1500)
        await pg.evaluate("document.body.classList.remove('intro');__game.INTRO.on=false;__game.G.paused=false");
        await pg.evaluate(HELP+"\n;1");R={}
        # forward = -z when CAM.yaw=0 ; +x when CAM.yaw=-PI/2
        R['wall']=await pg.evaluate("SIM({pos:[-32,0,-6.4],cam:0,hold:['KeyW'],jumpAt:[2],frames:75})")
        R['crate']=await pg.evaluate("SIM({pos:[-28.7,0,-6.3],cam:0,hold:['KeyW'],jumpAt:[1],frames:40})")
        R['walljump']=await pg.evaluate("SIM({pos:[-32,0,-6.4],cam:0,hold:['KeyW'],jumpAt:[2,11],frames:45})")
        R['rope']=await pg.evaluate("SIM({pos:[16.6,4.2,-11],cam:-Math.PI/2,hold:['KeyW'],frames:75})")
        R['tank']=await pg.evaluate("SIM({pos:[27.6,3.8,-11],cam:-Math.PI/2,hold:['KeyW'],jumpAt:[3,30,55],frames:90})")
        R['roll']=await pg.evaluate("(()=>{const r=SIM({pos:[0,6,2],cam:-Math.PI/2,hold:['KeyW','ShiftLeft'],frames:40});return __game.PK.roll>0||r.end[0]>3})()")
        R['bigdrop']=await pg.evaluate("(()=>{const g=__game;g.P.pos.set(0,9,2);g.P.vel.set(0,0,0);g.P.onGround=false;let st=0,sq=0;for(let i=0;i<60;i++){g.step(1/30);st=Math.max(st,g.P.stun);sq=Math.max(sq,g.PK.squash);}return {st:+st.toFixed(2),sq:+sq.toFixed(2)}})()")
        R['finishY']=await pg.evaluate("__game.ROOF.finishY")
        R['houseA']=await pg.evaluate("SIM({pos:[-13.2,3.8,-10.5],cam:-Math.PI/2,hold:['KeyW'],jumpAt:[2],frames:40})")
        R['plank']=await pg.evaluate("SIM({pos:[-28,3.6,-11],cam:-Math.PI/2,hold:['KeyW','ShiftLeft'],frames:40})")
        # race: lose by standing still
        R['race_lose']=await pg.evaluate("""(()=>{const g=__game;g.P.pos.set(-30.5,0,-5.4);g.raceStart();let n=0;while(g.RACE.on&&n<3000){g.step(1/30);n++;}
          return {secs:+(n/30).toFixed(1),wins:g.RACE.wins,cp:g.RACE.cp,rival:g.RIVAL.pos.toArray().map(x=>+x.toFixed(2))}})()""")
        R['race_win']=await pg.evaluate("""(()=>{const g=__game;for(let i=0;i<150;i++)g.step(1/30);g.raceStart();let n=0;
          while(g.RACE.phase!=='go'&&n<200){g.step(1/30);n++;}const rep0=g.REP[0],t0=g.G.tansan;
          for(const c of g.RACE_CP){g.P.pos.copy(c);g.P.vel.set(0,0,0);g.step(1/30);g.step(1/30);}
          return {on:g.RACE.on,wins:g.RACE.wins,rep:g.REP[0]-rep0,tansan:g.G.tansan-t0}})()""")
        if '--shots' in sys.argv:
            async def shot(name,js,cam):
                await pg.evaluate("__game.G.clock=10*60;document.querySelectorAll('#banner,.banner').forEach(e=>e.style.display='none')")
                await pg.evaluate(js);await pg.evaluate(f"(()=>{{const g=__game;g.CAM.yaw={cam[0]};g.CAM.pitch={cam[1]};g.CAM.dist={cam[2]};const s=g.P.stun;g.P.stun=9;const m=g.PK.mantle;g.G.paused=true;for(let i=0;i<20;i++)g.step(1/30);g.G.paused=false;g.P.stun=s;g.render()}})()");await pg.screenshot(path=f'dist/shots/{name}.png')
            await shot('pk_climb',"SIM({pos:[-30,0,-6.4],cam:0,hold:['KeyW'],jumpAt:[1],frames:13})",(-0.9,0.1,3.4))
            await shot('pk_route',"SIM({pos:[-12,5.4,-10.5],cam:-Math.PI/2,frames:2})",(-1.9,0.42,9))
            await shot('pk_rope',"SIM({pos:[18.4,4.2,-11],cam:-Math.PI/2,frames:2})",(-2.2,0.3,4))
            await shot('pk_kidlat',"(()=>{const g=__game;g.RACE.on=false;g.RIVAL.pos.set(-31,0,-5.4);g.P.pos.set(-30.6,0,-3.6);g.P.yaw=Math.PI;g.step(1/30);return 1})()",(0.25,0.18,2.4))
        await pg.screenshot(path='dist/shots/parkour.png')
        await b.close();return R,errs
s=serve();R,errs=asyncio.run(run(s.server_address[1]));s.shutdown()
for k,v in R.items():print(k,json.dumps(v) if not isinstance(v,dict) else json.dumps({a:b for a,b in v.items() if a!='tr'}))
[print('ERR',e) for e in errs]
ok=(R['wall']['end'][1]>3.4 and R['wall']['climbed'] and R['wall']['mantled'] and R['walljump']['wj'] and R['walljump']['wj'][1]>5
    and R['rope']['end'][0]>21 and R['rope']['end'][1]>3.6 and R['tank']['maxY']>=R['finishY']-.1 and R['houseA']['end'][1]>5.2
    and R['plank']['end'][1]>3 and R['race_lose']['wins']==0 and R['race_lose']['secs']<40 and R['race_win']['wins']==1 and R['race_win']['rep']==1
    and R['bigdrop']['st']>0 and R['bigdrop']['sq']>.5 and not errs)
print('PARKOUR TEST','PASSED' if ok else 'FAILED');sys.exit(0 if ok else 1)
