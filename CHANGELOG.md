# Changelog

All notable changes to Puspin. Versions follow `0.MINOR.PATCH` during early access.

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
