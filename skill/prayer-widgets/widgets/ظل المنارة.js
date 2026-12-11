// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: deep-brown; icon-glyph: mosque;
// ─────────────────────────────────────────────
// «ظل المنارة» — ودجت آيفون بـScriptable · الحجم: صغير
// التركيب: افتح Scriptable ← + ← الصق هالملف كله ← سمّه «ظل المنارة» ← شغّله مرة (▶︎)
// بعدين: الشاشة الرئيسية ← ضغطة طويلة ← تحرير ← إضافة أداة ← Scriptable ← الحجم صغير
// ← ضغطة طويلة على الأداة ← تحرير الأداة ← Script: «ظل المنارة»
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

const WIDGET = { id: 'minaret-shadow', title: 'ظل المنارة', family: 'small', needsTimes: true, refreshMin: 5, glyph: 'mosque', color: 'deep-brown' };

// منارة بالساحة وظلها محسوب من موقع الشمس الحقيقي. لما يوصل الظل للحلقة = دخل العصر
// (العصر: ظل الشي = طوله + ظله وقت الظهر — نفس طريقة المؤذنين قبل الساعات)
function DRAW(ctx, W, H, D) {
  var T = D.times, t = D.now, nx = H_next(D), sun = H_sun(D, t), dark = H_dark(D, t);
  var rad = Math.PI / 180, sky = H_sky(D, t);
  var hz = H * 0.5, bx = W * 0.5, by = H * 0.76, sq = 0.42, u = W * 0.16;

  var g = ctx.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, sky[0]); g.addColorStop(1, sky[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, hz + 1);
  H_stars(ctx, W, H, D, dark, hz - 4);

  // الشمس/القمر بالسما (واقف تطالع الجنوب: الشرق يسار، الغرب يمين)
  if (sun.alt > -2) {
    var sx = bx - Math.sin(sun.az * rad) * W * 0.46, sy = hz - Math.max(0, sun.alt) / 70 * (hz - 18);
    var rg = ctx.createRadialGradient(sx, sy, 0, sx, sy, W * 0.3);
    rg.addColorStop(0, 'rgba(255,236,170,0.7)'); rg.addColorStop(1, 'rgba(255,220,140,0)');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, hz);
    ctx.fillStyle = '#FFF1C4'; ctx.beginPath(); ctx.arc(sx, sy, 7, 0, Math.PI * 2); ctx.fill();
  }

  // الأرض: رمل بالنهار، كحلي بالليل
  var sand = H_mix('#E7C99A', '#1A1D33', Math.min(1, dark * 1.1));
  var sand2 = H_mix('#C9A26E', '#0E1022', Math.min(1, dark * 1.1));
  var gg = ctx.createLinearGradient(0, hz, 0, H); gg.addColorStop(0, sand2); gg.addColorStop(1, sand);
  ctx.fillStyle = gg; ctx.fillRect(0, hz, W, H - hz);
  // بلاط الساحة
  ctx.strokeStyle = H_rgba('#000000', 0.06); ctx.lineWidth = 0.6;
  for (var i = 1; i < 6; i++) { ctx.beginPath(); ctx.ellipse(bx, by, u * i * 0.75, u * i * 0.75 * sq, 0, 0, Math.PI * 2); ctx.stroke(); }

  // حلقة العصر
  var fa = 1 + Math.tan(Math.abs(D.lat * rad - sun.decl));
  var ra = fa * u, isAsr = nx.key === 'asr';
  ctx.save(); ctx.setLineDash([3, 3]); ctx.lineWidth = 1.6;
  ctx.strokeStyle = isAsr ? '#C2410C' : H_rgba(dark > 0.5 ? '#FFFFFF' : '#7A4A1C', 0.5);
  ctx.beginPath(); ctx.ellipse(bx, by, ra, ra * sq, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  ctx.font = H_f(8, 800); ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.direction = 'rtl';
  ctx.fillStyle = isAsr ? '#C2410C' : H_rgba(dark > 0.5 ? '#FFFFFF' : '#6B3F12', 0.75);
  ctx.fillText('حلقة العصر', bx + ra * 0.62, by + ra * sq * 0.78 + 2);

  // الظل
  var bw = W * 0.042;
  if (sun.alt > 0.5) {
    var L = Math.min(6, 1 / Math.tan(sun.alt * rad)) * u;
    var saz = (sun.az + 180) * rad, ex = -Math.sin(saz), ny = Math.cos(saz);
    var tx = bx + ex * L, ty = by + ny * L * sq;
    var px = -ny * sq, py = ex * sq, pl = Math.sqrt(ex * ex + (ny * sq) * (ny * sq)) || 1;
    var nX = -(ny * sq) / pl, nY = ex / pl;
    var al = Math.min(0.55, sun.alt / 8 * 0.55);
    var sg = ctx.createLinearGradient(bx, by, tx, ty); sg.addColorStop(0, 'rgba(60,35,10,' + al + ')'); sg.addColorStop(1, 'rgba(60,35,10,' + al * 0.55 + ')');
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.moveTo(bx + nX * bw * 1.6, by + nY * bw * 1.6 * sq); ctx.lineTo(tx + nX * bw * 0.6, ty + nY * bw * 0.6 * sq);
    ctx.lineTo(tx, ty); ctx.lineTo(tx - nX * bw * 0.6, ty - nY * bw * 0.6 * sq); ctx.lineTo(bx - nX * bw * 1.6, by - nY * bw * 1.6 * sq); ctx.closePath(); ctx.fill();
    // ظل الشرفة
    var bf = 0.68; ctx.beginPath(); ctx.ellipse(bx + ex * L * bf, by + ny * L * bf * sq, bw * 1.6, bw * 0.9, Math.atan2(ny * sq, ex), 0, Math.PI * 2); ctx.fill();
  }

  // المنارة
  var hm = H * 0.5, top = by - hm, lit = Math.sin(sun.az * rad) > 0 ? -1 : 1;
  var stone = H_mix('#F3E6CF', '#2A2D45', Math.min(0.72, dark)), shade = H_mix('#CDB792', '#171a30', Math.min(0.8, dark));
  function col(x, y, w, h) {
    var lg = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    lg.addColorStop(0, lit < 0 ? stone : shade); lg.addColorStop(1, lit < 0 ? shade : stone);
    ctx.fillStyle = lg; ctx.fillRect(x - w / 2, y, w, h);
  }
  col(bx, by - hm * 0.14, W * 0.13, hm * 0.14);
  col(bx, by - hm * 0.66, W * 0.07, hm * 0.53);
  col(bx, by - hm * 0.71, W * 0.115, hm * 0.05);
  ctx.fillStyle = shade; for (var j = -2; j <= 2; j++) ctx.fillRect(bx + j * W * 0.022 - 0.6, by - hm * 0.76, 1.2, hm * 0.05);
  ctx.fillRect(bx - W * 0.06, by - hm * 0.765, W * 0.12, 1.4);
  col(bx, by - hm * 0.88, W * 0.055, hm * 0.13);
  ctx.fillStyle = stone; ctx.beginPath(); ctx.moveTo(bx - W * 0.034, by - hm * 0.88); ctx.quadraticCurveTo(bx - W * 0.03, by - hm * 0.97, bx, by - hm); ctx.quadraticCurveTo(bx + W * 0.03, by - hm * 0.97, bx + W * 0.034, by - hm * 0.88); ctx.fill();
  ctx.fillStyle = dark > 0.5 ? '#F4D35E' : '#B8892E'; ctx.fillRect(bx - 0.6, top - 7, 1.2, 7);
  var cc = document.createElement('canvas'), cs = 12 * D.S; cc.width = cs; cc.height = cs;
  var cx2 = cc.getContext('2d'); cx2.scale(D.S, D.S); cx2.fillStyle = ctx.fillStyle;
  cx2.beginPath(); cx2.arc(6, 6, 3.6, 0, Math.PI * 2); cx2.fill();
  cx2.globalCompositeOperation = 'destination-out'; cx2.beginPath(); cx2.arc(7.6, 5.2, 3.1, 0, Math.PI * 2); cx2.fill();
  ctx.drawImage(cc, bx - 6, top - 16, 12, 12);
  if (dark > 0.3) { // ضوي الشرفة بالليل
    var lg2 = ctx.createRadialGradient(bx, by - hm * 0.74, 0, bx, by - hm * 0.74, W * 0.2);
    lg2.addColorStop(0, 'rgba(255,210,110,' + 0.55 * dark + ')'); lg2.addColorStop(1, 'rgba(255,210,110,0)');
    ctx.fillStyle = lg2; ctx.fillRect(0, 0, W, H);
  }

  // الكتابة
  ctx.textAlign = 'right'; ctx.textBaseline = 'top'; ctx.direction = 'rtl';
  ctx.shadowColor = 'rgba(0,0,0,0.25)'; ctx.shadowBlur = 3;
  ctx.fillStyle = '#FFFFFF'; ctx.font = H_f(17, 900); ctx.fillText(nx.name, W - 11, 9);
  ctx.fillStyle = '#FFE38A'; ctx.font = H_f(12, 700); ctx.fillText(H_hm(nx.at, D) + ' ' + H_ampm(nx.at), W - 11, 30);
  ctx.textAlign = 'left'; ctx.fillStyle = '#FFFFFF'; ctx.font = H_f(8, 600); ctx.globalAlpha = 0.85;
  ctx.fillText('باقي', 11, 11); ctx.globalAlpha = 1; ctx.font = H_f(13, 900); ctx.fillText(H_left(nx.left, D), 11, 21);
  ctx.shadowBlur = 0;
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
