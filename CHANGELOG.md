# Changelog

All notable changes to Puspin. Versions follow `0.MINOR.PATCH` during early access.

## [0.5.1] - 2026-12-13 · Linis at Buhay
### Changed
- **Quiet HUD:** wanted paws only appear with heat, tansan only for a few seconds after it changes, weather and Street Rep only
  after a change; compact objective card that dims while idle; toasts moved to the top centre; generic key hints disappear after
  the first 90 seconds; "REMINDER" toasts are much rarer; smaller minimap
- **Real 24-hour day/night cycle:** morning, noon, afternoon, golden hour, dusk and a proper dark night with moonlight;
  blue daytime sky and a sun that moves across it; the clock now wraps past midnight; new clock labels (Umaga, Tanghali, Hapon…);
  the game starts at 16:00; "Daytime" button in the pause menu
- Yero roofs are less mirror-like (no more white glare at golden hour); fewer, softer dust motes outside golden hour
- Poly water tanks: ribbed, domed, matte, with lid, PVC pipes and a steel angle-bar frame (black finish tank, blue decor tank)

### Added
- House detailing on every Embo house: exposed concrete corner columns, floor-beam bands, stained plinths, framed windows
  (jalousie or glass, some with grilles), window sills, small yero awnings, painted doors; a third of houses get flat concrete
  roofs with parapets and exposed rebar
- Street life: fiesta banderitas across the Embo road, tangled service wires from poles to houses, tarpaulins on house fronts,
  potted plants by doors; rooftop tires, TV antennas, roof sampayan with laundry, plants and blue drums

### Fixed
- Black sky on LOW and MEDIUM quality (the sky dome was beyond the draw distance); fog now fades distant buildings into the sky
- Cleaner hollow-block texture (no more dark "perforated" dots)

 - 2026-12-13 · Parkour
### Added
- **Climbing:** jump at a wall, gate, pole, tree or stall and hold toward it to scramble up (grip stamina, then you slide)
- **Ledge grab + mantle:** within reach of a top edge the cat pulls itself up automatically
- **Wall jump:** SPACE while on a wall kicks off it; chain between walls
- **Landing polish:** squash on impact, dust puffs, a roll when landing at a sprint, a short stumble after big drops
- **Embo rooftop route** along the south row: planks between yero roofs, a sampayan line to tightrope (with laundry), water tanks on hollow-block stands
- **Race vs Kidlat**, a tuxedo rival cat: 6 rings from the street to the last water tank. First win: +15 tansan and +1 Taguig Street Rep; rematches are faster
- Race HUD (countdown, timer, checkpoint count); PARKOUR section in How to Play
- `tests/parkour_test.py` (climb, wall jump, rope, tank, both race outcomes, landings)

 - 2026-12-13 · Tunog ng Kalye
### Added
- **Real audio made with ElevenLabs** (71 clips, inlined and decoded in memory, CSP-safe)
  - Cat: meow, loud meow, purr, hiss (when shooed or busted), munching, pounce
  - Street: jeepney horn, jeepney and tricycle engine loops near traffic, askal bark and growl, plate smash, cans, plastic, pot break,
    reward jingle, thunder, barangay tanod whistle (at 2+ paws), intro switch whoosh
  - Ambience: Manila street bed, rain-on-yero loop that follows the weather
  - **Music:** OPM lo-fi title theme, chill roam loop, slapstick chase track at 3+ paws (crossfades, ducks in menus)
  - **Taglish voice lines:** Aling Nena, the tanods, Totoy, pedestrians, Sir Paolo (laptop), the BGC jogger and Ate Bea (selfie);
    voices are positional (distance and left/right) and never talk over themselves. Aling Tess borrows Nena's lines for now
- Volume sliders for Music, Sound effects and Voices in Options and the pause menu (remembered)
- `tools/prep_audio.py` splits ElevenLabs voice takes into per-line clips and compresses everything; `tests/audio_test.py`

### Changed
- Procedural synth sounds remain as fallbacks while samples decode

## [0.4.1] - 2026-12-13 · Plays everywhere
### Added
- **Touch controls** (auto-detected on phones and tablets, or force ON/OFF in Options): floating joystick on the left with analog speed,
  JUMP / context action (shows SNATCH, SWAT, EAT, HIDE…) / MEOW / ZOOMIES toggle / NAP hold buttons on the right,
  JOBS / MAP / pause / fullscreen bar on top, drag to orbit the camera, pinch to zoom
- "Rotate your phone" prompt in portrait (with Play anyway)
- **Graphics quality presets:** AUTO / LOW / MEDIUM / HIGH (render scale, shadows, bloom, number of street lights, draw distance)
- **Auto quality** picks a level from the device and drops it automatically if the game runs under ~26 FPS
- Optional FPS counter; quality and touch settings also in the pause menu; all settings remembered
- Compact layouts for short landscape screens (HUD, loading screen, title menu, pause menu)

### Fixed
- Tapping the 3D view on a phone no longer triggers a swipe (it orbits the camera)

## [0.4.0] - 2026-12-13 · Gulo sa Kalye
### Added
- **Steal food** from new tinderas: Lechon at Aling Tess's karinderya, Tuyo at Aling Nena's sari-sari store, Pandesal at Kuya Jun's stall, Fishball at Kuya Ben's cart.
  Snatch it in your mouth when they look away, then eat it somewhere nobody is chasing you.
- **Knockable physics props:** plates, glasses, bottles, sardine cans, candy jars, kaldero, thermos, oil bottles, plant pots, buckets.
  Swat them with [E] or sprint through them; they fly, bounce, break and make noise that turns the owners' heads.
- **5-paw wanted escalation:** witnesses (owners and pedestrians) raise the heat; owners chase with a walis;
  3 paws spawns barangay tanods, 4 brings more, 5 lets askals loose (dogs can't climb).
- **BUSTED** ("HULI KA!") when caught at 2+ paws: lose what you carry and some tansan, heat resets.
- **Hiding:** cardboard KAHON boxes (pursuers who saw you get in will check them), plus crowds (2+ people) at low heat, on top of rooftops and alleys.
- **Pranks:** Tsinelas Thief (Totoy, Embo), Photobomb a selfie and Trip the Jogger (BGC), Sit on a laptop (Ayala café, Makati).
- **Taglish speech bubbles** for tinderas, tanods, askals, pedestrians and kids.
- **New street jobs:** Merienda Raid, Gulo Time, pranks, Great Escape.
- How to Play panel explains the chaos systems.

### Fixed
- Pursuers and the existing tanod no longer see or catch the cat while it hides in a kahon.

## [0.3.0] - 2026-12-13
### Added
- GTA-style "switch" intro when you press Play: the camera drops from the sky onto Puspin in three thumps, then lands on a random scene
- Five intro scenes: Siesta Interrupted (a jeepney horn wakes you, then a yawn and stretch), Nature Calls (poop, turn and scratch, stink lines),
  Dumpster Diving (rear up into a trash bin, come out with a fish bone), Self-Care Muna (paw licking, then a look at the camera),
  Pasaway (knock a coffee cup off a crate, three swipes)
- New cat poses: sit, groom, squat, stretch/yawn, rear up; blended on top of the normal animation
- The same scene never plays twice in a row; any movement key skips straight to gameplay

## [0.2.1] - 2026-12-13
### Changed
- Loading screen studio credit now reads "Howl's Development presents"

## [0.2.0] - 2026-12-13
### Added
- Loading screen with the Puspin logo, a progress bar driven by real asset loading, rotating street tips and "Press any key"
- Title menu over a slowly orbiting live city view: Play, How to Play, Story, Options, Credits
- Separate panels for the story, keycap controls guide, options (sound, bloom, resolution) and credits
- Keyboard menu navigation (arrows/WASD, Enter, Esc) with UI sounds; version shown on the menu

## [0.1.0] - 2026-12-13
First tracked release.

### Added
- Real-map Taguig (Embo) → BGC → Makati world with C-5, EDSA, Pasig River, MRT-3 and district checkpoints
- Calico puspin player model with procedural walk / gallop / leap / swipe / meow / loaf animation
- Real jeepney and tricycle models in traffic and as parked set pieces
- Live traffic (jeepneys, tricycles, motos, buses, trucks); leap onto stopped vehicles and ride them
- Dynamic street jobs (daga hunt, tuyo delivery, kitten rescue, ride, heist) and Street Rep progression
- Weather: maaraw, habagat drizzle, bagyo storm with lightning and flooding; esteros and footbridges
- Night lighting, storefront interiors, HDR bloom, minimap and world map, procedural audio

### Fixed
- 3D models failed to load in sandboxed hosting (textures now decoded in memory)
