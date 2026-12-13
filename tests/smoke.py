#!/usr/bin/env python3
"""Smoke test: build the dev page, open it under a strict Content-Security-Policy
(like the hosting sandbox), press PLAY, and check that the game runs with no
page errors and that every 3D model loaded.

    pip install playwright && python3 -m playwright install chromium
    python3 tests/smoke.py            # add --shots to save screenshots to dist/shots/
"""
import asyncio, functools, http.server, pathlib, shutil, subprocess, sys, threading

ROOT = pathlib.Path(__file__).resolve().parents[1]
DIST = ROOT / 'dist'
CSP = ("<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'self' 'unsafe-inline' "
       "'unsafe-eval'; img-src 'self'; connect-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
       "font-src https://fonts.gstatic.com\">")


def serve():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    h = functools.partial(Quiet, directory=str(DIST))
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), h)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s


async def run(port):
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        kw = {'args': ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']}
        if shutil.which('google-chrome'):
            kw['executable_path'] = shutil.which('google-chrome')
        b = await p.chromium.launch(**kw)
        pg = await b.new_page(viewport={'width': 960, 'height': 540})
        errors = []
        pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.on('console', lambda m: errors.append(m.text) if m.type == 'warning' and 'model' in m.text else None)
        await pg.goto(f'http://127.0.0.1:{port}/smoke.html')
        await pg.wait_for_function("!document.getElementById('go').disabled", timeout=180000)
        await pg.wait_for_function('window.__bootReady===true', timeout=60000)
        await pg.keyboard.press('Enter')                       # loading screen: PRESS ANY KEY
        await pg.wait_for_function("!document.getElementById('start').classList.contains('hidden')", timeout=10000)
        await pg.wait_for_timeout(900)
        if '--shots' in sys.argv:
            (DIST / 'shots').mkdir(exist_ok=True)
            await pg.screenshot(path=str(DIST / 'shots' / 'title.png'))
        await pg.click('#go')
        await pg.wait_for_timeout(6000)
        r = await pg.evaluate("""(()=>{const g=__game;return {cat:!!g.cat.skin,kenney:Object.keys(g.KM).length,
            vehicles:Object.keys(g.VMODEL),swapped:g.VEHS.filter(v=>v.vm).length}})()""")
        if '--shots' in sys.argv:
            (DIST / 'shots').mkdir(exist_ok=True)
            await pg.screenshot(path=str(DIST / 'shots' / 'smoke.png'))
        await b.close()
        return r, errors


def main():
    subprocess.run([sys.executable, str(ROOT / 'build.py'), '--dev'], check=True)
    for f in ('three.min.js', 'GLTFLoader.js'):
        shutil.copy(ROOT / 'tests' / f, DIST / f)
    html = (DIST / 'dev.html').read_text()
    i = html.find('<head>') + 6
    (DIST / 'smoke.html').write_text(html[:i] + CSP + html[i:])
    s = serve()
    r, errors = asyncio.run(run(s.server_address[1]))
    s.shutdown()
    print('result:', r)
    ok = r['cat'] and r['kenney'] >= 11 and set(r['vehicles']) == {'jeepney', 'tricycle'} and not errors
    for e in errors:
        print('ERROR:', e)
    print('SMOKE TEST', 'PASSED' if ok else 'FAILED')
    sys.exit(0 if ok else 1)


if __name__ == '__main__':
    main()
