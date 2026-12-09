# Audit — AI Tutor Bharat (Dec 2026)

Scope: full repository audit — code, content packs, generators, voice/TTS,
offline/PWA, security/privacy, accessibility, docs accuracy, repo hygiene.
Method: automated validators (scripted), code review of every `app.js` path,
generator maths re-derived independently, live server checks. Real-device
testing (Android Go hardware, TalkBack, iOS Safari) remains **outstanding** —
items marked UNVERIFIED need hardware confirmation before pilot.

## Verdict summary

| Area | Verdict |
|---|---|
| Content integrity (8 packs, UI keys, options, hints) | ✅ Pass — automated validator clean |
| Generator correctness (11,200 + 6,720 sampled items) | ✅ Pass — maths re-derived for tables, big add/sub, perimeter/area |
| Voice selection (Indian accent ranking) | ✅ Pass with notes (see §Voice) |
| Offline / PWA | ✅ Pass — precache complete, zero external requests |
| Security & privacy | ✅ Pass — no credentials stored, no network, no XSS sink for user input |
| Accessibility | ✅ Pass after fix (focus visibility added) |
| Docs accuracy | ⚠️ Fixed — 4 aspirational claims corrected to "planned" |
| Real-device behaviour | ✅ Verified on Moto G24 Power (Android 14, Chrome 158) — see `DEVICE-TEST-MOTOG.md`; iOS/TalkBack still unverified |

## Voice audit (deep dive)

**How selection works** (`pickVoice` in `app/app.js`): exact locale match
(`en-IN`) → India-named voices (Neerja/Prabhat/"India") → `en-GB` → any
English → device default. Same ranking pattern for hi/ta/bn/te/mr/gu/kn
against each pack's `tts` locale. Rate 0.92 / pitch 1.05 chosen for young
learners. Voices are warmed at load and re-resolved on every utterance
(`voiceschanged` also refreshes the on-screen voice check).

**Test evidence:** extracted `pickVoice` and ran 6 fake-device cases —
US-first-listed with Indian voice present → Indian selected ✅; US+GB only →
GB ✅; US only → US (honest fallback) ✅; Hindi ✅; `en_IN` underscore form ✅;
empty list → null (device default, no crash) ✅.

**Parent-report voice line:** shows selected voice name; for English it
distinguishes "Indian English accent ✓" from a non-Indian fallback and tells
the parent/teacher how to enable an Indian voice (Android Google TTS
"English (India)"; Windows Microsoft Neerja/Prabhat). This makes accent QA
possible on any pilot device without developer tools.

**Platform expectations (UNVERIFIED on hardware):**
- Android (target): Google Speech Services usually ships `en-IN` + major
  Indic voices — expected to hit tier 1. OEM variations possible.
  **VERIFIED on Moto G24 Power (Android 14):** 89 local voices incl. exact
  matches for all 8 pack locales (and all 22 Scheduled languages);
  `en-IN` selected by the app and speaking confirmed. Device testing also
  exposed (and we fixed) a Chrome cancel()-then-speak drop and a
  celebration-overlay CSS bug — details in `DEVICE-TEST-MOTOG.md`.
- Windows/Edge: Neerja/Prabhat are downloadable OS voices; Chrome inherits
  OS voice list. If not installed, tier 3 (GB) applies and the warning shows.
- iOS Safari: `speechSynthesis` voice inventory differs and Indic voices may
  require explicit downloads in Settings; treat iOS as best-effort only —
  the pilot targets Android.

**Known limitations (accepted, documented):**
1. First-utterance race: if the OS voice list hasn't loaded when the first
   lesson speaks, that one utterance uses the device default; listening taps
   afterwards use the ranked voice. Mitigated by warm-up + `voiceschanged`.
2. Emoji/symbols in spoken text (🍎, ½, ∟) are read inconsistently across
   engines. Questions are worded to remain intelligible without them.
3. No bundled announcer voice: govt/metro voices (Rini Khanna, Shammi Narang)
   are contracted artists' recordings — **not open source, not clonable
   legally**. Device Indian voices are the lawful equivalent; a commissioned
   open-licensed announcer voice per language is a GoI-scale option (§PITCH).
4. Piper fallback packs are **planned, not implemented** (docs corrected).

## Code & content findings (fixed in this audit)
- Voice-info line could go stale before OS voices loaded → now refreshed on
  `voiceschanged` and on opening Parent Report.
- No visible keyboard focus → `:focus-visible` outline added.
- README status was v0.1-era → updated to v0.2 with generator/NCERT scope.
- ARCHITECTURE/PITCH described IndexedDB storage, HTTPS sync, and Piper
  fallback as present → corrected to "planned"; BKT wording corrected to
  BKT-lite (no time-based forgetting decay implemented).
- Removed stray empty `app/content/` directory. SW cache bumped to `atb-v6`.

## Security & privacy
- Zero external URLs/requests in `app/` (only the SVG XML namespace string).
- Credential scan (credential-shaped strings): **none found**.
- User input path: child's name is stored via `.value` only and never
  rendered through `innerHTML`; all 8 `innerHTML` uses are clears or static
  pack data (icons/UI strings/numbers). Option text uses `textContent`.
  Pack JS files are trusted code by design — only install packs from trusted
  sources (same trust model as the app APK itself).
- Data: progress in `localStorage` on-device only. No accounts, analytics,
  ads, or network calls in lesson paths. DPDP posture holds.

## Offline / PWA
- SW precache list verified complete against `index.html` script/style refs;
  cache-first fetch with runtime caching; `file://` fallback works.
- DOM id cross-check: every `$(id)` in `app.js` exists in `index.html`.
- PWA icon is SVG-only: some Android Chrome versions want PNG 192/512 for
  install prompts — Capacitor APK path unaffected. **Open item (low).**

## Accessibility & cheap-device notes
- 64px+ tap targets, colour never sole signal (icons+text+stars), reduced
  motion honoured, `lang` attribute follows selected pack, screen-reader
  labels on language chips and mascot.
- Emoji risk: 🫓 (roti, Emoji 13) may render as tofu on pre-2020 Android
  emoji fonts. Core lessons remain answerable from text/voice. **Open (low).**
- App footprint 282 KB (<1 MB budget); no frameworks; generator sessions are
  5 trivial computations — safe on 2 GB RAM by inspection, **hardware
  confirmation still pending**.

## Deep audit addendum (9 Dec 2026) — click-everything pass

**Device sweep (Moto G24 Power, CDP-driven):** all 23 languages × 25 skills =
**575 lessons opened and answered**, 0 failures, 0 console exceptions;
per-language header/dir/skill-count assertions all passed; offline reload
after sweep passed (23 chips / 25 skills from SW cache). First sweep attempt
failed on test-harness infrastructure only (local static server died before
page load — early-abort guard added; app itself unaffected).

**Voice selection per language (real device, Parent Report line):**
hi Hindi India ✓ · en English India (Indian accent) ✓ · ta Tamil India ✓ ·
bn Bengali India ✓ · te Telugu India ✓ · mr Marathi India ✓ · gu Gujarati
India ✓ · kn Kannada India ✓ · ur Urdu India ✓ · ml Malayalam India ✓ ·
pa Punjabi India ✓ · or Odia India ✓ · as Assamese India ✓ · ne Nepali
Nepal ✓ · mai Maithili India ✓ · doi Dogri India ✓ · sa Sanskrit India ✓ ·
kok Konkani India ✓ · ks Kashmiri India ✓ · sd Sindhi India ✓ ·
sat Santali India ✓ · brx Bodo India ✓ · mni Manipuri India ✓.
Every pack's exact-locale Indian voice is selected and speaks.
(Finding fixed during audit: ur/ml/pa/or/as voice-check labels initially
fell back to English text — localized strings added, SW atb-v12.)

**Headless engine harness (fake-DOM, all packs):** drove the full state
machine — chip switching (23), home render (25 skill buttons/language),
every lesson to completion (authored: wrong→hint→correct→next;
generated: brute-force reveal path), Parent Report (25 mastery rows),
child-name save, mascot/listen speech, reset-to-zero. 5,899 utterances
recorded; every pack's exact-locale voice verified among them (en-US trap
voice listed first). Result: **ALL PASS** (one initial harness assertion
bug — underscore vs hyphen locale compare — corrected; engine was right).

**Static validators (re-run):** content/UI/dup/range checks clean for all
23 packs; 19,320 generated items sampled incl. independently re-derived
maths (tables, big add/sub, perimeter/area) — 0 bad; DOM-id cross-check
clean; SW precache complete; credential scan clean; zero external URLs.

## Still open before pilot (not defects — roadmap)
Capacitor APK + on-device test; STT read-aloud; sync; PNG icons; native-
speaker review of each language pack; ASER-style assessment mode.
