# AI Tutor Bharat — A proposal for Government of India

**Offline-first AI tutor for foundational learning (Classes 1–5), in the child's
home language, on the phone the family already owns.**

Prepared for: Ministry of Education, Government of India (Samagra Shiksha /
NIPUN Bharat), State Education Departments & SCERTs
Status: Working prototype (v0.2, open-source MIT) — seeking approval for a
field pilot and independent evaluation. Figures marked *indicative* are
planning estimates for appraisal discussion, not commitments.

---

## 1. The ask in one paragraph

Approve a phased adoption of AI Tutor Bharat as the **offline FLN practice
layer** for Classes 1–5 under NIPUN Bharat / Samagra Shiksha: start with a
100-school pilot in two aspirational districts (one Hindi-belt, one
non-Hindi), independently evaluated against ASER-style oral assessments;
scale state-by-state through SCERT-reviewed language packs to all 22 scheduled
languages. The software is already built, open-source, and runs with
**zero marginal cost per child** — no new devices, no data plans, no servers
required in the classroom.

## 2. The problem

- **Foundational learning poverty is the binding constraint.** ASER surveys
  repeatedly show large shares of Class 3–5 children cannot read a Class 2
  text or do basic subtraction/division — the exact NIPUN Bharat gaps
  (oral reading, number sense operations) this app targets.
- **The devices in homes are cheap and shared.** The median family phone is a
  ₹6,000–₹9,000 Android Go device (2 GB RAM), shared by parents and siblings,
  with patchy connectivity and <1 GB free storage. Cloud tutors and heavy
  on-device LLMs simply do not run there.
- **Language is the first barrier.** A Tamil- or Santali-speaking 6-year-old
  taught through English/Hindi text she cannot yet read is locked out before
  lesson one. NEP 2020 and NCF-FS put the home language first — technology
  must too.
- **Pre-readers cannot type.** A tutor for ages 3–8 must be voice-first:
  listen, tap, speak. Text is a layer, never a gate.

## 3. The solution (already prototyped and validated)

AI Tutor Bharat is a **fully offline, voice-first tutor** aligned chapter-by-chapter
to NCERT textbooks — Class 1–2 *Joyful Mathematics* (NCF-FS) and Class 3–5
*Maths Mela* (full map: `NCERT-CLASS1-5-MATHS.md`). Three strands:

| Strand | Coverage in prototype |
|---|---|
| 📖 Literacy | Akshara/sound → blending → story inference, per script logic of each language (abugida families taught as units, Nastaliq RTL when Urdu ships) |
| 🔢 Numeracy (NCERT Classes 1–5) | Counting → addition/subtraction → tens/place-value → 4-digit & lakh numbers → tables ↔ division → fractions → perimeter/area → angles → map scale → time, money, data — static packs **plus procedural generators** (infinite practice, zero content cost per new number) |
| 🧠 Critical thinking | Patterns, odd-one-out, cause–effect in stories, "all birds fly?" traps (penguin) — the strand most apps skip |

**The tutor brain** is a mastery engine (Bayesian Knowledge Tracing per
sub-skill), not a chatbot: wrong answer → smaller-step hint → retry →
explanation, with misconception-aware distractors (e.g. perimeter answered
with length×breadth). An LLM is used *teacher-side* (drafting content),
never in the child's critical path — that is what makes it runnable on a
2 GB phone. 25 skills/language today; 23 packs live — all 22 Scheduled languages + English bridge (Hindi, English,
Tamil, Bengali, Telugu, Marathi, Gujarati, Kannada, Urdu, Malayalam, Punjabi, Odia, Assamese,
Nepali, Maithili, Dogri, Sanskrit, Konkani, Kashmiri, Sindhi, Santali, Bodo, Manipuri); roadmap in
`ROADMAP.md`. Low-resource packs are drafts pending native-speaker/SCERT review before pilot use.

**Form factor:** a <0.3 MB installable PWA wrapped as a ~5 MB sideloadable
APK. Airplane-mode proof. Text-to-speech from device voices with Indian-accent
ranking (Piper offline packs planned as fallback), large tap targets, TalkBack-friendly, reduced-motion
safe, one-row language dropdown (23 native-script names), persistent dark-mode
toggle (system-preference default), per-child profiles on shared devices, parent report in the parent's
language ("can count to 20; confuses similar-looking aksharas").

## 4. Why this architecture wins at national scale

| National constraint | How we meet it |
|---|---|
| No connectivity in classrooms/homes | Offline-first; service-worker cache; lessons never block on network |
| Cheap, shared, storage-poor phones | 2 GB RAM / Android 8+; SD-card language packs; 150 MB total ceiling |
| 22+ languages, many low-resource | Pack = one folder (JSON+audio). State SCERT authors/reviews its own pack; no code change to ship a language |
| Data protection (DPDP Act, 2023) | Child progress on-device by default; no accounts, no phone numbers, no ads/trackers. Aggregate sync only with school/parent opt-in, India-hosted |
| Teacher trust & adoption | NCERT chapter tags on every skill; parent/teacher report in home language; teacher dashboard on the school hotspot; content reviewed by native-speaker teachers before release |
| Cost at 25-crore-student scale | Marginal cost per child ≈ ₹0 (family/school device already present). Scale cost is content + training + evaluation, not infrastructure (see §6) |
| Sovereignty & no lock-in | Open-source MIT; runs on BharatNet / school intranet / DIKSHA-adjacent distribution; sideload + QR/SD/peer sharing — works even where Play Store doesn't reach |

Distribution channels (all internet-free at point of use): sideloaded APK via
WhatsApp/Bluetooth/Nearby Share; SD-card packs; a ₹6,000 school hotspot
(Raspberry Pi / old laptop / teacher phone serving `tutor.local` to a class of
40); PM SHRI / Kendriya Vidyalaya / Zila Parishad school networks for seeding.

## 5. Phased rollout (proposed)

| Phase | Scope | Gate to next phase |
|---|---|---|
| **0. Pilot (Months 1–6)** | 100 schools, 2 aspirational districts (Hindi-belt + one non-Hindi), ~10–20k children; ASER-style baseline/endline oral assessment; independent evaluator | Pre-registered learning-gain thresholds met; teacher-usability sign-off |
| **1. State proof (Year 1)** | 10,000 schools across 2 states; SCERT pack-review boards; DIKSHA/NISHTHA-linked teacher micro-modules | Movement in FLN indicators; cost-per-child audited |
| **2. Regional scale (Years 2–3)** | 1 lakh schools; Tier-3 languages (Malayalam, Punjabi, Odia, Assamese, Urdu…) + STT read-aloud (Vosk small models) | State dashboards show mastery movement, not just downloads |
| **3. National (Years 4–5)** | All elementary schools (~system scale: ~15 lakh schools, ~25 crore students) | Sustained FLN reporting to NIPUN Bharat reviews |

Success metrics are **learning**, not engagement vanity: ASER-bucketed movement
(letters→words→sentences; counting→operations), mastery per NCERT sub-skill,
sessions/child/week — reported in aggregate, consent-gated.

## 6. Indicative costs (for appraisal; to be validated in pilot)

| Item | Indicative estimate* |
|---|---|
| Language pack (authoring, native-teacher review, voice QA, textbook akshara ordering) | ₹8–15 lakh per language (one-time) |
| School hotspot kit (optional; reuses teacher phone/laptop where possible) | ₹0–6,000 per school (one-time) |
| Teacher orientation (DIKSHA/NISHTHA micro-modules, 2 hrs) | Marginal — rides existing in-service training rails |
| Per-child delivery (app, sync, support) | ≈ ₹0 marginal — offline, on existing devices |
| Pilot (100 schools, 2 districts, incl. independent evaluation) | ₹8–12 crore *indicative all-in* |
| National content completion (22 languages + depth generators) | ₹3–5 crore *indicative one-time*, then termly pack updates |

\* Order-of-magnitude planning figures to be firmed up with state PFMS/appraisal
processes. The structural point is invariant: **cost scales with languages and
schools seeded, not with children served** — the opposite of cloud-tutor economics.

## 7. Alignment with national missions

- **NEP 2020 / NCF-FS & NCF-SE Preparatory Stage:** home-language-first, play-based, competency-based — mirrored in pack design and voice-first interaction.
- **NIPUN Bharat (Samagra Shiksha):** directly targets its FLN goals — oral language, reading, numeracy operations for Grades 1–5; termly ASER-style checks built into the pilot design.
- **DIKSHA / PM eVIDYA:** distribution and teacher-training rails; app content indexed to NCERT chapter codes for interoperability; no parallel platform lock-in.
- **Digital India / Bhashini:** synergy — Bhashini-class language models can later power teacher-side content drafting and voice packs for low-resource languages (Santali, Bodo, Maithili…) while the child-facing tutor stays offline and deterministic.
- **Aspirational Districts & PM SHRI:** pilot geography and seeding networks chosen accordingly.
- **DPDP Act 2023 & child safety:** data-minimal by design; no behavioural advertising, no child accounts, parental/school consent gates for any sync; audit-friendly open code.

## 8. Risks and mitigations (stated plainly)

| Risk | Mitigation |
|---|---|
| Device TTS quality varies by language/phone | Indian-accent voice ranking + on-screen voice check (see AUDIT.md); Piper offline voice packs planned as fallback; per-language voice QA in pack checklist; parent-read mode when no voice exists |
| Content errors in 22 languages | Native-speaker teacher review gate per pack (no publish without it); versioned packs with rollback |
| Screen-time concerns for young children | Short sessions, tap+listen design, parent report visibility, activity prompts that send children to physical objects (NCERT craft/measurement tasks) |
| Teacher adoption | 2-hour DIKSHA module, classroom hotspot dashboard, SCERT co-branding of packs |
| Pilot shows no learning gain | Pre-registered thresholds + kill/pivot gate before scale funds are committed — the pilot exists precisely to answer this |

## 9. What exists today (verifiable now)

- Public repository: https://github.com/apoorvsingh090/ai-tutor-bharat (MIT)
- Runnable offline prototype in 8 languages, 25 skills/language,
  NCERT Class 1–5 maths (authored + procedural depth generators);
  generation test-suite: 11,200 generated items validated clean
- Device-verified on Moto G24 Power (Android 14, Chrome 158): 575-lesson sweep
  across all 23 packs, every Indian voice selected, offline reload, language
  dropdown + dark mode — `docs/DEVICE-TEST-MOTOG.md`, `docs/AUDIT.md`
- `docs/pitch-deck.html` — 10-minute presenter deck (open in any browser)
- Demo: `cd app && python -m http.server 8000` — open on any phone/laptop

## 10. Immediate next steps requested

1. Nodal officer + evaluator nomination for the 2-district pilot; freeze success thresholds *before* baseline.
2. School selection (government + PM SHRI mix) and SCERT pack-review boards for Hindi + one Tier-2 language.
3. Baseline ASER-style oral assessment; 90-day usage + usability readout; endline + independent report to the Ministry.
4. Decision gate: scale, adapt, or stop — with all data and code open for audit.

*AI Tutor Bharat — पढ़ो • गिनो • सोचो. Every child, every language, every phone.*
