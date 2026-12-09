# Roadmap

## Phase 0 — Prototype (this repo, now)
- [x] Offline PWA: en/hi/ta packs, literacy + numeracy + critical thinking, BKT mastery, TTS hints
- [x] NCERT Class 1–5 Maths strand mapped to *Joyful Mathematics* / *Maths Mela* chapters (10 new skills × 8 languages; `docs/NCERT-CLASS1-5-MATHS.md`)
- [x] Architecture / curriculum / deployment docs
- [x] NCERT Class 4–5 depth generators (place-value to lakh, big add/sub, tables↔division,
  fraction ops, perimeter/area, angles, map scale) in all 8 languages — 11,200 generated items validated
- [x] Government pitch package: `docs/PITCH-GOI.md` proposal + `docs/pitch-deck.html` presenter deck
- [x] Language dropdown (23 packs, one header row) + persistent dark mode — device-verified on Moto G24 Power
- [ ] Capacitor APK (<5 MB) + sideload test on 2 GB Android Go device

## Phase 1 — Field pilot (one district, 2 languages)
- Hindi belt + Tamil Nadu blocks; 500 children, ASER-style baseline/endline oral assessment
- Teacher dashboard on school Pi hotspot; parent feedback in home language
- Success = measurable movement in ASER buckets (letters→words, counting→sums), not downloads

## Phase 2 — Scale languages & depth
- [x] Tier-2 packs (bn/te/mr/gu/kn) authored as prototype packs in `app/packs-tier2.js`; native-script akshara logic per pack
- [x] Tier-3 packs (ur RTL Nastaliq/ml/pa/or/as) with base + NCERT maths + depth parity — 13 languages live, device voices verified for all on Moto G24 Power
- [x] Tier-4 packs (ne/mai/doi/sa/kok/ks/sd/sat/brx/mni) — all 22 Scheduled languages + English live (23 packs); low-resource packs are drafts pending native-speaker/SCERT review
- [ ] State-textbook akshara ordering per state board (UP/CBSE/State) with local review
- STT read-aloud (Vosk small) for Hindi/English/Tamil; Piper voices where device TTS is poor
- Class 3–5 bridge: word problems (₹ contexts), story comprehension dialogue, English-as-bridge strand

## Phase 3 — System integrations
- NIPUN/FLN dashboards for blocks (aggregate only, consent-gated)
- Board alignment packs (UP/CBSE/State) for Classes 1–5 textbooks
- Tribal-language community packs (Santali, Bodo, Gondi…) with local NGO authorship — audio-first

## Open decisions (need owner input)
1. First pilot state/language pair beyond Hindi?
2. NGO/school partner for field testing, or direct-to-parent first?
3. Name & mascot (currently generic "Guru" owl) — needs a memorable, pan-Indian brand.
