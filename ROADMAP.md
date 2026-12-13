# Puspin Roadmap

**Vision:** a chaotic, funny open-world adventure where a calico puspin rises from Embo street cat to **Hari ng Metro**.
Made for **Filipino players** (Taglish, local humor, real Metro Manila places). **Free on itch.io / web.**
Plays on **PC (keyboard & mouse), phones & tablets, and low-end laptops**.

Pillars (from the design brainstorm, 2026-12-13):
- **Adventure & story:** "Rise to Hari ng Metro". District boss cats, rival crews, askal packs.
- **Open-world progression:** Street Rep, district unlocks, safe houses, perks.
- **Chaos & humor:** steal food, knock things over, pranks, GTA-style wanted meter.
- **Cat life:** parkour, light survival needs (never fatal), customization, befriending people and cats.

---

## v0.4: Gulo sa Kalye (Chaos & Wanted) ✅ shipped in v0.4.0
- [x] **Steal food:** fishball cart, pandesal stall, lechon at the karinderya, tuyo from the sari-sari store
- [x] **Knock things over:** physics props (cups, plates, plant pots, sari-sari displays, monobloc chairs) with sounds and reactions
- [x] **Wanted meter (Hoy, Pusa!):** 1–5 paw heat. Tinderas yell and chase, then barangay tanods with walis, then guard dogs
- [x] **Lose the heat:** kahon boxes, rooftops, alleys, crowds (hiding under jeepneys: later)
- [x] **Pranks:** sit on a laptop (Ayala café), trip a jogger, steal a slipper, photobomb a selfie
- [x] NPC reactions in Taglish ("Hoy pusa! Akin 'yan!", "Ay, ang cute… TEKA, YUNG ULAM KO!")
- [x] Chaos street jobs that use these systems ("Steal 3 fishballs without getting caught")

## v0.4.x: Plays everywhere ✅ shipped in v0.4.1
- [x] **Touch controls:** virtual joystick, jump/swipe/meow buttons, swipe-to-orbit camera, pinch zoom
- [x] **Performance mode** for low-end laptops and phones: auto quality, fewer lights and shadows, lower resolution, shorter draw distance
- [ ] Faster loading: compress models (meshopt/KTX2) and load per district (moved to a later patch)

## v0.4.2: Tunog ng Kalye ✅ shipped
- [x] ElevenLabs sound effects, ambience, three music tracks and Taglish NPC voices
- [ ] Voice packs for Aling Tess, Kuya Jun, Kuya Dodong and Kuya Ben

## v0.5: Parkour ✅ shipped in v0.5.0
- [x] Climb fences, poles, walls and gates; ledge grab and wall jump
- [x] Rooftop route across Embo (yero roofs, water tanks, sampayan line)
- [x] **Race** against a rival cat (Kidlat) between checkpoints
- [x] Fall/landing animation polish
- [ ] More rooftop routes and rival races in BGC and Makati

## v0.6: Story Chapter 1: Embo ⬅ next
- [ ] Opening cutscene and chapter structure for "Rise to Hari ng Metro"
- [ ] **Embo district boss cat** and their crew
- [ ] **Contests:** staring & hissing duel (timing minigame), cartoon swipe brawl (dodge + swipe), steal-the-prize (grab the fish and run home)
- [ ] **Askal packs** as roaming dangers (chase you; lose them by climbing)
- [ ] **Crews:** recruit strays you befriend; crew colors and turf
- [ ] Befriend people: regular tinderas and kids who feed you and remember you

## v0.7: Save & Survival
- [ ] **Cloud save with login** (Supabase auth + database), with local autosave as fallback
- [ ] **Light survival needs:** hunger, thirst, energy, cleanliness. They only give buffs or debuffs; you can never die
- [ ] **Safe houses:** unlockable sleep/save spots (under the jeepney, a rooftop, a BGC lobby planter)

## v0.8: Progression & Collecting
- [ ] **Cosmetics:** collars, bandanas, bells, tiny sunglasses, a mini salakot; wardrobe at safe houses
- [ ] **Perks:** higher jump, faster zoomies, quieter steps, better nose (food radar)
- [ ] **Collectibles:** bottle caps, lost items to return, landmark photos, and a **Pusa-dex** of every cat you meet

## v0.9: Living Metro Manila
- [ ] **Day/night routines:** tinderas open at dawn, BGC joggers, night markets, quiet 3 AM streets
- [ ] **Local events:** fiesta with banderitas, barangay basketball liga, parol season at Christmas, brownouts
- [ ] **Jeepney radio & music:** OPM-style tracks, a fake DJ, street ambience
- [ ] **Photo mode:** pause, frame, filters, share screenshots

## v1.0: Hari ng Metro
- [ ] Story Chapters 2 & 3: **BGC boss** and **Makati boss**, their crews and turf wars
- [ ] Final showdown to become Hari ng Metro
- [ ] Turf map: take over areas with your crew
- [ ] itch.io launch page, trailer and devlog

---

## Open decisions
- [ ] Names and personalities: district boss cats, crew names, key NPCs, catchphrases
- [ ] Language: Taglish only, or an English toggle later?
- [ ] Licenses for the cat, jeepney and tricycle models (see CREDITS.md) before any monetization
- [ ] Cloud save backend: Supabase project, privacy notice, account deletion

## Done
- [x] v0.1: Real-map Taguig/BGC/Makati, traffic, weather and flooding, street jobs, real jeepney/tricycle/cat models
- [x] v0.2: Loading screen, logo, title menu, story/controls/options/credits panels
- [x] v0.3: GTA-style switch intro with five random opening scenes
- [x] v0.5.1: Quiet HUD, 24-hour lighting, house detailing, street life clutter, realistic water tanks
- [x] v0.5: Parkour: climbing, ledge grab, wall jump, landing polish, Embo rooftop route, race vs Kidlat
- [x] v0.4.2: ElevenLabs audio: SFX, ambience, music, Taglish NPC voices, volume sliders
- [x] v0.4.1: Touch controls, quality presets with auto-downgrade, compact phone layouts
- [x] v0.4: Gulo sa Kalye: food stealing, knockable props, 5-paw wanted with tanods and askals, kahon hiding, pranks, Taglish barks
