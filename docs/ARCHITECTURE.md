# Architecture — why it runs on a ₹7,000 phone

## Reality check on "on-device LLM"

A 0.5B quantized model (Qwen2.5-0.5B / SmolLM-360M, Q4 ≈ 300–400 MB) plus
runtime needs ~1 GB free RAM and sustained CPU — on a 2 GB Android Go device
shared by a family that is unusable and thermally throttled. Meanwhile, for
foundational skills (akshara, counting, patterns), a student does not need
open-ended generation. They need:

- **Diagnosis** — which exact sub-skill failed? (e.g. writes 6↔9 mirror, or
  can name letters but cannot blend क+मल)
- **Scaffolding** — a hint one step smaller than the question
- **Practice at the right level** — items generated within a tiny, safe space

All three are solved better offline by a **mastery engine + item generators**
than by a general LLM. So the tutor is hybrid:

```text
┌──────────────────────────── cheap phone (offline, daily use) ────────────────────────────┐
│  PWA shell + Capacitor APK (~4 MB)                                                          │
│  ├── Adaptive engine: Bayesian Knowledge Tracing per sub-skill (localStorage/IndexedDB)     │
│  ├── Procedural item generators (numeracy, patterns) + curated packs (literacy, stories)   │
│  ├── Socratic hint chains (pre-authored per misconception)                                   │
│  ├── TTS: device speechSynthesis voices (+ Piper TTS packs for hi/ta/te/bn when needed)    │
│  └── STT (optional pack): Vosk small (~40 MB/lang, streaming, offline) for read-aloud      │
│  Content packs per language: JSON + audio, SD-card / QR / hotspot installable, versioned   │
└─────────────────────────────────────────────────────────────────────────────────────────────┘
              ▲ sync when online (opportunistic, tiny JSON deltas)        ▲ teacher-side
              │                                                            │ generation
┌──────────────┴──────────────┐                              ┌─────────────┴──────────────────┐
│ Cloud sync (optional)        │                              │ Content studio (teacher/NGO)    │
│ • anonymised mastery vectors │                              │ • LLM drafts new stories/items  │
│ • pack updates, new languages│                              │ • human review per language     │
│ • A/B of hint wording        │                              │ • ASER/NCF tagging, audio QC    │
└──────────────────────────────┘                              └─────────────────────────────────┘
```

LLMs live **teacher-side** (drafting stories, translating with review,
cloning voices) — never in the child's critical path. If/when 4 GB phones
dominate, an optional MLC-LLM pack can plug into the same hint interface
without changing pedagogy.

## Tech choices for cheap phones

| Layer | Choice | Why |
|---|---|---|
| App shell | Vanilla HTML/CSS/JS PWA, no framework | 0 build, ~150 KB shell, runs on WebView of Android 8+ |
| Language selector | Native `<select>` dropdown (23 packs) | One header row; accessible, TalkBack-friendly |
| Theme | CSS variables, `prefers-color-scheme` default + stored toggle | Dark mode with zero extra assets |
| Native wrap | Capacitor → single APK | Sideloadable, no Play dependency, `file://` safe |
| Storage | localStorage now; IndexedDB planned | Works offline, survives restarts, shared-device profiles |
| Mastery | BKT-lite per sub-skill | Explainable to teachers: P(known) per skill; rises on correct answers, decays on errors |
| TTS | `speechSynthesis` with Indian-accent voice ranking (see AUDIT.md); Piper packs planned fallback | Zero download on most Androids |
| STT | Vosk `small` models, opt-in per language | Offline read-aloud scoring; English/Hindi first |
| Sync | Not yet built — planned opportunistic JSON over HTTPS | Tutor never blocks on network; works for months offline |
| Distribution | APK + SD packs + school hotspot (see DEPLOYMENT.md) | Reaches no-data homes |

## Data model (per child, on-device only by default)

```text
childProfile { id, name, ageBand, lang, createdAt }
mastery[skillId] = { pKnow: 0..1, attempts, correct, lastSeen, streak }
misconceptions[skillId] = { tag, count }   // e.g. 'mirror-6-9', 'akshara-visual-similar'
events[] = last 500 answer events (for parent report; synced only if parent opts in)
```

Privacy: no names leave the device without explicit parent/teacher opt-in.
No ads, no trackers, no accounts required. School mode uses a classroom code,
not phone numbers.

## Offline guarantees

- Service worker precaches shell + active language pack → zero network after first load.
- Every lesson playable in airplane mode; TTS falls back to on-screen text + parent-read mode.
- Pack updates are atomic (new folder + pointer swap) — a dead battery mid-update never corrupts.
- Total footprint guardrail: warn at 20 MB app+pack; hard target ≤150 MB with all packs.
