# Puspin: Metro Manila Stray

A 3D open-world stray cat game set in real Metro Manila streets: Taguig (Embo) → BGC → Makati.
You're a calico puspin taking on live street jobs: tuyo deliveries, daga hunts and kitten rescues, while dodging jeepney traffic, habagat rain, bagyo floods and esteros. Earn Street Rep to open each district checkpoint.

Built with three.js (r128) as a single self-contained HTML page: no install, runs in any modern browser.

## Play

- **Web:** _(deployment link)_
- **Phones/tablets:** touch controls turn on automatically (landscape recommended)
- **Controls:** WASD move · Shift zoomies · Space jump / leap onto vehicles · E swipe · V meow · F nap · J quests · M map · Esc pause

## Project layout

```
src/index.html        page shell: HUD markup + CSS (game code is injected at <!-- @GAME_JS -->)
src/js/NN-*.js        game code, one file per system, concatenated in filename order
assets/models/        .glb models (cat, jeepney, tricycle, Kenney kit), inlined at build time
build.py              bundles everything into dist/index.html
tests/smoke.py        builds a dev page and checks it runs under a strict CSP with all models loaded
tools/                asset helpers (e.g. shrink textures inside a .glb)
```

All files in `src/js/` share **one scope** (they are joined into one block), so a `const` or `function` declared in an earlier file can be used by any later file. Order matters: rename with a number prefix to move a file.

| File | System |
|---|---|
| 00-boot | loading screen: progress tracking, tips, press any key |
| 00-glb-loader | CSP-safe .glb loader (decodes textures in memory) |
| 01-core … 03-materials | renderer, post-processing, textures, materials |
| 04-map-data … 06-city | real-map polylines, districts, roads/highways/river, procedural city |
| 07-audio, 08-input | procedural Web Audio, keyboard/touch |
| 09-cat … 11-cat-model | player cat physics, bone animation, skinned model |
| 12-camera … 17-interactions | camera, particles, NPC humans, props, quests |
| 18-update-player … 24-main-loop | update loops, HUD, minimap/world map, overlays, time of day |
| 25-weather-flood, 26-traffic | weather, esteros & flooding, traffic manager |
| 27-kenney-assets, 28-vehicle-models | Kenney kit placement, jeepney/tricycle models |
| 29-street-jobs | vehicle leap/ride, dynamic street jobs |
| 30-realism | night lighting, storefronts, contact shadows |
| 31-menu | title menu, panels, options |
| 32-intro | GTA-style sky-drop intro + random opening scenes (add new scenes to `SCENES`) |
| 34-touch-quality | touch controls (joystick, buttons, pinch), graphics quality presets + auto-downgrade, FPS counter |
| 33-chaos | food stealing, knockable props, wanted escalation (tanods/askals), kahon hiding, pranks, Taglish barks, chaos jobs |

## Build

```bash
python3 build.py          # -> dist/index.html (what you publish)
python3 build.py --dev    # -> dist/dev.html (local three.js + window.__game debug hooks)
```

Open `dist/index.html` directly in a browser to play the build.

## Test

```bash
pip install playwright && python3 -m playwright install chromium
python3 tests/smoke.py
```

## Adding or replacing a 3D model

1. Convert to `.glb` (FBX: `npx fbx2gltf -b -i in.fbx -o out`; OBJ: `npx obj2gltf -b -i in.obj -o out.glb`).
2. Shrink textures: `python3 tools/compress_glb_textures.py in.glb out.glb 512`
3. Put it in `assets/models/` and reference it in code as `ASSET("models/name.glb")`, loaded with `glbParse(b64buf(...), onLoad)`.
4. Add the author and license to `CREDITS.md`.

## Releasing an update

1. Make changes, run `python3 tests/smoke.py`.
2. Bump `version` in `package.json` (it is shown on the title screen) and add an entry to `CHANGELOG.md`.
3. Commit, then tag: `git tag v0.2.0 && git push --tags`.
4. Pushing to `main` redeploys the web build. If the `BUTLER_API_KEY` secret is set, a tag also uploads the build to itch.io (see `.github/workflows/itch.yml`).

Versioning: `0.MINOR.PATCH` while in early access: MINOR for new features/content, PATCH for fixes.

## Credits

See [CREDITS.md](CREDITS.md).

Developed & Maintained by Mel Rojas
