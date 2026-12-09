/* AI Tutor Bharat — NCERT Class 4-5 depth generators (hi/en/ta/bn).
   Procedural items (infinite practice) mapped to Maths Mela chapters:
   placevalue: C4 Thousands Around Us + C5 We the Travellers I/II (lakh)
   bigops:     C4 The Cleanest Village (4-digit add/sub, carry/borrow)
   tables:     C4 Equal Groups + C5 Dairy Farm/Coconut Farm (×, ÷)
   fracops:    C5 Fractions (equivalence, addition, fraction-of)
   perim:      C5 Grandmother's Quilt (perimeter & area)
   angles:     C5 Angles as Turns (360/180/90, right angle)
   scale:      C5 Far and Near (map scale)
   Templates live in each pack under .depth; logic shared in DEPTH_GENS. */
(function () {
function ri(a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; }
function fmt(n) { try { return n.toLocaleString("en-IN"); } catch (e) { return String(n); } }
function fill(t, m) {
  var s = t || "";
  Object.keys(m).forEach(function (k) { s = s.split("{" + k + "}").join(String(m[k])); });
  return s;
}
function makeOpts(correctVal, distractors, formatter) {
  var f = formatter || function (v) { return String(v); };
  var seen = {}, ds = [];
  distractors.forEach(function (d) {
    if (d === correctVal || d === null || d === undefined || d < 0) return;
    var key = String(d);
    if (seen[key]) return; seen[key] = 1; ds.push(d);
  });
  ds = ds.slice(0, 2);
  var bump = 3;
  while (ds.length < 2) {
    var cand = correctVal + bump; bump += 7;
    if (!seen[String(cand)]) { seen[String(cand)] = 1; ds.push(cand); }
  }
  var all = [correctVal].concat(ds);
  for (var i = all.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1)), t = all[i]; all[i] = all[j]; all[j] = t;
  }
  return { options: all.map(f), correct: all.indexOf(correctVal) };
}
function pick2(arr) {
  var a = arr.slice();
  for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
  return a.slice(0, 2);
}

window.DEPTH_GENS = {
  placevalue: function (p) {
    var D = p.depth;
    if (Math.random() < 0.45) {
      var set = {}, nums = [];
      while (nums.length < 3) { var v = Math.random() < 0.5 ? ri(1000, 9999) : ri(10000, 99999); if (!set[v]) { set[v] = 1; nums.push(v); } }
      var mx = Math.max.apply(null, nums);
      var o = makeOpts(mx, nums.filter(function (n) { return n !== mx; }), fmt);
      return { q: D.pvBig, visual: nums.map(fmt).join("   "), options: o.options, correct: o.correct,
        hint: D.pvBigHint, why: fill(D.pvBigWhy, { n: fmt(mx) }) };
    }
    var n = Math.random() < 0.5 ? ri(1000, 9999) : ri(10000, 99999);
    var s = String(n), pos = [];
    for (var i = 0; i < s.length; i++) if (s[i] !== "0") pos.push(i);
    var idx = pos[ri(0, pos.length - 1)];
    var exp = s.length - 1 - idx, placeVal = Math.pow(10, exp), digit = +s[idx];
    var keys = ["ones", "tens", "hundreds", "thousands", "tenThousands"];
    var placeWord = D.places[keys[exp]];
    var val = digit * placeVal;
    var o2 = makeOpts(val, pick2([digit, val * 10, placeVal > 1 ? val / 10 : digit * 100, digit * placeVal * 100]), fmt);
    return { q: fill(D.pvQ, { n: fmt(n), d: digit, place: placeWord }), visual: fmt(n),
      options: o2.options, correct: o2.correct,
      hint: fill(D.pvHint, { d: digit, place: placeWord, val: fmt(val) }),
      why: fill(D.pvWhy, { n: fmt(n), d: digit, place: placeWord, val: fmt(val) }) };
  },

  bigops: function (p) {
    var D = p.depth;
    if (Math.random() < 0.5) {
      var a = ri(1000, 9999), b = ri(234, 8765), ans = a + b;
      var o = makeOpts(ans, pick2([ans + 10, ans - 10, ans + 100, ans - 100]));
      return { q: fill(D.addQ, { a: fmt(a), b: fmt(b) }), visual: fmt(a) + " + " + fmt(b),
        options: o.options, correct: o.correct, hint: D.addHint,
        why: fill(D.addWhy, { a: fmt(a), b: fmt(b), ans: fmt(ans) }) };
    }
    var x = ri(2000, 9999), y = ri(111, x - 1), ans2 = x - y;
    var o2 = makeOpts(ans2, pick2([ans2 + 10, ans2 - 10, ans2 + 100, ans2 - 1]));
    return { q: fill(D.subQ, { a: fmt(x), b: fmt(y) }), visual: fmt(x) + " − " + fmt(y),
      options: o2.options, correct: o2.correct, hint: D.subHint,
      why: fill(D.subWhy, { a: fmt(x), b: fmt(y), ans: fmt(ans2) }) };
  },

  tables: function (p) {
    var D = p.depth;
    if (Math.random() < 0.5) {
      var a = ri(2, 12), b = ri(2, 12), ans = a * b;
      var o = makeOpts(ans, pick2([ans + a, ans - a, ans + 1, ans + b, ans - b]));
      return { q: fill(D.mulQ, { a: a, b: b }), visual: a + " × " + b,
        options: o.options, correct: o.correct, hint: fill(D.mulHint, { a: a, b: b }),
        why: fill(D.mulWhy, { a: a, b: b, ans: ans }) };
    }
    var d = ri(2, 9), q0 = ri(2, 12), n = d * q0;
    var o2 = makeOpts(q0, pick2([q0 + 1, q0 - 1, q0 + 2]));
    return { q: fill(D.divQ, { n: n, d: d }), visual: n + " ÷ " + d,
      options: o2.options, correct: o2.correct, hint: fill(D.divHint, { d: d, n: n }),
      why: fill(D.divWhy, { n: n, d: d, ans: q0 }) };
  },

  fracops: function (p) {
    var D = p.depth, r = Math.random();
    if (r < 0.4) {
      var pairs = [[1,2,4],[1,2,6],[1,2,8],[1,2,10],[1,4,8],[2,5,10],[1,3,6],[1,3,9],[3,4,8],[2,4,8]];
      var pr = pairs[ri(0, pairs.length - 1)], cn = pr[0] * (pr[2] / pr[1]);
      var o = makeOpts(cn, pick2([cn + 1, cn + 2, cn - 1].filter(function (v) { return v > 0; })));
      return { q: fill(D.feqQ, { a: pr[0], b: pr[1], d: pr[2] }), visual: pr[0] + "/" + pr[1] + " = ?/" + pr[2],
        options: o.options, correct: o.correct, hint: D.feqHint,
        why: fill(D.feqWhy, { a: pr[0], b: pr[1], ans: cn + "/" + pr[2] }) };
    }
    if (r < 0.7) {
      var den = ri(4, 9), x = ri(1, den - 1), y = ri(1, den - x), an = x + y;
      var o2 = makeOpts(an, pick2([an + 1, an - 1, an + 2].filter(function (v) { return v > 0; })),
        function (v) { return v + "/" + den; });
      return { q: fill(D.faddQ, { x: x, y: y, den: den }), visual: x + "/" + den + " + " + y + "/" + den,
        options: o2.options, correct: o2.correct, hint: fill(D.faddHint, { den: den }),
        why: fill(D.faddWhy, { x: x, y: y, den: den, ans: an + "/" + den }) };
    }
    var wholes = [[8,2],[12,4],[20,4],[20,5],[24,4],[60,5],[16,2],[100,4],[12,3],[30,5]];
    var w = wholes[ri(0, wholes.length - 1)], ans3 = w[0] / w[1];
    var o3 = makeOpts(ans3, pick2([ans3 + 1, ans3 - 1, ans3 * 2].filter(function (v) { return v > 0; })));
    return { q: fill(D.fofQ, { w: w[0], n: w[1] === 2 ? 1 : 1, d: w[1] }), visual: w[0] + " 🍎",
      options: o3.options, correct: o3.correct, hint: fill(D.fofHint, { d: w[1] }),
      why: fill(D.fofWhy, { w: w[0], d: w[1], ans: ans3 }) };
  },

  perim: function (p) {
    var D = p.depth, l = ri(3, 9), b = ri(2, 7);
    if (l === b) b += 1;
    if (Math.random() < 0.5) {
      var ans = 2 * (l + b);
      var o = makeOpts(ans, pick2([l + b, l * b, ans + 2, ans - 2]));
      return { q: fill(D.perQ, { l: l, b: b }), visual: "▭ " + l + " × " + b,
        options: o.options, correct: o.correct, hint: fill(D.perHint, { l: l, b: b }),
        why: fill(D.perWhy, { l: l, b: b, ans: ans }) };
    }
    var ans2 = l * b;
    var o2 = makeOpts(ans2, pick2([2 * (l + b), l + b, ans2 + l, ans2 - b]));
    return { q: fill(D.areaQ, { l: l, b: b }), visual: "▭ " + l + " × " + b,
      options: o2.options, correct: o2.correct, hint: D.areaHint,
      why: fill(D.areaWhy, { l: l, b: b, ans: ans2 }) };
  },

  angles: function (p) {
    var D = p.depth;
    if (Math.random() < 0.3) {
      return { q: D.rightQ, visual: "∟", options: ["90°", "180°", "45°"], correct: 0,
        hint: D.turnHint, why: D.rightWhy };
    }
    var types = [["quarter", 90], ["half", 180], ["full", 360]];
    var t = types[ri(0, 2)];
    var opts = ["90°", "180°", "360°"];
    return { q: fill(D.turnQ, { turn: D.turns[t[0]] }), visual: "🔄",
      options: opts, correct: t[1] === 90 ? 0 : (t[1] === 180 ? 1 : 2),
      hint: D.turnHint, why: fill(D.turnWhy, { turn: D.turns[t[0]], deg: t[1] }) };
  },

  scale: function (p) {
    var D = p.depth, S = Math.random() < 0.5 ? 1 : 10, m = ri(2, 9);
    if (Math.random() < 0.6) {
      var ans = m * S;
      var o = makeOpts(ans, pick2([m, ans * 10, ans + 10, ans - S].filter(function (v) { return v > 0; })));
      return { q: fill(D.scaleQ, { map: m, km: S }), visual: "🗺️ " + m + " cm",
        options: o.options, correct: o.correct, hint: fill(D.scaleHint, { km: S }),
        why: fill(D.scaleWhy, { map: m, km: S, ans: ans }) };
    }
    var real = m * S;
    var o2 = makeOpts(m, pick2([real, m * 10, m + 1]));
    return { q: fill(D.scaleQ2, { real: real, km: S }), visual: "🗺️ " + real + " km",
      options: o2.options, correct: o2.correct, hint: fill(D.scaleHint, { km: S }),
      why: fill(D.scaleWhy2, { real: real, km: S, ans: m }) };
  }
};

var M = {

hi: {
  depth: {
    places: { ones: "इकाई", tens: "दहाई", hundreds: "सैकड़ा", thousands: "हज़ार", tenThousands: "दस हज़ार" },
    pvQ: "{n} में अंक {d} का स्थान-मान क्या है?",
    pvHint: "अंक {d} {place} के स्थान पर है — {d} को {place} से गुणा करो।",
    pvWhy: "{n} में {d} {place} के स्थान पर है, इसलिए मान = {val}।",
    pvBig: "इनमें सबसे बड़ी संख्या कौन सी है?",
    pvBigHint: "बाएँ से देखो — दस-हज़ार/हज़ार वाला अंक सबसे बड़ा?",
    pvBigWhy: "{n} सबसे बड़ी संख्या है।",
    addQ: "{a} + {b} = ?", subQ: "{a} − {b} = ?",
    addHint: "इकाई से शुरू करो, फिर दहाई, सैकड़ा, हज़ार — हासिल याद रखो।",
    subHint: "इकाई से शुरू करो; ज़रूरत पड़े तो दहाई से उधार लो।",
    addWhy: "{a} + {b} = {ans}", subWhy: "{a} − {b} = {ans}",
    mulQ: "{a} थालियों में हर थाली में {b} आम — कुल आम कितने?",
    divQ: "{n} आमों को {d} बराबर हिस्सों में बाँटो — हर हिस्से में कितने?",
    mulHint: "{b} को {a} बार गिनो — पहाड़ा याद करो।",
    divHint: "{d} हिस्सों में बराबर बाँटो, फिर गुणा से जाँचो।",
    mulWhy: "{a} × {b} = {ans}", divWhy: "{n} ÷ {d} = {ans}",
    feqQ: "{a}/{b} = ?/{d} — ऊपर कौन सा अंक आएगा?",
    feqHint: "नीचे (हर) जितना गुणा हुआ, ऊपर (अंश) भी उतना ही गुणा होगा।",
    feqWhy: "{a}/{b} = {ans} — दोनों एक ही हिस्सा दिखाते हैं।",
    faddQ: "{x}/{den} + {y}/{den} = ?",
    faddHint: "हर (नीचे) वही रहेगा; अंश (ऊपर) जुड़ेंगे।",
    faddWhy: "{x}/{den} + {y}/{den} = {ans}",
    fofQ: "{w} सेबों का 1/{d} हिस्सा कितना होता है?",
    fofHint: "पहले {d} बराबर हिस्से करो, फिर एक हिस्सा गिनो।",
    fofWhy: "{w} का 1/{d} = {ans} सेब",
    perQ: "आयत की भुजाएँ {l} सेमी और {b} सेमी हैं। परिमाप (चारों ओर) कितना होगा?",
    areaQ: "आयत {l} सेमी × {b} सेमी का क्षेत्रफल कितना वर्ग सेमी होगा?",
    perHint: "परिमाप = {l} + {b} + {l} + {b} — चारों भुजाएँ जोड़ो।",
    areaHint: "क्षेत्रफल = लंबाई × चौड़ाई।",
    perWhy: "परिमाप = 2×({l}+{b}) = {ans} सेमी",
    areaWhy: "क्षेत्रफल = {l}×{b} = {ans} वर्ग सेमी",
    turns: { quarter: "चौथाई घुमाव", half: "आधा घुमाव", full: "पूरा घुमाव" },
    turnQ: "{turn} कितने अंश (डिग्री) का होता है?",
    rightQ: "यह समकोण (∟) कितने अंश का होता है?",
    turnHint: "पूरा घुमाव 360° होता है — उसका हिस्सा सोचो।",
    turnWhy: "{turn} = {deg}°", rightWhy: "समकोण = 90° होता है।",
    scaleQ: "नक्शे पर दूरी {map} सेमी है। 1 सेमी = {km} किमी हो तो असली दूरी कितनी किमी?",
    scaleQ2: "असली दूरी {real} किमी है। 1 सेमी = {km} किमी हो तो नक्शे पर कितने सेमी बनेगी?",
    scaleHint: "पैमाने से गुणा (या भाग) करो — 1 सेमी = {km} किमी याद रखो।",
    scaleWhy: "{map} सेमी × {km} किमी = {ans} किमी",
    scaleWhy2: "{real} ÷ {km} = {ans} सेमी"
  },
  skills: [
    { id: "num-place4", domain: "numeracy", icon: "🏙️", age: "9–11", cls: "Class 4–5", title: "बड़ी संख्याएँ: हज़ार-लाख", genKey: "placevalue" },
    { id: "num-bigops", domain: "numeracy", icon: "🧮", age: "9–11", cls: "Class 4–5", title: "बड़ी जोड़-घटाएँ", genKey: "bigops" },
    { id: "num-tables", domain: "numeracy", icon: "✖️", age: "8–11", cls: "Class 3–5", title: "पहाड़े और भाग", genKey: "tables" },
    { id: "num-fracops", domain: "numeracy", icon: "½", age: "9–11", cls: "Class 5", title: "भिन्नों का खेल", genKey: "fracops" },
    { id: "num-perim", domain: "numeracy", icon: "▭", age: "9–11", cls: "Class 5", title: "परिमाप-क्षेत्रफल", genKey: "perim" },
    { id: "num-angles", domain: "numeracy", icon: "📐", age: "9–11", cls: "Class 5", title: "कोण और घुमाव", genKey: "angles" },
    { id: "num-scale", domain: "numeracy", icon: "🗺️", age: "9–11", cls: "Class 5", title: "नक्शा और पैमाना", genKey: "scale" }
  ]
},

en: {
  depth: {
    places: { ones: "ones", tens: "tens", hundreds: "hundreds", thousands: "thousands", tenThousands: "ten thousands" },
    pvQ: "In {n}, what is the place value of digit {d}?",
    pvHint: "Digit {d} is in the {place} place — multiply {d} by {place}.",
    pvWhy: "In {n}, {d} is in the {place} place, so its value = {val}.",
    pvBig: "Which is the biggest number here?",
    pvBigHint: "Look from the left — the ten-thousands/thousands digit decides first.",
    pvBigWhy: "{n} is the biggest number.",
    addQ: "{a} + {b} = ?", subQ: "{a} − {b} = ?",
    addHint: "Start with ones, then tens, hundreds, thousands — carry carefully.",
    subHint: "Start with ones; borrow from tens when needed.",
    addWhy: "{a} + {b} = {ans}", subWhy: "{a} − {b} = {ans}",
    mulQ: "{a} plates with {b} mangoes on each plate — how many mangoes in all?",
    divQ: "Share {n} mangoes equally into {d} parts — how many in each part?",
    mulHint: "Count {b} repeated {a} times — use your table!",
    divHint: "Share equally into {d} parts, then check by multiplying.",
    mulWhy: "{a} × {b} = {ans}", divWhy: "{n} ÷ {d} = {ans}",
    feqQ: "{a}/{b} = ?/{d} — which number comes on top?",
    feqHint: "Whatever you multiply the bottom (denominator) by, multiply the top (numerator) by the same!",
    feqWhy: "{a}/{b} = {ans} — both show the same part.",
    faddQ: "{x}/{den} + {y}/{den} = ?",
    faddHint: "The bottom number (denominator) stays the same; add the top numbers (numerators).",
    faddWhy: "{x}/{den} + {y}/{den} = {ans}",
    fofQ: "What is 1/{d} of {w} apples?",
    fofHint: "First make {d} equal parts, then count one part.",
    fofWhy: "1/{d} of {w} = {ans} apples",
    perQ: "A rectangle has sides {l} cm and {b} cm. What is its perimeter (all the way round)?",
    areaQ: "What is the area of a {l} cm × {b} cm rectangle, in square cm?",
    perHint: "Perimeter = {l} + {b} + {l} + {b} — add all four sides.",
    areaHint: "Area = length × breadth.",
    perWhy: "Perimeter = 2×({l}+{b}) = {ans} cm",
    areaWhy: "Area = {l}×{b} = {ans} square cm",
    turns: { quarter: "A quarter turn", half: "A half turn", full: "A full turn" },
    turnQ: "How many degrees is {turn}?",
    rightQ: "How many degrees is this right angle (∟)?",
    turnHint: "A full turn is 360° — think of its part.",
    turnWhy: "{turn} = {deg}°", rightWhy: "A right angle is 90°.",
    scaleQ: "On the map the distance is {map} cm. If 1 cm = {km} km, what is the real distance in km?",
    scaleQ2: "The real distance is {real} km. If 1 cm = {km} km, how many cm will it be on the map?",
    scaleHint: "Multiply (or divide) by the scale — remember 1 cm = {km} km.",
    scaleWhy: "{map} cm × {km} km = {ans} km",
    scaleWhy2: "{real} ÷ {km} = {ans} cm"
  },
  skills: [
    { id: "num-place4", domain: "numeracy", icon: "🏙️", age: "9–11", cls: "Class 4–5", title: "Big Numbers: Thousands to Lakhs", genKey: "placevalue" },
    { id: "num-bigops", domain: "numeracy", icon: "🧮", age: "9–11", cls: "Class 4–5", title: "Big Addition & Subtraction", genKey: "bigops" },
    { id: "num-tables", domain: "numeracy", icon: "✖️", age: "8–11", cls: "Class 3–5", title: "Tables and Division", genKey: "tables" },
    { id: "num-fracops", domain: "numeracy", icon: "½", age: "9–11", cls: "Class 5", title: "Fraction Play", genKey: "fracops" },
    { id: "num-perim", domain: "numeracy", icon: "▭", age: "9–11", cls: "Class 5", title: "Perimeter and Area", genKey: "perim" },
    { id: "num-angles", domain: "numeracy", icon: "📐", age: "9–11", cls: "Class 5", title: "Angles and Turns", genKey: "angles" },
    { id: "num-scale", domain: "numeracy", icon: "🗺️", age: "9–11", cls: "Class 5", title: "Maps and Scale", genKey: "scale" }
  ]
},

ta: {
  depth: {
    places: { ones: "ஒன்றுகள்", tens: "பத்துகள்", hundreds: "நூறுகள்", thousands: "ஆயிரங்கள்", tenThousands: "பத்தாயிரங்கள்" },
    pvQ: "{n}-இல் {d} என்ற இலக்கத்தின் இட மதிப்பு என்ன?",
    pvHint: "{d} என்பது {place} இடத்தில் உள்ளது — {d}-ஐ {place}-ஆல் பெருக்கு.",
    pvWhy: "{n}-இல் {d} {place} இடத்தில் உள்ளதால், மதிப்பு = {val}.",
    pvBig: "இவற்றில் மிகப் பெரிய எண் எது?",
    pvBigHint: "இடதிலிருந்து பார் — பத்தாயிரம்/ஆயிர இலக்கம் முதலில் முடிவு செய்யும்.",
    pvBigWhy: "{n} தான் மிகப் பெரிய எண்.",
    addQ: "{a} + {b} = ?", subQ: "{a} − {b} = ?",
    addHint: "ஒன்றுகளிலிருந்து தொடங்கி, பத்து, நூறு, ஆயிரம் வரை செல் — மீதியை நினைவில் கொள்.",
    subHint: "ஒன்றுகளிலிருந்து தொடங்கு; தேவையானால் பத்துகளிலிருந்து கடன் வாங்கு.",
    addWhy: "{a} + {b} = {ans}", subWhy: "{a} − {b} = {ans}",
    mulQ: "{a} தட்டுகளில் ஒவ்வொரு தட்டிலும் {b} மாம்பழங்கள் — மொத்தம் எத்தனை?",
    divQ: "{n} மாம்பழங்களை {d} சம பகுதிகளாகப் பகிர் — ஒவ்வொரு பகுதியிலும் எத்தனை?",
    mulHint: "{b}-ஐ {a} முறை எண்ணு — உன் வாய்ப்பாட்டைப் பயன்படுத்து!",
    divHint: "{d} பகுதிகளாகச் சமமாகப் பகிர்ந்து, பெருக்கலால் சரிபார்.",
    mulWhy: "{a} × {b} = {ans}", divWhy: "{n} ÷ {d} = {ans}",
    feqQ: "{a}/{b} = ?/{d} — மேலே எந்த எண் வரும்?",
    feqHint: "கீழே (பகுதி) எதனால் பெருக்கினாயோ, மேலேயும் (தொகுதி) அதே எண்ணால் பெருக்கு!",
    feqWhy: "{a}/{b} = {ans} — இரண்டும் ஒரே பகுதியைக் காட்டும்.",
    faddQ: "{x}/{den} + {y}/{den} = ?",
    faddHint: "கீழ் எண் (பகுதி) அப்படியே இருக்கும்; மேல் எண்களைக் (தொகுதி) கூட்டு.",
    faddWhy: "{x}/{den} + {y}/{den} = {ans}",
    fofQ: "{w} ஆப்பிள்களில் 1/{d} பங்கு எத்தனை?",
    fofHint: "முதலில் {d} சம பகுதிகளாகச் செய்து, ஒரு பகுதியை எண்ணு.",
    fofWhy: "{w}-இன் 1/{d} = {ans} ஆப்பிள்கள்",
    perQ: "செவ்வகத்தின் பக்கங்கள் {l} செ.மீ மற்றும் {b} செ.மீ. சுற்றளவு (சுற்றிலும்) எவ்வளவு?",
    areaQ: "{l} செ.மீ × {b} செ.மீ செவ்வகத்தின் பரப்பளவு எத்தனை சதுர செ.மீ?",
    perHint: "சுற்றளவு = {l} + {b} + {l} + {b} — நான்கு பக்கங்களையும் கூட்டு.",
    areaHint: "பரப்பளவு = நீளம் × அகலம்.",
    perWhy: "சுற்றளவு = 2×({l}+{b}) = {ans} செ.மீ",
    areaWhy: "பரப்பளவு = {l}×{b} = {ans} சதுர செ.மீ",
    turns: { quarter: "கால் திருப்பம்", half: "அரைத் திருப்பம்", full: "முழுத் திருப்பம்" },
    turnQ: "{turn} எத்தனை டிகிரி?",
    rightQ: "இந்தச் செங்கோணம் (∟) எத்தனை டிகிரி?",
    turnHint: "முழுத் திருப்பம் 360° — அதன் பகுதியைச் சிந்தி.",
    turnWhy: "{turn} = {deg}°", rightWhy: "செங்கோணம் 90° ஆகும்.",
    scaleQ: "வரைபடத்தில் தூரம் {map} செ.மீ. 1 செ.மீ = {km} கி.மீ என்றால் உண்மைத் தூரம் எத்தனை கி.மீ?",
    scaleQ2: "உண்மைத் தூரம் {real} கி.மீ. 1 செ.மீ = {km} கி.மீ என்றால் வரைபடத்தில் எத்தனை செ.மீ வரும்?",
    scaleHint: "அளவைக் கொண்டு பெருக்கு (அல்லது வகு) — 1 செ.மீ = {km} கி.மீ நினைவில் கொள்.",
    scaleWhy: "{map} செ.மீ × {km} கி.மீ = {ans} கி.மீ",
    scaleWhy2: "{real} ÷ {km} = {ans} செ.மீ"
  },
  skills: [
    { id: "num-place4", domain: "numeracy", icon: "🏙️", age: "9–11", cls: "Class 4–5", title: "பெரிய எண்கள்: ஆயிரம் முதல் லட்சம் வரை", genKey: "placevalue" },
    { id: "num-bigops", domain: "numeracy", icon: "🧮", age: "9–11", cls: "Class 4–5", title: "பெரிய கூட்டல்-கழித்தல்", genKey: "bigops" },
    { id: "num-tables", domain: "numeracy", icon: "✖️", age: "8–11", cls: "Class 3–5", title: "வாய்ப்பாடுகளும் வகுத்தலும்", genKey: "tables" },
    { id: "num-fracops", domain: "numeracy", icon: "½", age: "9–11", cls: "Class 5", title: "பின்னங்களுடன் விளையாடு", genKey: "fracops" },
    { id: "num-perim", domain: "numeracy", icon: "▭", age: "9–11", cls: "Class 5", title: "சுற்றளவும் பரப்பளவும்", genKey: "perim" },
    { id: "num-angles", domain: "numeracy", icon: "📐", age: "9–11", cls: "Class 5", title: "கோணங்களும் திருப்பங்களும்", genKey: "angles" },
    { id: "num-scale", domain: "numeracy", icon: "🗺️", age: "9–11", cls: "Class 5", title: "வரைபடமும் அளவையும்", genKey: "scale" }
  ]
},

bn: {
  depth: {
    places: { ones: "একক", tens: "দশক", hundreds: "শতক", thousands: "হাজার", tenThousands: "দশ হাজার" },
    pvQ: "{n}-এ {d} অঙ্কটির স্থানমান কত?",
    pvHint: "{d} অঙ্কটি {place}-এর ঘরে — {d}-কে {place} দিয়ে গুণ করো।",
    pvWhy: "{n}-এ {d} {place}-এর ঘরে, তাই মান = {val}।",
    pvBig: "এদের মধ্যে সবচেয়ে বড় সংখ্যা কোনটি?",
    pvBigHint: "বাঁদিক থেকে দেখো — দশ হাজার/হাজারের অঙ্কই প্রথমে সিদ্ধান্ত নেবে।",
    pvBigWhy: "{n} সবচেয়ে বড় সংখ্যা।",
    addQ: "{a} + {b} = ?", subQ: "{a} − {b} = ?",
    addHint: "একক থেকে শুরু করে দশক, শতক, হাজার — হাতে রাখাটা মনে রাখো।",
    subHint: "একক থেকে শুরু করো; দরকার হলে দশক থেকে ধার নাও।",
    addWhy: "{a} + {b} = {ans}", subWhy: "{a} − {b} = {ans}",
    mulQ: "{a}টি প্লেটে প্রতিটিতে {b}টি আম — মোট আম কয়টি?",
    divQ: "{n}টি আমকে {d}টি সমান ভাগে ভাগ করো — প্রতিটি ভাগে কয়টি?",
    mulHint: "{b}-কে {a} বার গুনো — তোমার নামতা ব্যবহার করো!",
    divHint: "{d}টি ভাগে সমান করে ভাগ করো, তারপর গুণ দিয়ে মিলিয়ে নাও।",
    mulWhy: "{a} × {b} = {ans}", divWhy: "{n} ÷ {d} = {ans}",
    feqQ: "{a}/{b} = ?/{d} — উপরে কোন সংখ্যাটি আসবে?",
    feqHint: "নিচের সংখ্যা (হর) যেটা দিয়ে গুণ করলে, উপরের সংখ্যা (লব) সেটা দিয়েই গুণ করো!",
    feqWhy: "{a}/{b} = {ans} — দুটোই একই অংশ দেখায়।",
    faddQ: "{x}/{den} + {y}/{den} = ?",
    faddHint: "নিচের সংখ্যা (হর) একই থাকবে; উপরের সংখ্যাগুলো (লব) যোগ করো।",
    faddWhy: "{x}/{den} + {y}/{den} = {ans}",
    fofQ: "{w}টি আপেলের 1/{d} অংশ কত?",
    fofHint: "আগে {d}টি সমান ভাগ করো, তারপর একটি ভাগ গুনো।",
    fofWhy: "{w}-এর 1/{d} = {ans}টি আপেল",
    perQ: "আয়তক্ষেত্রের বাহু {l} সেমি ও {b} সেমি। পরিসীমা (চারদিকে) কত?",
    areaQ: "{l} সেমি × {b} সেমি আয়তক্ষেত্রের ক্ষেত্রফল কত বর্গ সেমি?",
    perHint: "পরিসীমা = {l} + {b} + {l} + {b} — চারটি বাহু যোগ করো।",
    areaHint: "ক্ষেত্রফল = দৈর্ঘ্য × প্রস্থ।",
    perWhy: "পরিসীমা = 2×({l}+{b}) = {ans} সেমি",
    areaWhy: "ক্ষেত্রফল = {l}×{b} = {ans} বর্গ সেমি",
    turns: { quarter: "এক-চতুর্থাংশ ঘূর্ণন", half: "অর্ধেক ঘূর্ণন", full: "পূর্ণ ঘূর্ণন" },
    turnQ: "{turn} কত ডিগ্রি?",
    rightQ: "এই সমকোণটি (∟) কত ডিগ্রি?",
    turnHint: "পূর্ণ ঘূর্ণন 360° — তার অংশ ভাবো।",
    turnWhy: "{turn} = {deg}°", rightWhy: "সমকোণ = 90°।",
    scaleQ: "মানচিত্রে দূরত্ব {map} সেমি। 1 সেমি = {km} কিমি হলে আসল দূরত্ব কত কিমি?",
    scaleQ2: "আসল দূরত্ব {real} কিমি। 1 সেমি = {km} কিমি হলে মানচিত্রে কত সেমি হবে?",
    scaleHint: "স্কেল দিয়ে গুণ (বা ভাগ) করো — 1 সেমি = {km} কিমি মনে রাখো।",
    scaleWhy: "{map} সেমি × {km} কিমি = {ans} কিমি",
    scaleWhy2: "{real} ÷ {km} = {ans} সেমি"
  },
  skills: [
    { id: "num-place4", domain: "numeracy", icon: "🏙️", age: "9–11", cls: "Class 4–5", title: "বড় সংখ্যা: হাজার থেকে লক্ষ", genKey: "placevalue" },
    { id: "num-bigops", domain: "numeracy", icon: "🧮", age: "9–11", cls: "Class 4–5", title: "বড় যোগ-বিয়োগ", genKey: "bigops" },
    { id: "num-tables", domain: "numeracy", icon: "✖️", age: "8–11", cls: "Class 3–5", title: "নামতা ও ভাগ", genKey: "tables" },
    { id: "num-fracops", domain: "numeracy", icon: "½", age: "9–11", cls: "Class 5", title: "ভগ্নাংশের খেলা", genKey: "fracops" },
    { id: "num-perim", domain: "numeracy", icon: "▭", age: "9–11", cls: "Class 5", title: "পরিসীমা ও ক্ষেত্রফল", genKey: "perim" },
    { id: "num-angles", domain: "numeracy", icon: "📐", age: "9–11", cls: "Class 5", title: "কোণ ও ঘূর্ণন", genKey: "angles" },
    { id: "num-scale", domain: "numeracy", icon: "🗺️", age: "9–11", cls: "Class 5", title: "মানচিত্র ও স্কেল", genKey: "scale" }
  ]
}

};
Object.keys(M).forEach(function (l) {
  if (!window.PACKS[l]) return;
  window.PACKS[l].depth = M[l].depth;
  window.PACKS[l].skills.push.apply(window.PACKS[l].skills, M[l].skills);
});
})();
