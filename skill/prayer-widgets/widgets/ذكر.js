// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: deep-blue; icon-glyph: moon;
// ─────────────────────────────────────────────
// «ذكر» — ودجت آيفون بـScriptable · الحجم: صغير
// التركيب: افتح Scriptable ← + ← الصق هالملف كله ← سمّه «ذكر» ← شغّله مرة (▶︎)
// بعدين: الشاشة الرئيسية ← ضغطة طويلة ← تحرير ← إضافة أداة ← Scriptable ← الحجم صغير
// ← ضغطة طويلة على الأداة ← تحرير الأداة ← Script: «ذكر»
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

const WIDGET = { id: 'dhikr', title: 'ذكر', family: 'small', needsTimes: true, refreshMin: 15, glyph: 'moon', color: 'deep-blue' };

// «ذكر»: قمر الشهر الهجري بشكله الحقيقي (اليوم ١٤ بدر)، داخل نجمة ثمانية، وتحته تذكير الوقت:
// أذكار الصباح والمساء، الضحى، الثلث الأخير، ساعة الإجابة آخر الجمعة، والأيام البيض والمواسم.

// تذكير اليوم حسب التاريخ الهجري والأسبوع
function DK_day(D) {
  var h = D.hijri || {}, d = +h.day || 0, m = +h.mnum || 0, w = D.wday;
  if (m === 10 && d === 1) return { t: 'عيد الفطر مبارك', heart: true };
  if (m === 12 && d === 10) return { t: 'عيد الأضحى مبارك', heart: true };
  if (m === 12 && d >= 11 && d <= 13) return { t: 'أيام التشريق — أكل وشرب وذكر' };
  if (m === 12 && d === 9) return { t: 'يوم عرفة — صيامه وأكثر الدعاء' };
  if (m === 12 && d >= 1 && d <= 8) return { t: 'العشر من ذي الحجة — كبّر' };
  if (m === 1 && d === 9) return { t: 'تاسوعاء — صيام' };
  if (m === 1 && d === 10) return { t: 'عاشوراء — صيام' };
  if (m === 9) return { t: d >= 21 ? 'العشر الأواخر — ليلة القدر' : 'رمضان · اليوم ' + H_dig(d, D) };
  if (m === 10 && d >= 2) return { t: 'ست من شوال' };
  if (m === 8 && d >= 15) return { t: 'رمضان قرّب' };
  if (d >= 13 && d <= 15) return { t: 'الأيام البيض — صيام', heart: true };
  if (d === 12) return { t: 'بكرة أول الأيام البيض', heart: true, soft: true };
  if (w === 0) return { t: 'بكرة الاثنين — تصوم؟' };
  if (w === 3) return { t: 'بكرة الخميس — تصوم؟' };
  if (w === 5) return { t: 'جمعة مباركة' };
  return null;
}

// تذكير الساعة حسب المواقيت
function DK_time(D) {
  var T = D.times, n = D.now, fri = D.wday === 5;
  var Z = ['سبحان الله وبحمده', 'أستغفر الله', 'لا حول ولا قوة إلا بالله', 'لا إله إلا الله', 'الحمد لله', 'اللهم صلّ على محمد'];
  if (fri && n >= T.maghrib - 60 && n < T.maghrib) return { t: 'ساعة الإجابة', s: 'آخر ساعة من الجمعة — ادعُ', hot: true };
  if (T.lastthird != null && T.lastthird < T.fajr && n >= T.lastthird && n < T.fajr) return { t: 'الثلث الأخير', s: 'وقت قيام ودعاء' };
  if (n >= T.fajr && n < T.sunrise + 15) return { t: 'أذكار الصباح', s: 'لين تطلع الشمس وترتفع' };
  if (n >= T.sunrise + 15 && n < T.dhuhr - 10) return fri ? { t: 'سورة الكهف', s: 'نور ما بين الجمعتين' } : { t: 'وقت الضحى', s: 'ركعتين على الأقل' };
  if (n >= T.asr && n < T.maghrib) return { t: 'أذكار المساء', s: 'لين يأذّن المغرب' };
  if (D.wday === 4 && n >= T.maghrib) return { t: 'ليلة الجمعة', s: 'أكثر من الصلاة على النبي' };
  if (fri) return { t: 'اللهم صلّ على محمد', s: 'يوم الجمعة' };
  return { t: Z[(Math.floor(n / 60) + (D.doy || 0)) % Z.length], s: '' };
}

var HELPERS = [DK_day, DK_time]; // تنرسل مع الرسم لصفحة الويب

function DRAW(ctx, W, H, D) {
  var d = +((D.hijri || {}).day) || 1, dn = DK_day(D), tn = DK_time(D);
  // السما
  var bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#0A1230'); bg.addColorStop(0.6, '#141F4A'); bg.addColorStop(1, '#22205A');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  H_stars(ctx, W, H, D, 0.8, H * 0.62);

  var cx = W / 2, cy = H * 0.36, r = W * 0.15, full = d >= 13 && d <= 15;

  // نجمة ثمانية (خاتم) حول القمر
  ctx.save(); ctx.translate(cx, cy);
  ctx.strokeStyle = 'rgba(242,200,110,0.32)'; ctx.lineWidth = 0.9;
  var q = r * 1.62;
  for (var k = 0; k < 2; k++) { ctx.save(); ctx.rotate(k * Math.PI / 4); ctx.strokeRect(-q / 1.414, -q / 1.414, q * 1.414, q * 1.414); ctx.restore(); }
  ctx.beginPath(); ctx.arc(0, 0, q * 0.86, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(242,200,110,0.16)'; ctx.stroke();
  ctx.restore();

  // هالة
  var glow = ctx.createRadialGradient(cx, cy, r * 0.6, cx, cy, r * (full ? 2.6 : 1.9));
  glow.addColorStop(0, 'rgba(255,246,220,' + (0.10 + 0.25 * (1 - Math.abs(d - 14.8) / 14.8)) + ')'); glow.addColorStop(1, 'rgba(255,246,220,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, r * 2.6, 0, Math.PI * 2); ctx.fill();

  // القمر: الجزء المظلم خفيف، والمضيء حسب يوم الشهر (يكبر من اليمين لين البدر، ويصغر من اليسار)
  ctx.fillStyle = '#1D2858'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(200,210,255,0.18)'; ctx.lineWidth = 0.6; ctx.stroke();
  var th = 2 * Math.PI * Math.min(d, 29.5) / 29.53, c = Math.cos(th), sx = d <= 14.77 ? 1 : -1;
  ctx.beginPath();
  for (var i = 0; i <= 40; i++) { var a = -Math.PI / 2 + Math.PI * i / 40; ctx.lineTo(cx + sx * r * Math.cos(a), cy + r * Math.sin(a)); }
  for (var j = 0; j <= 40; j++) { var b = Math.PI / 2 - Math.PI * j / 40; ctx.lineTo(cx + sx * c * r * Math.cos(b), cy + r * Math.sin(b)); }
  ctx.closePath();
  var mg = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
  mg.addColorStop(0, '#FFFDF3'); mg.addColorStop(1, '#E9E1C8');
  ctx.shadowColor = 'rgba(255,240,200,0.8)'; ctx.shadowBlur = 8;
  ctx.fillStyle = mg; ctx.fill(); ctx.shadowBlur = 0;

  // قلب أبيض بالأيام البيض (وقبلها بيوم محدد بس)
  if (dn && dn.heart) {
    var hx = cx + r * 1.75, hy = cy - r * 1.05, hs = W * 0.05;
    ctx.save(); ctx.translate(hx, hy); ctx.beginPath();
    ctx.moveTo(0, hs * 0.9);
    ctx.bezierCurveTo(-hs * 1.4, 0, -hs * 0.9, -hs * 1.1, 0, -hs * 0.35);
    ctx.bezierCurveTo(hs * 0.9, -hs * 1.1, hs * 1.4, 0, 0, hs * 0.9);
    ctx.shadowColor = 'rgba(255,255,255,0.9)'; ctx.shadowBlur = dn.soft ? 0 : 8;
    if (dn.soft) { ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.3; ctx.stroke(); } else { ctx.fillStyle = '#FFFFFF'; ctx.fill(); }
    ctx.restore();
  }

  // التاريخ الهجري
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.direction = 'rtl';
  ctx.fillStyle = 'rgba(242,214,150,0.95)'; ctx.font = H_f(10.5, 700);
  ctx.fillText(H_dig(d, D) + ' ' + ((D.hijri || {}).month || ''), cx, H * 0.72);

  // الذكر
  var tt = tn.t, fs = 17;
  ctx.font = H_f(fs, 800);
  while (ctx.measureText(tt).width > W - 22 && fs > 11) { fs -= 0.5; ctx.font = H_f(fs, 800); }
  ctx.fillStyle = tn.hot ? '#FFD36B' : '#FFFFFF';
  if (tn.hot) { ctx.shadowColor = 'rgba(255,200,90,0.8)'; ctx.shadowBlur = 10; }
  ctx.fillText(tt, cx, H * 0.845); ctx.shadowBlur = 0;

  // السطر الأخير: تذكير اليوم أولى، وإلا شرح الوقت
  var useDay = dn && !tn.hot, sub = useDay ? dn.t : tn.s;
  if (sub) {
    var ss = 10;
    ctx.font = H_f(ss, 600);
    while (ctx.measureText(sub).width > W - 20 && ss > 7.5) { ss -= 0.5; ctx.font = H_f(ss, 600); }
    ctx.fillStyle = useDay ? 'rgba(255,255,255,0.92)' : 'rgba(200,205,235,0.85)';
    ctx.fillText(sub, cx, H * 0.94);
  }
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
