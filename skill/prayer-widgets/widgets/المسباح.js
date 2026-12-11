// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: deep-green; icon-glyph: circle-notch;
// ─────────────────────────────────────────────
// «المسباح» — ودجت آيفون بـScriptable · الحجم: صغير
// التركيب: افتح Scriptable ← + ← الصق هالملف كله ← سمّه «المسباح» ← شغّله مرة (▶︎)
// بعدين: الشاشة الرئيسية ← ضغطة طويلة ← تحرير ← إضافة أداة ← Scriptable ← الحجم صغير
// ← ضغطة طويلة على الأداة ← تحرير الأداة ← Script: «المسباح»
// مدينتك: بنفس الشاشة بخانة Parameter اكتب اسم مدينتك (مثلاً: الرياض) — فاضية = الكويت
// ─────────────────────────────────────────────

// ===== الإعدادات (عدّلها براحتك) =====
const CFG = {
  city: 'الكويت', lat: 29.3759, lon: 47.9774, // المدينة لو خانة Parameter فاضية
  method: 9,        // 9 الكويت · 4 أم القرى · 8 الخليج · 10 قطر · 16 دبي (مع Parameter تنختار حسب البلد)
  digits: 'hindi',  // 'hindi' = ١٢٣  ·  'latin' = 123
  h12: true,        // نظام ١٢ ساعة
  seed: 7,          // غيّر الرقم = شكل كومة جديد
};

const WIDGET = { id: 'misbaha', title: 'المسباح', family: 'small', needsTimes: true, refreshMin: 5, glyph: 'circle-notch', color: 'deep-green' };

// مسباح ٣٣ حبة: كل ما قرّبت الصلاة الجاية تضوي حبة زيادة. بعد ١١ و٢٢ فاصل مثل المسباح الحقيقي
function DRAW(ctx, W, H, D) {
  var nx = H_next(D);
  var bg = ctx.createRadialGradient(W / 2, H * 0.42, 0, W / 2, H * 0.42, W * 0.8);
  bg.addColorStop(0, '#17614A'); bg.addColorStop(1, '#06241B');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  var cx = W / 2, cy = H * 0.44, R = W * 0.335, gap = 17 * Math.PI / 180;
  var a0 = Math.PI / 2 + gap, a1 = Math.PI / 2 + 2 * Math.PI - gap, slots = 35;
  var lit = Math.floor(nx.progress * 33);

  // الخيط
  ctx.strokeStyle = 'rgba(240,220,180,0.25)'; ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.arc(cx, cy, R, a0 - 0.05, a1 + 0.05); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + R * Math.cos(a0), cy + R * Math.sin(a0)); ctx.lineTo(cx, cy + R + 6);
  ctx.lineTo(cx + R * Math.cos(a1), cy + R * Math.sin(a1)); ctx.stroke();

  function bead(x, y, r, on, cur) {
    var gr = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    if (on) { gr.addColorStop(0, '#FFF0C2'); gr.addColorStop(0.35, '#F2B04A'); gr.addColorStop(1, '#8E4E0E'); }
    else { gr.addColorStop(0, '#6A5136'); gr.addColorStop(0.4, '#3A2A19'); gr.addColorStop(1, '#1A1209'); }
    if (cur) { ctx.shadowColor = '#FFC45A'; ctx.shadowBlur = 10; }
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
  }
  var rb = (R * (a1 - a0) / slots) * 0.47, n = 0;
  for (var s = 0; s < slots; s++) {
    var a = a0 + (a1 - a0) * (s + 0.5) / slots, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
    if (s === 11 || s === 23) { // فاصل
      ctx.save(); ctx.translate(x, y); ctx.rotate(a);
      var sg = ctx.createLinearGradient(-rb, 0, rb, 0); sg.addColorStop(0, '#9A9A9A'); sg.addColorStop(0.5, '#F2F2F2'); sg.addColorStop(1, '#7A7A7A');
      ctx.fillStyle = sg; H_rrect(ctx, -rb * 0.55, -rb * 1.15, rb * 1.1, rb * 2.3, rb * 0.5); ctx.fill(); ctx.restore();
      continue;
    }
    bead(x, y, rb, n < lit, n === lit);
    n++;
  }
  // الشاهد والشرّابة
  var iy = cy + R + 9;
  var ig = ctx.createLinearGradient(cx - 4, 0, cx + 4, 0); ig.addColorStop(0, '#8E4E0E'); ig.addColorStop(0.5, '#F7C56A'); ig.addColorStop(1, '#7A3F08');
  ctx.fillStyle = ig; H_rrect(ctx, cx - 3.6, iy - 6, 7.2, 14, 3.6); ctx.fill();
  bead(cx, iy + 12, 3, true, false);
  ctx.strokeStyle = '#E9B25A'; ctx.lineWidth = 0.7;
  for (var k = -4; k <= 4; k++) { ctx.beginPath(); ctx.moveTo(cx + k * 0.5, iy + 15); ctx.quadraticCurveTo(cx + k * 1.2, iy + 22, cx + k * 2.1, H - 4); ctx.stroke(); }

  // الوسط
  ctx.textAlign = 'center'; ctx.direction = 'rtl'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFF4DE'; ctx.font = H_f(19, 900); ctx.fillText(nx.name, cx, cy - 11);
  ctx.fillStyle = '#F2B54A'; ctx.font = H_f(14, 800); ctx.fillText(H_hm(nx.at, D) + ' ' + H_ampm(nx.at), cx, cy + 10);
  ctx.fillStyle = 'rgba(255,244,222,0.65)'; ctx.font = H_f(8, 600); ctx.fillText('باقي ' + H_left(nx.left, D), cx, cy + 27);
}

// ===== دوال مشتركة صافية — تشتغل بسكربتبل وبمتصفح الودجت (WebView) وبالمعاينة =====
var H_NAMES = { fajr: 'الفجر', sunrise: 'الشروق', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' };
var H_SHORT = { fajr: 'فجر', dhuhr: 'ظهر', asr: 'عصر', maghrib: 'مغرب', isha: 'عشاء' };
var H_ORDER = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
var H_FONT = 'system-ui, -apple-system, "SF Arabic", "Geeza Pro", sans-serif';

function H_f(px, w) { return (w || 800) + ' ' + px + 'px ' + H_FONT; }

function H_dig(s, D) {
  s = String(s);
  if (D.digits !== 'hindi') return s;
  return s.replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
}

// دقائق من منتصف الليل ← «٤:٥٦»
function H_hm(min, D) {
  min = ((Math.round(min) % 1440) + 1440) % 1440;
  var h = Math.floor(min / 60), m = min % 60;
  if (D.h12) { h = h % 12; if (h === 0) h = 12; }
  return H_dig(h + ':' + (m < 10 ? '0' : '') + m, D);
}
function H_ampm(min) { min = ((Math.round(min) % 1440) + 1440) % 1440; return min < 720 ? 'ص' : 'م'; }

// المتبقي: «١:١٢» أو «٤٥ د»
function H_left(mins, D) {
  mins = Math.max(0, Math.ceil(mins));
  var h = Math.floor(mins / 60), m = mins % 60;
  if (h > 0) return H_dig(h + ':' + (m < 10 ? '0' : '') + m, D);
  return H_dig(m, D) + ' د';
}

// الصلاة الجاية والسابقة ونسبة اللي راح بينهم
function H_next(D) {
  var T = D.times, t = D.now, i, k;
  for (i = 0; i < H_ORDER.length; i++) { k = H_ORDER[i]; if (T[k] > t) break; }
  var next, at, prevAt, prevKey;
  if (i === H_ORDER.length) { next = 'fajr'; at = T.fajr + 1440; prevKey = 'isha'; prevAt = T.isha; }
  else {
    next = H_ORDER[i]; at = T[next];
    if (i === 0) { prevKey = 'isha'; prevAt = T.isha - 1440; }
    else { prevKey = H_ORDER[i - 1]; prevAt = T[prevKey]; }
  }
  return { key: next, name: H_NAMES[next], at: at, left: at - t, prevKey: prevKey, prevAt: prevAt,
    progress: Math.max(0, Math.min(1, (t - prevAt) / (at - prevAt))) };
}

function H_hijri(D) {
  if (!D.hijri) return '';
  return H_dig(D.hijri.day, D) + ' ' + D.hijri.month + ' ' + H_dig(D.hijri.year, D);
}

function H_rand(seed) {
  var a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0; var t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// موقع الشمس (معادلات NOAA): الارتفاع والسمت بالدرجات + الميل
function H_sun(D, mins) {
  var rad = Math.PI / 180;
  var g = 2 * Math.PI / 365 * (D.doy - 1 + (mins / 60 - 12) / 24);
  var eqt = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  var decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  var tst = mins + eqt + 4 * D.lon - 60 * D.tz;
  var ha = (tst / 4 - 180) * rad, lat = D.lat * rad;
  var cosz = Math.sin(lat) * Math.sin(decl) + Math.cos(lat) * Math.cos(decl) * Math.cos(ha);
  cosz = Math.max(-1, Math.min(1, cosz));
  var zen = Math.acos(cosz);
  var c = (Math.sin(lat) * Math.cos(zen) - Math.sin(decl)) / (Math.cos(lat) * Math.sin(zen));
  var a = Math.acos(Math.max(-1, Math.min(1, c))) / rad;
  var az = ha > 0 ? (a + 180) % 360 : (540 - a) % 360;
  return { alt: 90 - zen / rad, az: az, decl: decl };
}

function H_hex(h) { h = h.replace('#', ''); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }
function H_mix(a, b, f) {
  var A = H_hex(a), B = H_hex(b), o = '#';
  for (var i = 0; i < 3; i++) { var v = Math.round(A[i] + (B[i] - A[i]) * f); o += (v < 16 ? '0' : '') + v.toString(16); }
  return o;
}
function H_rgba(hex, al) { var c = H_hex(hex); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + al + ')'; }

// لون السما حسب الوقت (فوق، تحت)
function H_sky(D, t) {
  var T = D.times;
  var N = ['#060A1C', '#121A3A'];
  var K = [
    [0, N], [T.fajr - 12, N],
    [T.fajr, ['#1A1F4E', '#4E3570']],
    [T.sunrise - 12, ['#34488C', '#E3876A']],
    [T.sunrise + 35, ['#5AA2DB', '#F4D6A6']],
    [T.dhuhr, ['#2D8DE2', '#BFE4F8']],
    [T.asr, ['#4B97D2', '#F1D49B']],
    [T.maghrib - 22, ['#D9714A', '#F6C27A']],
    [T.maghrib, ['#5A2E6B', '#E0624A']],
    [T.maghrib + 25, ['#1E1F4F', '#583366']],
    [T.isha, ['#0B1130', '#1D2450']],
    [1440, N]
  ];
  t = ((t % 1440) + 1440) % 1440;
  for (var i = 0; i < K.length - 1; i++) {
    if (t >= K[i][0] && t <= K[i + 1][0]) {
      var f = (t - K[i][0]) / Math.max(1, K[i + 1][0] - K[i][0]);
      return [H_mix(K[i][1][0], K[i + 1][1][0], f), H_mix(K[i][1][1], K[i + 1][1][1], f)];
    }
  }
  return N;
}
// كم الظلام (٠ نهار، ١ ليل)
function H_dark(D, t) {
  var T = D.times;
  if (t < T.fajr || t > T.isha) return 1;
  if (t < T.sunrise) return 1 - (t - T.fajr) / (T.sunrise - T.fajr);
  if (t > T.maghrib) return (t - T.maghrib) / (T.isha - T.maghrib);
  return 0;
}

function H_stars(ctx, W, H, D, alpha, maxY) {
  if (alpha <= 0.02) return;
  var r = H_rand(99);
  for (var i = 0; i < 46; i++) {
    var x = r() * W, y = r() * maxY, s = 0.4 + r() * 0.9;
    ctx.fillStyle = 'rgba(255,255,255,' + (alpha * (0.35 + r() * 0.65)) + ')';
    ctx.beginPath(); ctx.arc(x, y, s, 0, Math.PI * 2); ctx.fill();
  }
}

function H_rrect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

// ===== الكومة: كل قطعة تطيح من فوق لين تلمس اللي تحتها (بكسلات حقيقية) =====
function H_token(text, px, color, angle, glow) {
  var c = document.createElement('canvas'), x = c.getContext('2d');
  x.font = H_f(px);
  var w = x.measureText(text).width;
  var box = Math.ceil(Math.sqrt(w * w + px * px * 1.3)) + Math.ceil(glow ? px * 0.5 : 6);
  c.width = box; c.height = box;
  x.font = H_f(px); x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
  if (glow) { x.shadowColor = color; x.shadowBlur = px * 0.22; }
  x.translate(box / 2, box / 2); x.rotate(angle); x.fillText(text, 0, 0);
  if (!glow) { x.strokeStyle = color; x.lineWidth = px * 0.045; x.lineJoin = 'round'; x.strokeText(text, 0, 0); }
  var d = x.getImageData(0, 0, box, box).data, top = [], bot = [], cmin = box, cmax = -1;
  for (var col = 0; col < box; col++) {
    top[col] = -1; bot[col] = -1;
    for (var row = 0; row < box; row++) {
      if (d[(row * box + col) * 4 + 3] > 150) { if (top[col] < 0) top[col] = row; bot[col] = row; }
    }
    if (top[col] >= 0) { if (col < cmin) cmin = col; if (col > cmax) cmax = col; }
  }
  return { c: c, box: box, top: top, bot: bot, cmin: cmin, cmax: cmax };
}
function H_land(hm, tk, x0, ov) {
  var y = 1e9;
  for (var c = tk.cmin; c <= tk.cmax; c++) {
    if (tk.bot[c] < 0) continue;
    var X = x0 + c; if (X < 0 || X >= hm.length) continue;
    var v = hm[X] - tk.bot[c] - 1 + (ov || 0); if (v < y) y = v;
  }
  return y;
}
function H_settle(hm, tk, x0, y) {
  for (var c = tk.cmin; c <= tk.cmax; c++) {
    if (tk.top[c] < 0) continue;
    var X = x0 + c; if (X < 0 || X >= hm.length) continue;
    hm[X] = Math.min(hm[X], y + tk.top[c]);
  }
}
// أرضية تتبع زوايا الودجت المدوّرة
function H_floor(W, H, S, corner, pad) {
  var PW = Math.round(W * S), PH = Math.round(H * S), R = corner * S, hm = [];
  for (var x = 0; x < PW; x++) {
    var y = PH - pad * S, dx = x < R ? R - x : (x > PW - R ? x - (PW - R) : 0);
    if (dx > 0) y = Math.min(y, PH - pad * S - R + Math.sqrt(Math.max(0, R * R - dx * dx)));
    hm.push(y);
  }
  return hm;
}
// o: {seed, text(i,r), color, px, pxJit, ang, target, tries, margin}
function H_pile(ctx, W, H, D, hm, o) {
  var S = D.S, PW = hm.length, PH = Math.round(H * S), r = H_rand(o.seed), placed = [], m = (o.margin || 4) * S;
  for (var n = 0; n < 500; n++) {
    var sum = 0, cnt = 0;
    for (var X = Math.round(PW * 0.12); X < PW * 0.88; X++) { sum += hm[X]; cnt++; }
    if (sum / cnt <= o.target * PH) break;
    var px = o.px * (1 + (r() - 0.5) * o.pxJit) * S, ang = (r() - 0.5) * 2 * o.ang;
    var tk = H_token(o.text(n, r), px, o.color, ang, false), best = null;
    for (var k = 0; k < o.tries; k++) {
      var lo = m - tk.cmin, hi = PW - m - tk.cmax, x0 = Math.round(lo + r() * Math.max(0, hi - lo));
      var y = H_land(hm, tk, x0, (o.overlap || 0) * S);
      if (!best || y > best.y) best = { x: x0, y: y };
    }
    H_settle(hm, tk, best.x, best.y);
    placed.push([tk.c, best.x, best.y]);
  }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (var i = 0; i < placed.length; i++) ctx.drawImage(placed[i][0], placed[i][1], placed[i][2]);
  ctx.restore();
  return hm;
}
// ينزّل قطعة وحدة (الوقت مثلاً) عند مركز cx لين تقعد على الكومة
function H_dropAt(ctx, hm, D, text, px, color, angle, cx, glow) {
  var S = D.S, tk = H_token(text, px * S, color, angle, glow);
  var mid = (tk.cmin + tk.cmax) / 2, x0 = Math.round(cx * S - mid);
  x0 = Math.max(4 * S - tk.cmin, Math.min(hm.length - 4 * S - tk.cmax, x0));
  var y = H_land(hm, tk, x0);
  H_settle(hm, tk, x0, y);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(tk.c, x0, y); ctx.restore();
  var topY = 1e9; for (var c = tk.cmin; c <= tk.cmax; c++) if (tk.top[c] >= 0) topY = Math.min(topY, y + tk.top[c]);
  return { left: (x0 + tk.cmin) / S, right: (x0 + tk.cmax) / S, top: topY / S };
}

// يبني بيانات الرسم من رد الـAPI والوقت
function H_buildD(api, now, cfg, S) {
  var toMin = function (s) { var m = /(\d+):(\d+)/.exec(s); return (+m[1]) * 60 + (+m[2]); };
  var D = {
    now: now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60,
    doy: Math.floor((now - new Date(now.getFullYear(), 0, 1)) / 86400000) + 1,
    tz: -now.getTimezoneOffset() / 60, lat: cfg.lat, lon: cfg.lon,
    digits: cfg.digits, h12: cfg.h12, city: cfg.city, S: S, seed: cfg.seed || 7,
    wday: now.getDay()
  };
  if (api) {
    var T = api.timings;
    D.times = { fajr: toMin(T.Fajr), sunrise: toMin(T.Sunrise), dhuhr: toMin(T.Dhuhr), asr: toMin(T.Asr), maghrib: toMin(T.Maghrib), isha: toMin(T.Isha) };
    if (T.Lastthird) D.times.lastthird = toMin(T.Lastthird);
    D.hijri = api.hijri;
  }
  return D;
}

const PURE_SRC = "// ===== دوال مشتركة صافية — تشتغل بسكربتبل وبمتصفح الودجت (WebView) وبالمعاينة =====\nvar H_NAMES = { fajr: 'الفجر', sunrise: 'الشروق', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' };\nvar H_SHORT = { fajr: 'فجر', dhuhr: 'ظهر', asr: 'عصر', maghrib: 'مغرب', isha: 'عشاء' };\nvar H_ORDER = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];\nvar H_FONT = 'system-ui, -apple-system, \"SF Arabic\", \"Geeza Pro\", sans-serif';\n\nfunction H_f(px, w) { return (w || 800) + ' ' + px + 'px ' + H_FONT; }\n\nfunction H_dig(s, D) {\n  s = String(s);\n  if (D.digits !== 'hindi') return s;\n  return s.replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });\n}\n\n// دقائق من منتصف الليل ← «٤:٥٦»\nfunction H_hm(min, D) {\n  min = ((Math.round(min) % 1440) + 1440) % 1440;\n  var h = Math.floor(min / 60), m = min % 60;\n  if (D.h12) { h = h % 12; if (h === 0) h = 12; }\n  return H_dig(h + ':' + (m < 10 ? '0' : '') + m, D);\n}\nfunction H_ampm(min) { min = ((Math.round(min) % 1440) + 1440) % 1440; return min < 720 ? 'ص' : 'م'; }\n\n// المتبقي: «١:١٢» أو «٤٥ د»\nfunction H_left(mins, D) {\n  mins = Math.max(0, Math.ceil(mins));\n  var h = Math.floor(mins / 60), m = mins % 60;\n  if (h > 0) return H_dig(h + ':' + (m < 10 ? '0' : '') + m, D);\n  return H_dig(m, D) + ' د';\n}\n\n// الصلاة الجاية والسابقة ونسبة اللي راح بينهم\nfunction H_next(D) {\n  var T = D.times, t = D.now, i, k;\n  for (i = 0; i < H_ORDER.length; i++) { k = H_ORDER[i]; if (T[k] > t) break; }\n  var next, at, prevAt, prevKey;\n  if (i === H_ORDER.length) { next = 'fajr'; at = T.fajr + 1440; prevKey = 'isha'; prevAt = T.isha; }\n  else {\n    next = H_ORDER[i]; at = T[next];\n    if (i === 0) { prevKey = 'isha'; prevAt = T.isha - 1440; }\n    else { prevKey = H_ORDER[i - 1]; prevAt = T[prevKey]; }\n  }\n  return { key: next, name: H_NAMES[next], at: at, left: at - t, prevKey: prevKey, prevAt: prevAt,\n    progress: Math.max(0, Math.min(1, (t - prevAt) / (at - prevAt))) };\n}\n\nfunction H_hijri(D) {\n  if (!D.hijri) return '';\n  return H_dig(D.hijri.day, D) + ' ' + D.hijri.month + ' ' + H_dig(D.hijri.year, D);\n}\n\nfunction H_rand(seed) {\n  var a = seed >>> 0;\n  return function () {\n    a = (a + 0x6D2B79F5) >>> 0; var t = a;\n    t = Math.imul(t ^ (t >>> 15), t | 1);\n    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);\n    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;\n  };\n}\n\n// موقع الشمس (معادلات NOAA): الارتفاع والسمت بالدرجات + الميل\nfunction H_sun(D, mins) {\n  var rad = Math.PI / 180;\n  var g = 2 * Math.PI / 365 * (D.doy - 1 + (mins / 60 - 12) / 24);\n  var eqt = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));\n  var decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);\n  var tst = mins + eqt + 4 * D.lon - 60 * D.tz;\n  var ha = (tst / 4 - 180) * rad, lat = D.lat * rad;\n  var cosz = Math.sin(lat) * Math.sin(decl) + Math.cos(lat) * Math.cos(decl) * Math.cos(ha);\n  cosz = Math.max(-1, Math.min(1, cosz));\n  var zen = Math.acos(cosz);\n  var c = (Math.sin(lat) * Math.cos(zen) - Math.sin(decl)) / (Math.cos(lat) * Math.sin(zen));\n  var a = Math.acos(Math.max(-1, Math.min(1, c))) / rad;\n  var az = ha > 0 ? (a + 180) % 360 : (540 - a) % 360;\n  return { alt: 90 - zen / rad, az: az, decl: decl };\n}\n\nfunction H_hex(h) { h = h.replace('#', ''); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }\nfunction H_mix(a, b, f) {\n  var A = H_hex(a), B = H_hex(b), o = '#';\n  for (var i = 0; i < 3; i++) { var v = Math.round(A[i] + (B[i] - A[i]) * f); o += (v < 16 ? '0' : '') + v.toString(16); }\n  return o;\n}\nfunction H_rgba(hex, al) { var c = H_hex(hex); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + al + ')'; }\n\n// لون السما حسب الوقت (فوق، تحت)\nfunction H_sky(D, t) {\n  var T = D.times;\n  var N = ['#060A1C', '#121A3A'];\n  var K = [\n    [0, N], [T.fajr - 12, N],\n    [T.fajr, ['#1A1F4E', '#4E3570']],\n    [T.sunrise - 12, ['#34488C', '#E3876A']],\n    [T.sunrise + 35, ['#5AA2DB', '#F4D6A6']],\n    [T.dhuhr, ['#2D8DE2', '#BFE4F8']],\n    [T.asr, ['#4B97D2', '#F1D49B']],\n    [T.maghrib - 22, ['#D9714A', '#F6C27A']],\n    [T.maghrib, ['#5A2E6B', '#E0624A']],\n    [T.maghrib + 25, ['#1E1F4F', '#583366']],\n    [T.isha, ['#0B1130', '#1D2450']],\n    [1440, N]\n  ];\n  t = ((t % 1440) + 1440) % 1440;\n  for (var i = 0; i < K.length - 1; i++) {\n    if (t >= K[i][0] && t <= K[i + 1][0]) {\n      var f = (t - K[i][0]) / Math.max(1, K[i + 1][0] - K[i][0]);\n      return [H_mix(K[i][1][0], K[i + 1][1][0], f), H_mix(K[i][1][1], K[i + 1][1][1], f)];\n    }\n  }\n  return N;\n}\n// كم الظلام (٠ نهار، ١ ليل)\nfunction H_dark(D, t) {\n  var T = D.times;\n  if (t < T.fajr || t > T.isha) return 1;\n  if (t < T.sunrise) return 1 - (t - T.fajr) / (T.sunrise - T.fajr);\n  if (t > T.maghrib) return (t - T.maghrib) / (T.isha - T.maghrib);\n  return 0;\n}\n\nfunction H_stars(ctx, W, H, D, alpha, maxY) {\n  if (alpha <= 0.02) return;\n  var r = H_rand(99);\n  for (var i = 0; i < 46; i++) {\n    var x = r() * W, y = r() * maxY, s = 0.4 + r() * 0.9;\n    ctx.fillStyle = 'rgba(255,255,255,' + (alpha * (0.35 + r() * 0.65)) + ')';\n    ctx.beginPath(); ctx.arc(x, y, s, 0, Math.PI * 2); ctx.fill();\n  }\n}\n\nfunction H_rrect(ctx, x, y, w, h, r) {\n  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);\n  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();\n}\n\n// ===== الكومة: كل قطعة تطيح من فوق لين تلمس اللي تحتها (بكسلات حقيقية) =====\nfunction H_token(text, px, color, angle, glow) {\n  var c = document.createElement('canvas'), x = c.getContext('2d');\n  x.font = H_f(px);\n  var w = x.measureText(text).width;\n  var box = Math.ceil(Math.sqrt(w * w + px * px * 1.3)) + Math.ceil(glow ? px * 0.5 : 6);\n  c.width = box; c.height = box;\n  x.font = H_f(px); x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';\n  if (glow) { x.shadowColor = color; x.shadowBlur = px * 0.22; }\n  x.translate(box / 2, box / 2); x.rotate(angle); x.fillText(text, 0, 0);\n  if (!glow) { x.strokeStyle = color; x.lineWidth = px * 0.045; x.lineJoin = 'round'; x.strokeText(text, 0, 0); }\n  var d = x.getImageData(0, 0, box, box).data, top = [], bot = [], cmin = box, cmax = -1;\n  for (var col = 0; col < box; col++) {\n    top[col] = -1; bot[col] = -1;\n    for (var row = 0; row < box; row++) {\n      if (d[(row * box + col) * 4 + 3] > 150) { if (top[col] < 0) top[col] = row; bot[col] = row; }\n    }\n    if (top[col] >= 0) { if (col < cmin) cmin = col; if (col > cmax) cmax = col; }\n  }\n  return { c: c, box: box, top: top, bot: bot, cmin: cmin, cmax: cmax };\n}\nfunction H_land(hm, tk, x0, ov) {\n  var y = 1e9;\n  for (var c = tk.cmin; c <= tk.cmax; c++) {\n    if (tk.bot[c] < 0) continue;\n    var X = x0 + c; if (X < 0 || X >= hm.length) continue;\n    var v = hm[X] - tk.bot[c] - 1 + (ov || 0); if (v < y) y = v;\n  }\n  return y;\n}\nfunction H_settle(hm, tk, x0, y) {\n  for (var c = tk.cmin; c <= tk.cmax; c++) {\n    if (tk.top[c] < 0) continue;\n    var X = x0 + c; if (X < 0 || X >= hm.length) continue;\n    hm[X] = Math.min(hm[X], y + tk.top[c]);\n  }\n}\n// أرضية تتبع زوايا الودجت المدوّرة\nfunction H_floor(W, H, S, corner, pad) {\n  var PW = Math.round(W * S), PH = Math.round(H * S), R = corner * S, hm = [];\n  for (var x = 0; x < PW; x++) {\n    var y = PH - pad * S, dx = x < R ? R - x : (x > PW - R ? x - (PW - R) : 0);\n    if (dx > 0) y = Math.min(y, PH - pad * S - R + Math.sqrt(Math.max(0, R * R - dx * dx)));\n    hm.push(y);\n  }\n  return hm;\n}\n// o: {seed, text(i,r), color, px, pxJit, ang, target, tries, margin}\nfunction H_pile(ctx, W, H, D, hm, o) {\n  var S = D.S, PW = hm.length, PH = Math.round(H * S), r = H_rand(o.seed), placed = [], m = (o.margin || 4) * S;\n  for (var n = 0; n < 500; n++) {\n    var sum = 0, cnt = 0;\n    for (var X = Math.round(PW * 0.12); X < PW * 0.88; X++) { sum += hm[X]; cnt++; }\n    if (sum / cnt <= o.target * PH) break;\n    var px = o.px * (1 + (r() - 0.5) * o.pxJit) * S, ang = (r() - 0.5) * 2 * o.ang;\n    var tk = H_token(o.text(n, r), px, o.color, ang, false), best = null;\n    for (var k = 0; k < o.tries; k++) {\n      var lo = m - tk.cmin, hi = PW - m - tk.cmax, x0 = Math.round(lo + r() * Math.max(0, hi - lo));\n      var y = H_land(hm, tk, x0, (o.overlap || 0) * S);\n      if (!best || y > best.y) best = { x: x0, y: y };\n    }\n    H_settle(hm, tk, best.x, best.y);\n    placed.push([tk.c, best.x, best.y]);\n  }\n  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);\n  for (var i = 0; i < placed.length; i++) ctx.drawImage(placed[i][0], placed[i][1], placed[i][2]);\n  ctx.restore();\n  return hm;\n}\n// ينزّل قطعة وحدة (الوقت مثلاً) عند مركز cx لين تقعد على الكومة\nfunction H_dropAt(ctx, hm, D, text, px, color, angle, cx, glow) {\n  var S = D.S, tk = H_token(text, px * S, color, angle, glow);\n  var mid = (tk.cmin + tk.cmax) / 2, x0 = Math.round(cx * S - mid);\n  x0 = Math.max(4 * S - tk.cmin, Math.min(hm.length - 4 * S - tk.cmax, x0));\n  var y = H_land(hm, tk, x0);\n  H_settle(hm, tk, x0, y);\n  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(tk.c, x0, y); ctx.restore();\n  var topY = 1e9; for (var c = tk.cmin; c <= tk.cmax; c++) if (tk.top[c] >= 0) topY = Math.min(topY, y + tk.top[c]);\n  return { left: (x0 + tk.cmin) / S, right: (x0 + tk.cmax) / S, top: topY / S };\n}\n\n// يبني بيانات الرسم من رد الـAPI والوقت\nfunction H_buildD(api, now, cfg, S) {\n  var toMin = function (s) { var m = /(\\d+):(\\d+)/.exec(s); return (+m[1]) * 60 + (+m[2]); };\n  var D = {\n    now: now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60,\n    doy: Math.floor((now - new Date(now.getFullYear(), 0, 1)) / 86400000) + 1,\n    tz: -now.getTimezoneOffset() / 60, lat: cfg.lat, lon: cfg.lon,\n    digits: cfg.digits, h12: cfg.h12, city: cfg.city, S: S, seed: cfg.seed || 7,\n    wday: now.getDay()\n  };\n  if (api) {\n    var T = api.timings;\n    D.times = { fajr: toMin(T.Fajr), sunrise: toMin(T.Sunrise), dhuhr: toMin(T.Dhuhr), asr: toMin(T.Asr), maghrib: toMin(T.Maghrib), isha: toMin(T.Isha) };\n    if (T.Lastthird) D.times.lastthird = toMin(T.Lastthird);\n    D.hijri = api.hijri;\n  }\n  return D;\n}\n";

// ================= لا تعدّل تحت هالسطر =================

var SIZES = { small: [170, 170], medium: [364, 170], large: [364, 382] };

function fm() { try { return FileManager.iCloud(); } catch (e) { return FileManager.local(); } }
function fpath(name) { var f = FileManager.local(); return f.joinPath(f.documentsDirectory(), name); }

// المدينة: من خانة Parameter بإعدادات الودجت (اسم مدينة أو «خط العرض، خط الطول»)، وإلا من CFG فوق
async function place() {
  var p = (typeof args !== 'undefined' && args && args.widgetParameter) ? String(args.widgetParameter).trim() : '';
  if (!p) return;
  var m = /^(-?\d+(?:\.\d+)?)\s*[,،\s]\s*(-?\d+(?:\.\d+)?)$/.exec(p);
  if (m) { CFG.lat = +m[1]; CFG.lon = +m[2]; CFG.city = p; CFG.method = null; return; }
  var F = FileManager.local(), f = fpath('geo-' + encodeURIComponent(p).slice(0, 80) + '.json'), g = null;
  if (F.fileExists(f)) { try { g = JSON.parse(F.readString(f)); } catch (e) { } }
  if (!g) {
    // نجرب الاسم كما هو، وبعدين بهمزة أوله (ابوظبي ← أبوظبي)، وبتاء مربوطة آخره
    var tries = [p, p.replace(/^ا/, 'أ'), p.replace(/ه$/, 'ة'), p.replace(/^ا/, 'أ').replace(/ه$/, 'ة')];
    for (var t = 0; t < tries.length && !g; t++) {
      if (t > 0 && tries[t] === tries[t - 1]) continue;
      try {
        var j = await new Request('https://geocoding-api.open-meteo.com/v1/search?count=1&language=ar&name=' + encodeURIComponent(tries[t])).loadJSON();
        var r = j.results && j.results[0];
        if (r) { g = { lat: r.latitude, lon: r.longitude, name: r.name }; F.writeString(f, JSON.stringify(g)); }
      } catch (e) { }
    }
  }
  if (!g) throw new Error('ما لقيت مدينة «' + p + '» — اكتبها بالإنقليزي أو حط خط العرض والطول');
  CFG.lat = g.lat; CFG.lon = g.lon; CFG.city = g.name; CFG.method = null; // الطريقة تنختار حسب البلد
}

// مواقيت اليوم من aladhan.com — تنحفظ عشان لو ما فيه نت
async function salatToday(now) {
  var F = FileManager.local();
  var dd = ('0' + now.getDate()).slice(-2), mm = ('0' + (now.getMonth() + 1)).slice(-2), key = dd + '-' + mm + '-' + now.getFullYear();
  var p = fpath('salat2-' + CFG.lat.toFixed(2) + '-' + CFG.lon.toFixed(2) + '-' + CFG.method + '.json');
  var cache = null;
  if (F.fileExists(p)) { try { cache = JSON.parse(F.readString(p)); } catch (e) { } }
  if (cache && cache.key === key) return cache;
  try {
    var url = 'https://api.aladhan.com/v1/timings/' + key + '?latitude=' + CFG.lat + '&longitude=' + CFG.lon + (CFG.method ? '&method=' + CFG.method : '');
    var j = await new Request(url).loadJSON();
    var h = j.data.date.hijri;
    var out = { key: key, timings: j.data.timings, hijri: { day: h.day, month: h.month.ar, mnum: h.month.number, year: h.year } };
    F.writeString(p, JSON.stringify(out));
    return out;
  } catch (e) {
    if (cache) return cache;
    throw new Error('ما قدرت أجيب المواقيت — تأكد من النت');
  }
}

// يرسم بنفس كود الرسم داخل صفحة ويب مخفية ويرجّع صورة
async function renderImage(W, H, S, D) {
  var wv = new WebView();
  await wv.loadHTML('<html lang="ar" dir="rtl"><head><meta charset="utf-8"></head><body></body></html>');
  var extra = (typeof HELPERS !== 'undefined') ? HELPERS.map(function (f) { return f.toString(); }).join('\n') : '';
  var js = PURE_SRC + '\n' + extra + '\n' + DRAW.toString() + '\n' +
    '(function(){var c=document.createElement("canvas");c.width=' + Math.round(W * S) + ';c.height=' + Math.round(H * S) + ';' +
    'var x=c.getContext("2d");x.scale(' + S + ',' + S + ');DRAW(x,' + W + ',' + H + ',' + JSON.stringify(D) + ');return c.toDataURL("image/png");})()';
  var url = await wv.evaluateJavaScript(js);
  return Image.fromData(Data.fromBase64String(url.split(',')[1]));
}

async function run() {
  var fam = config.widgetFamily || WIDGET.family;
  if (!SIZES[fam]) fam = WIDGET.family;
  var W = SIZES[fam][0], H = SIZES[fam][1], S = Device.screenScale();
  var now = new Date();
  if (WIDGET.needsTimes) await place();
  var api = WIDGET.needsTimes ? await salatToday(now) : null;
  var D = H_buildD(api, now, CFG, S);
  var last = fpath(WIDGET.id + '-' + fam + '-last.png'), F = FileManager.local(), img;
  try {
    img = await renderImage(W, H, S, D);
    F.writeImage(last, img);
  } catch (e) {
    // لو صفحة الويب ما اشتغلت داخل الودجت: آخر صورة انرسمت
    if (F.fileExists(last)) img = F.readImage(last); else throw e;
  }
  var w = new ListWidget();
  w.backgroundImage = img;
  w.setPadding(0, 0, 0, 0);
  var next = Date.now() + WIDGET.refreshMin * 60000;
  if (D.times) { var nx = H_next(D); next = Math.min(next, now.getTime() + Math.max(1, nx.left) * 60000 + 5000); }
  w.refreshAfterDate = new Date(next);
  if (config.runsInWidget) Script.setWidget(w);
  else if (fam === 'medium') await w.presentMedium();
  else if (fam === 'large') await w.presentLarge();
  else await w.presentSmall();
  Script.complete();
}
await run();
