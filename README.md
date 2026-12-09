# AI Tutor Bharat — Offline-first AI tutor for every Indian child

Deploy AI tutors on cheap smartphones and offline apps in every major Indian
language. Focus first on **foundational literacy, numeracy and critical
thinking for all kids** (ages 3–10, Classes 1–5 / NEP Foundational Stage).

## The problem in one line

250M+ Indian children, most in homes with a ₹6k–₹9k Android Go phone (2 GB RAM,
patchy 2G/4G, shared device, <1 GB free storage) and a home language that is
not English or Hindi. The tutor must live **fully offline on that phone**,
speak the child's language, and teach a pre-reader who cannot type or read
instructions yet.

## What this repo is

**We stick to NCERT curriculum** — Class 1–2 *Joyful Mathematics* and
Class 3–5 *Maths Mela* (chapter map in `docs/NCERT-CLASS1-5-MATHS.md`).

A working prototype + deployment blueprint, not a demo landing page:

| Piece | Where | What it proves |
|---|---|---|
| Offline PWA prototype | `app/` | Runs offline on Android Go, installable, <2 MB, voice-first, Hindi/English/Tamil packs, adaptive mastery |
| Curriculum map | `docs/CURRICULUM.md` | Every lesson mapped to NCF-FS / FLN targets & ASER levels |
| Architecture | `docs/ARCHITECTURE.md` | Why no on-device LLM on 2 GB phones; hybrid offline engine + optional online distillation |
| Deployment | `docs/DEPLOYMENT.md` | Sideload APK / SD-card packs / school Pi hotspot / peer sharing — no Play Store, no internet needed |
| Roadmap | `docs/ROADMAP.md` | Path to 22 scheduled languages, state-board alignment, ASER-validated pilots |

## Pitch to Government of India

- **`docs/PITCH-GOI.md`** — full proposal: pilot design, phased national rollout,
  indicative costs, NIPUN Bharat / Samagra Shiksha / DIKSHA alignment, DPDP privacy.
- **`docs/pitch-deck.html`** — 10-minute presenter deck (open in a browser, arrow keys);
  print to PDF for circulation.
- **`docs/AUDIT.md`** — full audit: voice/TTS deep-dive, security, offline, accessibility.

## Quick start (no build step)

```text
cd app
python -m http.server 8000
# open http://localhost:8000 on phone/laptop
```

Or just open `app/index.html` in Chrome — it works from `file://` too.
Install: Chrome menu → "Add to Home screen" (PWA). For Android Go distribution
wrap with Capacitor (see `docs/DEPLOYMENT.md`) → single ~4 MB APK, sideloadable.

## Design principles (non-negotiable)

1. **Offline-first, voice-first.** No internet, no typing, no reading needed
   to start. Tap + listen. Text is a layer on top of audio, never a gate.
2. **Home language first, English as a bridge.** Child thinks in Tamil/Telugu/
   Bengali… — tutor's inner voice speaks that language; English vocabulary is
   introduced as a *second* layer inside the same lesson, per NEP three-language logic.
3. **Cheap-phone budget.** ≤30 MB app+active pack, ≤150 MB total, runs on
   2 GB RAM / Android 8+, 720p, battery-light. Zero heavy frameworks.
4. **Socratic, not answer-machine.** Wrong answer → hint → smaller step →
   retry. The "AI" is a mastery engine (BKT) that diagnoses *which* sub-skill
   failed, not a chatbot that blurts answers.
5. **Parent/teacher legible.** One progress screen in the parent's language:
   "can count to 20, struggles with letters that look alike" — no jargon.
6. **Gender- and disability-aware.** Large targets, colour never the only
   signal, reduced motion, works with TalkBack, shared-device profiles per child.

## Languages (rollout order)

Tier 1 (prototype): Hindi, English, Tamil
Tier 2 (added, prototype packs live): Bengali, Telugu, Marathi, Gujarati, Kannada
Tier 3 (added, packs live — device voices verified on Moto G): Malayalam, Punjabi, Odia, Assamese, Urdu (RTL/Nastaliq)
Tier 4 (added, packs live — draft packs pending native-speaker/SCERT review):
Santali (Ol Chiki), Bodo, Maithili, Dogri, Kashmiri (Perso-Arabic, RTL),
Konkani, Manipuri (Bengali script), Nepali, Sanskrit, Sindhi.
→ All 22 Scheduled languages + English bridge = 23 packs live.

Scripts matter: Devanagari/Bengali/Tamil akshara logic differs from Latin
phonics — packs are per-script, not transliterations. See `docs/CURRICULUM.md`.

## Status

Prototype v0.2 — NCERT Classes 1–5 maths (authored + procedural depth generators),
literacy & critical-thinking packs in 23 packs (all 22 Scheduled languages +
English), mastery tracking on-device, Indian-accent-aware TTS via device
voices, language dropdown + dark mode. Audited in `docs/AUDIT.md`.
Next: ASER-style oral assessment mode, STT (Vosk small) for speaking practice, Capacitor APK.
