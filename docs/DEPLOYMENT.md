# Deployment — reaching a no-data home on a shared phone

The app is the easy part. Distribution is the product. Four channels, all
usable with zero internet at the point of use:

## 1. Sideload APK (primary)
- Capacitor build → **single ~4 MB APK**, Android 8+, arm64 + armv7.
- Share via WhatsApp document, Bluetooth, Nearby Share, SHAREit, USB-C cable.
- Installs without Play Store / Google account (school & parent devices).
- Play Store listing optional, later, for discoverability — never required.

## 2. SD-card content packs (storage-poor reality)
- One pack per language (~8–25 MB: JSON + compressed audio + optional voice).
- Copy folder `packs/ta/` to phone/SD card; app detects & offers install.
- Works on phones with <1 GB free: packs live on the SD card, shell stays tiny.
- Versioned (`pack.json` with checksum); swap is atomic.

## 3. School / anganwadi hotspot (no backhaul needed)
- A ₹6k Raspberry Pi / old laptop / teacher phone runs a local Wi-Fi hotspot
  (`tutor.local`) serving APK + packs + a dashboard for the teacher.
- Children sync progress to the Pi; Pi syncs anonymised aggregates when it
  gets internet. Class of 40 on one hotspot, zero data cost.

## 4. Peer-to-peer within family/village
- "Send to a friend" exports a ZIP (APK + pack + progress backup) shareable
  over WhatsApp/Bluetooth — the way apps actually spread in small towns.

## Onboarding a pre-literate parent (2 minutes, no manual)
1. Open app → pick language from the header **dropdown** (native-script names; greeting spoken in it). 🌙 toggle (top-right) switches dark mode.
2. Tap photo/emoji for child age band → tutor speaks first lesson immediately.
3. Parent dashboard is one tap away, in the same language, icon-led.

## Ops guardrails
- Crash-free target: no network calls in lesson paths; all errors degrade to
  "tap the speaker" rather than blank screens (see `opengame-stability`
  mindset applied to edtech).
- Update cadence: termly pack drops; shell updates only when shells must change.
- Metrics that matter: lessons/child/week, mastery movement per sub-skill,
  ASER-bucketed oral checks termly — **not** DAU vanity. Consent-gated, on-device first.
