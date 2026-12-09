/* AI Tutor Bharat — offline adaptive tutor engine.
   BKT-lite mastery per skill + Socratic hint chains from content packs.
   No network, no framework. Works on Android Go (2 GB RAM). */
(function () {
  "use strict";
  var KEY = "atb_v1";
  var state = load() || { lang: "hi", childName: "", mastery: {}, totals: { att: 0, ok: 0 } };

  var $ = function (id) { return document.getElementById(id); };
  var els = {
    title: $("appTitle"), subtitle: $("appSubtitle"), langSwitch: $("langSwitch"),
    home: $("view-home"), lesson: $("view-lesson"), progress: $("view-progress"),
    heroQuote: $("heroQuote"), btnProgress: $("btnProgress"), chooseTitle: $("chooseSkillTitle"),
    skillGroups: $("skillGroups"), offlineNote: $("offlineNote"),
    btnBack: $("btnBack"), btnBack2: $("btnBack2"), lessonProgress: $("lessonProgress"),
    bubble: $("bubbleText"), visual: $("visualBox"), question: $("questionText"),
    listenBtn: $("listenBtn"), options: $("optionsBox"), feedback: $("feedbackBox"),
    btnNext: $("btnNext"), tutorCard: $("tutorCard"), celebrate: $("celebrate"),
    progressTitle: $("progressTitle"), childNameLabel: $("childNameLabel"),
    childNameInput: $("childNameInput"), btnSaveName: $("btnSaveName"),
    statAttempts: $("statAttempts"), statCorrect: $("statCorrect"), statSkills: $("statSkills"),
    masteryList: $("masteryList"), btnReset: $("btnReset"), mascotBtn: $("mascotBtn"),
    voiceInfo: $("voiceInfo"), themeBtn: $("themeBtn"),
    navHome: $("navHome"), navProgress: $("navProgress"),
    navHomeLabel: $("navHomeLabel"), navProgressLabel: $("navProgressLabel"),
  };

  var current = null; // {skill, idx, tries, done}
  var voiceReady = false;

  function load() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  function pack() { return window.PACKS[state.lang] || window.PACKS.hi; }
  function ui() { return pack().ui; }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  /* ---------- TTS (device voices first; graceful fallback) ---------- */
  // Prefer an exact locale match (e.g. en-IN Indian English) over any
  // same-language voice, so English lessons use an Indian accent when the
  // device has one (Android Google TTS "English (India)", Microsoft
  // Neerja/Prabhat on Windows). Falls back: en-GB -> any en -> device default.
  function pickVoice(locale) {
    if (!("speechSynthesis" in window)) return null;
    var voices = window.speechSynthesis.getVoices() || [];
    if (!voices.length) return null;
    var want = (locale || "").toLowerCase().replace("_", "-");
    var prefix = want.split("-")[0], region = want.split("-")[1] || "";
    var i, v, lang, name;
    for (i = 0; i < voices.length; i++) {
      v = voices[i];
      if (v.lang && v.lang.toLowerCase().replace("_", "-") === want) return v;
    }
    if (region) {
      for (i = 0; i < voices.length; i++) {
        v = voices[i]; lang = (v.lang || "").toLowerCase(); name = (v.name || "").toLowerCase();
        if (lang.indexOf(prefix) === 0 &&
            (name.indexOf("india") >= 0 || name.indexOf("neerja") >= 0 ||
             name.indexOf("prabhat") >= 0 || lang.split("-")[1] === region)) return v;
      }
    }
    if (prefix === "en") {
      for (i = 0; i < voices.length; i++) {
        if ((voices[i].lang || "").toLowerCase().indexOf("en-gb") === 0) return voices[i];
      }
    }
    for (i = 0; i < voices.length; i++) {
      if ((voices[i].lang || "").toLowerCase().indexOf(prefix) === 0) return voices[i];
    }
    return null;
  }

  function speak(text) {
    if (!text || !("speechSynthesis" in window)) return;
    var doSpeak = function () {
      try {
        var u = new SpeechSynthesisUtterance(text);
        u.lang = pack().tts; u.rate = 0.92; u.pitch = 1.05;
        var v = pickVoice(pack().tts);
        if (v) u.voice = v;
        window.speechSynthesis.speak(u);
      } catch (e) {}
    };
    // Chrome/Android drops an utterance spoken immediately after cancel();
    // only cancel when actually speaking, and give the engine a breather.
    try {
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
        setTimeout(doSpeak, 80);
      } else {
        doSpeak();
      }
    } catch (e) { doSpeak(); }
  }
  if ("speechSynthesis" in window) {
    var warm = function () { window.speechSynthesis.getVoices(); voiceReady = true; try { updateVoiceInfo(); } catch (e) {} };
    warm(); window.speechSynthesis.onvoiceschanged = warm;
  }

  /* ---------- Mastery (BKT-lite) ---------- */
  function masteryOf(skillId) {
    if (!state.mastery[skillId]) state.mastery[skillId] = { p: 0, att: 0, ok: 0 };
    return state.mastery[skillId];
  }
  function record(skillId, correct) {
    var m = masteryOf(skillId);
    m.att++; state.totals.att++;
    if (correct) { m.ok++; state.totals.ok++; m.p = m.p + (1 - m.p) * 0.35; }
    else { m.p = Math.max(0.02, m.p * 0.55); }
    if (m.p > 0.99) m.p = 0.99;
    save();
  }
  function levelLabel(p) {
    if (p >= 0.75) return ui().mastered;
    if (p >= 0.3) return ui().learning;
    return ui().started;
  }
  function starsFor(p) {
    if (p >= 0.75) return "★★★";
    if (p >= 0.45) return "★★☆";
    if (p >= 0.15) return "★☆☆☆".slice(0, 3);
    return "☆☆☆";
  }

  /* ---------- Views ---------- */
  function show(view) {
    els.home.hidden = view !== "home";
    els.lesson.hidden = view !== "lesson";
    els.progress.hidden = view !== "progress";
    if (els.navHome && els.navProgress) {
      els.navHome.classList.remove("active");
      els.navProgress.classList.remove("active");
      if (view === "home") els.navHome.classList.add("active");
      else if (view === "progress") els.navProgress.classList.add("active");
    }
    window.scrollTo(0, 0);
  }

  function renderChrome() {
    var p = pack(), u = ui();
    document.documentElement.lang = state.lang;
    document.documentElement.dir = p.dir || "ltr";
    els.title.textContent = u.title;
    els.subtitle.textContent = u.subtitle;
    els.btnProgress.textContent = "📊 " + u.progress;
    els.chooseTitle.textContent = u.chooseSkill;
    els.offlineNote.textContent = u.offlineNote;
    els.progressTitle.textContent = "📊 " + u.progress;
    els.childNameLabel.textContent = u.childName;
    els.btnSaveName.textContent = u.save;
    els.btnReset.textContent = u.reset;
    var backArrow = p.dir === "rtl" ? "→ " : "← ";
    els.btnBack.textContent = backArrow + u.home;
    els.btnBack2.textContent = backArrow + u.home;
    els.listenBtn.textContent = "🔊 " + u.listen;
    if (els.navHomeLabel) els.navHomeLabel.textContent = u.home;
    if (els.navProgressLabel) els.navProgressLabel.textContent = u.progress;

    els.langSwitch.innerHTML = "";
    var sel = document.createElement("select");
    sel.className = "lang-select";
    sel.setAttribute("aria-label", u.pickLang || "Language");
    Object.keys(window.PACKS).forEach(function (code) {
      var o = document.createElement("option");
      o.value = code;
      o.textContent = window.PACKS[code].name;
      sel.appendChild(o);
    });
    sel.value = state.lang;
    sel.onchange = function () {
      state.lang = sel.value; save();
      current = null;
      renderChrome(); renderHome(); show("home");
      speak(pack().ui.subtitle);
    };
    els.langSwitch.appendChild(sel);
    document.querySelectorAll("[data-k]").forEach(function (el) {
      el.textContent = u[el.getAttribute("data-k")] || "";
    });
    els.childNameInput.value = state.childName || "";
    els.childNameInput.placeholder = u.childName + "…";
    applyTheme();
    updateVoiceInfo();
  }

  function renderHome() {
    var p = pack(), u = ui();
    els.heroQuote.textContent = "🦉 “" + heroLine() + "”";
    els.skillGroups.innerHTML = "";
    ["literacy", "numeracy", "thinking"].forEach(function (domain) {
      var skills = p.skills.filter(function (s) { return s.domain === domain; });
      if (!skills.length) return;
      var h = document.createElement("h3");
      h.className = "domain-title"; h.textContent = p.domains[domain];
      els.skillGroups.appendChild(h);
      var grid = document.createElement("div");
      grid.className = "skill-grid";
      skills.forEach(function (skill) {
        var m = masteryOf(skill.id);
        var b = document.createElement("button");
        b.className = "skill-btn dom-" + skill.domain;
        b.setAttribute("aria-label", skill.title);
        b.innerHTML = '<span class="skill-icon">' + skill.icon + "</span>" +
          '<span class="skill-name"></span>' +
          '<span class="skill-age">' + "‎" + (skill.cls ? skill.cls + " • " : "") + skill.age + " yrs • " + levelLabel(m.p) + "‎" + "</span>" +
          '<span class="skill-stars">' + starsFor(m.p) + "</span>" +
          '<span class="skill-bar"><i style="width:' + Math.round(m.p * 100) + '%"></i></span>';
        b.querySelector(".skill-name").textContent = skill.title;
        b.onclick = function () { startLesson(skill); };
        grid.appendChild(b);
      });
      els.skillGroups.appendChild(grid);
    });
  }

  function heroLine() {
    var n = state.totals.ok;
    var L = {
      hi: ["चलिए, आज खेल-खेल में सीखें!", "बहुत बढ़िया शुरुआत! आज फिर खेलें?", "वाह! तुम तो गुरु के सितारे बन रहे हो ⭐"],
      en: ["Come, let's learn while we play today!", "Great start! Shall we play again?", "Wow! You are becoming a Guru Star ⭐"],
      ta: ["வா, இன்று விளையாடிக் கற்கலாம்!", "நல்ல தொடக்கம்! இன்றும் விளையாடலாமா?", "வாவ்! நீ குரு நட்சத்திரமாகிறாய் ⭐"],
      bn: ["চলো, আজ খেলার ছলে শিখি!", "দারুণ শুরু! আবার খেলবে?", "বাহ! তুমি গুরু তারকা হয়ে উঠছো ⭐"],
      te: ["రండి, ఈరోజు ఆడుతూ నేర్చుకుందాం!", "మంచి ప్రారంభం! మళ్లీ ఆడుదామా?", "వావ్! నువ్వు గురు తారవుతున్నావు ⭐"],
      mr: ["चला, आज खेळता खेळता शिकूया!", "छान सुरुवात! पुन्हा खेळूया?", "वाह! तुम्ही गुरु तारा बनत आहात ⭐"],
      gu: ["ચાલો, આજે રમતાં રમતાં શીખીએ!", "સરસ શરૂઆત! ફરી રમીએ?", "વાહ! તમે ગુરુ સ્ટાર બની રહ્યા છો ⭐"],
      kn: ["ಬಾ, ಇಂದು ಆಡುತ್ತಾ ಕಲಿಯೋಣ!", "ಒಳ್ಳೆಯ ಆರಂಭ! ಮತ್ತೆ ಆಡೋಣವೇ?", "ವಾವ್! ನೀನು ಗುರು ನಕ್ಷತ್ರವಾಗುತ್ತಿದ್ದೀಯ ⭐"],
      ur: ["آؤ، آج کھیل کھیل میں سیکھیں!", "بہت اچھی شروعات! پھر کھیلیں؟", "واہ! تم گرو ستارہ بن رہے ہو ⭐"],
      ml: ["വാ, ഇന്ന് കളിച്ച് പഠിക്കാം!", "നല്ല തുടക്കം! വീണ്ടും കളിക്കാമോ?", "വാവ്! നീ ഗുരു നക്ഷത്രമാകുന്നു ⭐"],
      pa: ["ਆਓ, ਅੱਜ ਖੇਡ-ਖੇਡ ਵਿੱਚ ਸਿੱਖੀਏ!", "ਵਧੀਆ ਸ਼ੁਰੂਆਤ! ਮੁੜ ਖੇਡੀਏ?", "ਵਾਹ! ਤੁਸੀਂ ਗੁਰੂ ਸਿਤਾਰਾ ਬਣ ਰਹੇ ਹੋ ⭐"],
      or: ["ଚାଲ, ଆଜି ଖେଳରେ ଶିଖିବା!", "ଭଲ ଆରମ୍ଭ! ପୁଣି ଖେଳିବା?", "ବାହ! ତୁମେ ଗୁରୁ ତାରା ହେଉଛ ⭐"],
      as: ["আহা, আজি খেলি খেলি শিকা যাওক!", "ভাল আৰম্ভণি! আকৌ খেলিমনে?", "বাহ! তুমি গুৰু তৰা হৈ আছা ⭐"],
      ne: ["आउनुहोस्, आज खेल्दै सिकौं!", "राम्रो सुरु! फेरि खेलौं?", "वाह! तपाईं गुरु तारा बन्दै हुनुहुन्छ ⭐"],
      mai: ["आउ, आइ खेल-खेल मे सीखी!", "नीक शुरूआत! फेरि खेली?", "वाह! अहाँ गुरु तारा बनि रहल छी ⭐"],
      doi: ["आओ, अज्ज खेलदे-देंदे सिखचां!", "चंगा शुरुआत! फिरी खेलचां?", "वाह! तुस गुरु तारा बणदे ओ ⭐"],
      sa: ["आगच्छतु, अद्य क्रीडया शिक्षामहे!", "शोभनः आरम्भः! पुनः क्रीडामः?", "वाह! भवान् गुरुतारकः भवति ⭐"],
      kok: ["येवात, आयज खेळत खेळत शिकया!", "बरी सुरुवात! परत खेळया?", "वाह! तूं गुरु तारो जाता ⭐"],
      ks: ["بیہہٕ، وۄنہٕ کھیلہٕ کھیلہٕ سِکھٲوٲن؟", "بہتر شُروعاتٕ! واپس کھیلٲوٲن؟", "واہ! تۄٗہہٕ چھِہ گُرو تارہٕ بنان! ⭐"],
      sd: ["अचो, अजु खेल-खेल में सिखूं!", "सुठी शुरूआत! वरी खेलूं?", "वाह! तुं गुरु तारो बणंदो आहे ⭐"],
      sat: ["ᱦᱤᱡᱩᱜ ᱢᱮ, ᱛᱤᱱᱟᱹᱜ ᱠᱷᱮᱞᱚᱸᱫ ᱛᱮ ᱪᱮᱫᱚᱜᱼᱟ!", "ᱵᱷᱟᱹᱜᱤ ᱮᱦᱚᱵ! ᱟᱨᱦᱚᱸ ᱠᱷᱮᱞᱚᱸᱫᱟ?", "ᱣᱟᱦ! ᱟᱢ ᱫᱚ ᱜᱩᱨᱩ ᱤᱯᱤᱞ ᱦᱩᱭᱩᱜ ᱠᱟᱱᱟᱢ ⭐"],
      brx: ["फैबाय, दिनै खेलाय-खेलाय सिकिगन!", "मोजां जागायनाय! फिन खेलिगन ना?", "वाह! नों गुरु बिसां जाबायगासिनो दं ⭐"],
      mni: ["লাকউ, ঙসি শান্নদুনা তমসি!", "ফজবা হৌদোকলা! অমুক্কা শান্নসি?", "ৱা! নং গুরু থব্রনি ওইরে ⭐"]
    }[state.lang] || ["Come, let's learn while we play today!", "Great start! Shall we play again?", "Wow! You are becoming a Guru Star ⭐"];
    return n === 0 ? L[0] : (n < 5 ? L[1] : L[2]);
  }

  /* ---------- Lesson runner ---------- */
  function sessionItems(skill) {
    // Procedural NCERT depth skills: generate a fresh 5-item session each time.
    if (skill.genKey && window.DEPTH_GENS && window.DEPTH_GENS[skill.genKey]) {
      var out = [];
      for (var i = 0; i < 5; i++) out.push(window.DEPTH_GENS[skill.genKey](pack()));
      return out;
    }
    return skill.items;
  }

  function startLesson(skill) {
    current = { skill: skill, items: sessionItems(skill), idx: 0, tries: 0, done: false };
    show("lesson");
    renderItem();
  }

  function renderItem() {
    if (!current) return;
    var skill = current.skill, item = current.items[current.idx];
    var u = ui();
    current.tries = 0; current.done = false;
    els.lessonProgress.textContent = u.itemOf + " " + (current.idx + 1) + " " + u.ofWord + " " + current.items.length;
    els.bubble.textContent = "🦉 " + skill.title;
    els.visual.textContent = item.visual || "";
    els.visual.style.display = item.visual ? "" : "none";
    els.question.textContent = item.q;
    els.feedback.hidden = true; els.feedback.innerHTML = "";
    els.btnNext.hidden = true;
    els.options.innerHTML = "";
    item.options.forEach(function (opt, i) {
      var b = document.createElement("button");
      b.className = "opt"; b.textContent = opt;
      b.onclick = function () { choose(i, b); };
      els.options.appendChild(b);
    });
    // Speak the question (voice-first for pre-readers).
    setTimeout(function () { speak(item.q); }, 250);
  }

  function choose(i, btn) {
    if (!current || current.done) return;
    var skill = current.skill, item = current.items[current.idx], u = ui();
    var opts = els.options.children;
    if (i === item.correct) {
      current.done = true;
      record(skill.id, current.tries === 0);
      for (var k = 0; k < opts.length; k++) {
        opts[k].disabled = true;
        if (k === item.correct) opts[k].classList.add("right");
        else opts[k].classList.add("dim");
      }
      var praise = pick(u.praise);
      showFeedback("good", praise, u.whyLabel + ": " + item.why);
      speak(praise + " " + item.why);
      celebrate();
      revealNext();
    } else {
      current.tries++;
      btn.classList.add("wrong"); btn.disabled = true;
      record(skill.id, false);
      if (current.tries === 1) {
        showFeedback("hint", u.encourage, u.hintLabel + ": " + item.hint);
        speak(u.encourage + " " + item.hint);
      } else {
        current.done = true;
        for (var j = 0; j < opts.length; j++) {
          opts[j].disabled = true;
          if (j === item.correct) opts[j].classList.add("right");
          else opts[j].classList.add("dim");
        }
        showFeedback("good", u.whyLabel + " 💡", item.why);
        speak(item.why);
        revealNext();
      }
    }
  }

  function showFeedback(kind, lead, body) {
    els.feedback.className = "feedback " + kind;
    els.feedback.innerHTML = "";
    var s = document.createElement("span"); s.className = "fb-label"; s.textContent = lead;
    var t = document.createElement("span"); t.textContent = body;
    els.feedback.appendChild(s); els.feedback.appendChild(t);
    els.feedback.hidden = false;
  }

  function revealNext() {
    var u = ui(), skill = current.skill;
    var last = current.idx >= current.items.length - 1;
    els.btnNext.hidden = false;
    els.btnNext.textContent = last ? "🏠 " + u.almostDone : u.next;
    els.btnNext.onclick = function () {
      if (last) {
        current = null; renderHome(); show("home");
        speak(u.almostDone);
      } else {
        current.idx++; renderItem();
      }
    };
  }

  function celebrate() {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    els.celebrate.hidden = false;
    setTimeout(function () { els.celebrate.hidden = true; }, 900);
  }

  /* ---------- Progress / parent report ---------- */
  function renderProgress() {
    updateVoiceInfo();
    var p = pack(), u = ui();
    els.statAttempts.textContent = state.totals.att;
    els.statCorrect.textContent = state.totals.ok;
    var done = 0;
    els.masteryList.innerHTML = "";
    p.skills.forEach(function (skill) {
      var m = masteryOf(skill.id);
      if (m.p >= 0.75) done++;
      var row = document.createElement("div");
      row.className = "mastery-row";
      row.innerHTML = '<span class="m-icon">' + skill.icon + "</span>" +
        '<div class="m-main"><div class="m-name"></div>' +
        '<div class="m-bar"><i style="width:' + Math.round(m.p * 100) + '%"></i></div></div>' +
        '<span class="m-tag">' + levelLabel(m.p) + " • ★ " + m.ok + "/" + m.att + "</span>";
      row.querySelector(".m-name").textContent = skill.title;
      els.masteryList.appendChild(row);
    });
    els.statSkills.textContent = done + "/" + p.skills.length;
  }

  /* ---------- Theme (dark mode; stored choice wins, else OS preference) ---------- */
  function applyTheme() {
    var dark = state.theme ? state.theme === "dark"
      : !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
    if (els.themeBtn) els.themeBtn.textContent = dark ? "☀️" : "🌙";
  }

  /* ---------- Voice check (parent report: which accent is playing?) ---------- */
  function updateVoiceInfo() {
    if (!els.voiceInfo) return;
    var L = {
      en: ["🔊 Voice: {v} — Indian English accent ✓",
           "🔊 Voice: {v} — not Indian English. For Indian accent: Android Settings → Text-to-speech → Google TTS → English (India); Windows: install Microsoft Neerja / Prabhat.",
           "🔊 No English voice on this device. For Indian accent: Android Google TTS “English (India)”, or Windows Microsoft Neerja / Prabhat."],
      hi: ["🔊 आवाज़: {v} ✓", "🔊 आवाज़: {v}", "🔊 इस डिवाइस पर हिन्दी आवाज़ नहीं मिली — Android में Google TTS की हिन्दी आवाज़ चालू करें।"],
      ta: ["🔊 குரல்: {v} ✓", "🔊 குரல்: {v}", "🔊 இந்தச் சாதனத்தில் தமிழ்க் குரல் இல்லை — Google TTS-இல் தமிழை இயக்கவும்."],
      bn: ["🔊 কণ্ঠ: {v} ✓", "🔊 কণ্ঠ: {v}", "🔊 এই ডিভাইসে বাংলা কণ্ঠ নেই — Google TTS-এ বাংলা চালু করুন।"],
      te: ["🔊 స్వరం: {v} ✓", "🔊 స్వరం: {v}", "🔊 ఈ పరికరంలో తెలుగు స్వరం లేదు — Google TTS లో తెలుగును ప్రారంభించండి."],
      mr: ["🔊 आवाज: {v} ✓", "🔊 आवाज: {v}", "🔊 या उपकरणावर मराठी आवाज नाही — Google TTS मध्ये मराठी सुरू करा."],
      gu: ["🔊 અવાજ: {v} ✓", "🔊 અવાજ: {v}", "🔊 આ ઉપકરણ પર ગુજરાતી અવાજ નથી — Google TTS માં ગુજરાતી સક્રિય કરો."],
      kn: ["🔊 ಧ್ವನಿ: {v} ✓", "🔊 ಧ್ವನಿ: {v}", "🔊 ಈ ಸಾಧನದಲ್ಲಿ ಕನ್ನಡ ಧ್ವನಿ ಇಲ್ಲ — Google TTS ನಲ್ಲಿ ಕನ್ನಡ ಸಕ್ರಿಯಗೊಳಿಸಿ."],
      ur: ["🔊 آواز: {v} ✓", "🔊 آواز: {v}", "🔊 اس آلے پر اردو آواز نہیں — Google TTS میں اردو چالو کرو۔"],
      ml: ["🔊 ശബ്ദം: {v} ✓", "🔊 ശബ്ദം: {v}", "🔊 ഈ ഉപകരണത്തിൽ മലയാളം ശബ്ദമില്ല — Google TTS-ൽ മലയാളം പ്രവർത്തനക്ഷമമാക്കൂ."],
      pa: ["🔊 ਆਵਾਜ਼: {v} ✓", "🔊 ਆਵਾਜ਼: {v}", "🔊 ਇਸ ਡਿਵਾਈਸ ਉੱਤੇ ਪੰਜਾਬੀ ਆਵਾਜ਼ ਨਹੀਂ — Google TTS ਵਿੱਚ ਪੰਜਾਬੀ ਚਾਲੂ ਕਰੋ।"],
      or: ["🔊 ଶବ୍ଦ: {v} ✓", "🔊 ଶବ୍ଦ: {v}", "🔊 ଏହି ଡିଭାଇସରେ ଓଡ଼ିଆ ଶବ୍ଦ ନାହିଁ — Google TTS ରେ ଓଡ଼ିଆ ଚାଲୁ କର।"],
      as: ["🔊 মাত: {v} ✓", "🔊 মাত: {v}", "🔊 এই ডিভাইচত অসমীয়া মাত নাই — Google TTSত অসমীয়া চালু কৰা।"],
      ne: ["🔊 आवाज: {v} ✓", "🔊 आवाज: {v}", "🔊 यस यन्त्रमा नेपाली आवाज छैन — Google TTS मा नेपाली सक्रिय गर्नुहोस्।"],
      mai: ["🔊 आवाज: {v} ✓", "🔊 आवाज: {v}", "🔊 एहि यंत्र पर मैथिली आवाज नहि अछि — Google TTS मे मैथिली चालू करू।"],
      doi: ["🔊 अवाज़: {v} ✓", "🔊 अवाज़: {v}", "🔊 इस मशीन उप्पर डोगरी अवाज़ नेईं ऐ — Google TTS च डोगरी चालू करो।"],
      sa: ["🔊 स्वरः {v} ✓", "🔊 स्वरः {v}", "🔊 अस्मिन् यन्त्रे संस्कृतस्वरः नास्ति — Google TTS मध्ये संस्कृतं सक्रियताम्।"],
      kok: ["🔊 आवाज: {v} ✓", "🔊 आवाज: {v}", "🔊 ह्या यंत्रार कोंकणी आवाज ना — Google TTS त कोंकणी चालू करात।"],
      ks: ["🔊 آواز: {v} ✓", "🔊 آواز: {v}", "🔊 یٔہہٕ سۄٗٹہٕ چھُ کٲشُر آواز نَہٕ — Google TTS مَنٛزھ کٲشُر چالوٗ کٔرو۔"],
      sd: ["🔊 आवाज़: {v} ✓", "🔊 आवाज़: {v}", "🔊 हं यंत्र ते सिंधी आवाज़ न आहे — Google TTS में सिंधी चालू कयो।"],
      sat: ["🔊 ᱥᱟᱲᱟᱝ: {v} ✓", "🔊 ᱥᱟᱲᱟᱝ: {v}", "🔊 ᱱᱚᱶᱟ ᱡᱚᱱᱛᱨᱚ ᱨᱮ ᱥᱟᱱᱛᱟᱲᱤ ᱥᱟᱲᱟᱝ ᱵᱟᱝ ᱢᱮᱱᱟᱜᱼᱟ — Google TTS ᱨᱮ ᱥᱟᱱᱛᱟᱲᱤ ᱪᱟᱹᱞᱩ ᱢᱮ।"],
      brx: ["🔊 खोनाय: {v} ✓", "🔊 खोनाय: {v}", "🔊 बे जंत्राव बर' खोनाय गैया — Google TTS आव बर' चालू खालाम।"],
      mni: ["🔊 খোঞ্জেল: {v} ✓", "🔊 খোঞ্জেল: {v}", "🔊 অসি যন্ত্রদা মণিপুরী খোঞ্জেল লৈতদে — Google TTS তা মণিপুরী হৌদোকউ।"]
    }[state.lang] || ["🔊 Voice: {v}", "🔊 Voice: {v}", "🔊 No voice found for this language on this device."];
    var v = pickVoice(pack().tts);
    if (!v) { els.voiceInfo.textContent = L[2]; return; }
    var indian = (v.lang || "").toLowerCase().replace("_", "-") === "en-in" ||
      /india|neerja|prabhat/i.test(v.name || "");
    els.voiceInfo.textContent = L[state.lang === "en" && !indian ? 1 : 0].split("{v}").join(v.name || v.lang || "");
  }

  /* ---------- Wire up ---------- */
  els.listenBtn.onclick = function () {
    if (!current) return;
    var item = current.items[current.idx];
    speak(item.q + ". " + (ui().tapAnswer || ""));
  };
  els.mascotBtn.onclick = function () {
    if (current && !els.lesson.hidden) {
      var item = current.items[current.idx];
      speak(item.q);
    } else {
      speak(pack().ui.subtitle);
    }
  };
  els.btnBack.onclick = function () { current = null; renderHome(); show("home"); };
  els.btnBack2.onclick = function () { renderHome(); show("home"); };
  els.btnProgress.onclick = function () { renderProgress(); show("progress"); };
  if (els.navHome) els.navHome.onclick = function () { current = null; renderHome(); show("home"); };
  if (els.navProgress) els.navProgress.onclick = function () { renderProgress(); show("progress"); };
  if (els.themeBtn) els.themeBtn.onclick = function () {
    state.theme = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    save(); applyTheme();
  };
  els.btnSaveName.onclick = function () {
    state.childName = els.childNameInput.value.trim().slice(0, 24);
    save();
  };
  els.btnReset.onclick = function () {
    if (window.confirm(pack().ui.reset + "?")) {
      state.mastery = {}; state.totals = { att: 0, ok: 0 }; save();
      renderProgress(); renderHome();
    }
  };

  renderChrome(); renderHome(); show("home");

  /* ---------- Offline: service worker (skip on file://) ---------- */
  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
    navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).catch(function () {});
  }
})();
