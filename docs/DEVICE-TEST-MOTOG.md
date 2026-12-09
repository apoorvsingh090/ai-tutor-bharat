# Device test — Moto G24 Power (real hardware, 9 Dec 2026)

First physical-device pass, closing the audit's main UNVERIFIED item.
Method: wireless ADB pairing (`adb pair` + `adb connect` on Wi-Fi) →
`adb reverse` localhost tunnel to a local static server → Chrome DevTools
Protocol over `adb forward` for in-page assertions → `adb screencap` for
visual checks → genuine `adb shell input tap` touches for gesture tests.

## Device under test
| Item | Value |
|---|---|
| Model | moto g24 power (`fogorow`) |
| Android | 14 (SDK 34) |
| Display | 720×1612 @ 280 dpi (Chrome viewport 411×773 CSS, DPR 1.75) |
| RAM | 3,864 MB total (4 GB variant — above the app's 2 GB floor target) |
| Chrome | 158.0.8127.107 |
| Google TTS | `com.google.android.tts` present (20261109 build) |
| Battery | 81% during tests |

## Results

| # | Test | Result |
|---|---|---|
| 1 | App loads (Hindi home, 8 language chips, skill grid) | ✅ Screenshot-verified; Devanagari/Tamil/Bengali/Telugu/Gujarati/Kannada chips render correctly |
| 2 | PWA installability | ✅ Chrome shows "Install AI Tutor Bharat" banner (SVG icon accepted by Chrome 158) |
| 3 | **Voice inventory** | ✅ **89 local voices.** Exact local matches for **all 8 pack locales**: `en_IN`, `hi_IN`, `bn_IN`, `ta_IN`, `te_IN`, `mr_IN`, `gu_IN`, `kn_IN` — plus Malayalam, Punjabi, Odia, Assamese, Urdu, Maithili, Konkani, Santali, Bodo, Dogri, Kashmiri, Manipuri, Sanskrit, Nepali, Sindhi: **every Scheduled-language voice already on this phone**, ready for Tier-3/4 packs |
| 4 | **Indian accent selection** | ✅ Parent Report shows *"Voice: English India — Indian English accent ✓"*; direct utterance test with the `en-IN` voice: `onstart` fired, no errors |
| 5 | Lesson flow (English Addition) | ✅ Question/visuals/options render; correct answer → praise + explanation; mastery persisted to `localStorage` (att 1 / ok 1) across reloads |
| 6 | **Offline reload** | ✅ With network emulated fully offline, reload serves the app from the service-worker cache (25 skills, 8 chips) |
| 7 | **Auto-speak on lesson open** | ✅ `speechSynthesis.speaking == true` after opening a lesson following a genuine touch |
| 8 | **Listen button (real tap)** | ✅ `speaking == true` after `adb input tap` on the button |
| 9 | Parent Report | ✅ Child-name field, stats (0/0/25 → updates after answers), per-skill mastery rows, voice line |

## Bugs found by device testing (both fixed & re-verified on-device)
1. **Celebration overlay stuck visible.** `.celebrate{display:flex}` overrode
   the `hidden` attribute. Fix: `.celebrate[hidden]{display:none}` — verified
   `getComputedStyle(...).display === "none"` after fix. (Desktop-only
   checking missed this; screenshots caught it in minutes.)
2. **Chrome drops speech after `cancel()`.** The app cancelled before every
   utterance; Listen taps produced silence on-device while a direct
   `speak()` worked. Fix: cancel only when speaking/pending, then speak
   after an 80 ms gap. Verified: auto-speak and Listen-tap both report
   `speaking == true`. Also added `updateViaCache: "none"` on SW
   registration so deployed fixes reach installed PWAs immediately
   (the stale-cache detour during testing — SW serving old CSS — is exactly
   what this prevents).

## Limitations of this pass
- CDP `element.click()` drove *navigation* in-page (no user activation);
  gesture-sensitive checks (speech) were re-done with real `input tap`
  touches — those are the results marked ✅ above.
- One device only (4 GB / Android 14 / Chrome 158). A true 2 GB Android Go
  pass and iOS Safari remain unverified; TalkBack walkthrough not yet done.
- Audible quality can't be judged remotely — the agent verified the Indian
  voice is *selected and speaking*; a human listening check of tone/pace is
  still worthwhile (one tap on Listen).
- Test harness note: the local Python static server died twice mid-test
  (process lifecycle); production serving (GitHub Pages / Capacitor) is
  unaffected. Final verification used a persistent background server.

## Tier-3 spot-check (same device, 9 Dec 2026)
Urdu (RTL/Nastaliq) added after the first pass; re-verified on-device:
- 13 language chips render (incl. اردو، മലയാളം, ਪੰਜਾਬੀ, ଓଡ଼ିଆ, অসমীয়া); Urdu chip selectable
- `document.dir === "rtl"`, `lang="ur"`; header, hero, skill cards, lesson all
  mirror correctly (screenshots inspected); Nastaliq text crisp, no tofu
- Parent Report voice line: **Urdu India** (`ur_IN`) selected — exact-locale tier
- Lesson: حروف پہچانو opens, big ب visual, options ب/ت/ث tap targets correct
- Fixes from screenshots: RTL back-arrow direction (→) and bidi-safe age ranges (LRM marks)

## Tier-4 spot-check (same device, 9 Dec 2026)
Santali (Ol Chiki) + Kashmiri (Perso-Arabic RTL) added after the first pass;
re-verified on-device:
- All 23 language chips render incl. ᱥᱟᱱᱛᱟᱲᱤ and کٲشُر; no tofu boxes in Ol Chiki
- Santali: `lang=sat`, title ᱮ ᱟᱭ ᱜᱩᱨᱩ, 25 skills; Parent Report voice line
  **Santali India** selected; lesson visual ᱠ renders correctly
- Kashmiri: `dir=rtl`, `lang=ks`, 25 skills; voice line **Kashmiri India**
  selected; lesson (حَرف پَہٲچنو, visual ک, options ک/کھ) mirrors correctly
- Low-resource wording remains **draft** pending native-speaker/SCERT review
  (rendering/voice/routing are verified; text accuracy is not)

## Dropdown + dark mode spot-check (same device, 9 Dec 2026)
Header redesigned after user feedback (23 chips took two rows):
- Language `<select>` dropdown: 23 options verified present; switching to
  Urdu via the dropdown sets `dir=rtl`, `lang=ur`, Urdu title — header is now
  a single row (🦉 title · dropdown · theme button)
- Dark mode: first load followed the phone's own dark system theme
  (body `rgb(20,16,31)`); toggle flipped computed background to light
  `rgb(245,243,255)` and back, `data-theme` attribute + stored preference
  (`atb_v1.theme`) verified in both directions. Screenshots inspected —
  one contrast bug found & fixed (ghost-button text on white in dark mode).

## Pilot-readiness update
Android-Go-class delivery is now hardware-evidenced on a mainstream Moto G:
offline ✓, Indian voices for all current + future pack languages ✓,
installable PWA ✓, lesson loop + persistence ✓. Remaining pre-pilot items
unchanged: native-speaker pack review, ASER baseline design, 2 GB device pass.
