// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: orange; icon-glyph: sun;
// ─────────────────────────────────────────────
// «درب الشمس» — ودجت آيفون بـScriptable · الحجم: متوسط
// التركيب: افتح Scriptable ← + ← الصق هالملف كله ← سمّه «درب الشمس» ← شغّله مرة (▶︎)
// بعدين: الشاشة الرئيسية ← ضغطة طويلة ← تحرير ← إضافة أداة ← Scriptable ← الحجم متوسط
// ← ضغطة طويلة على الأداة ← تحرير الأداة ← Script: «درب الشمس»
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

const WIDGET = { id: 'sun-path', title: 'درب الشمس', family: 'medium', needsTimes: true, refreshMin: 5, glyph: 'sun', color: 'orange' };

// السما تتلوّن حسب الوقت، والشمس تمشي على قوس فوق معلم مدينتك (أبراج الكويت، المملكة، برج خليفة، الساعة…)، والصلوات نقاط على دربها

// أقرب مدينة لها معلم (لين 120 كم)، وإلا أفق عام بقبة ومنارة
function SP_city(D) {
  var C = [['kuwait', 29.37, 47.98, 1], ['riyadh', 24.71, 46.67, 1], ['dubai', 25.20, 55.27, 0], ['abudhabi', 24.45, 54.38, 0],
    ['doha', 25.29, 51.53, 0], ['makkah', 21.42, 39.83, 0], ['madinah', 24.47, 39.61, 0], ['jeddah', 21.54, 39.17, 0],
    ['manama', 26.23, 50.58, 0], ['muscat', 23.59, 58.41, 0], ['cairo', 30.04, 31.24, 0]];
  var best = null, bd = 1e9;
  for (var i = 0; i < C.length; i++) {
    var dy = (C[i][1] - D.lat) * 111, dx = (C[i][2] - D.lon) * 111 * Math.cos(D.lat * Math.PI / 180), dd = Math.sqrt(dx * dx + dy * dy);
    if (dd < bd) { bd = dd; best = C[i]; }
  }
  if (!best || bd > 120) return { id: 'generic', second: false };
  return { id: best[0], second: !!best[3] };
}

// صورة ظلية لمعلم المدينة بلون الأرض، على يسار الودجت
function SP_landmark(ctx, W, H, hy, id, ground, dark) {
  var x = W * 0.25;
  function poly(pts) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); ctx.fill(); }
  function dome(cx, by, rw, rh) { ctx.beginPath(); ctx.moveTo(cx - rw, by); ctx.bezierCurveTo(cx - rw, by - rh * 0.9, cx - rw * 0.25, by - rh, cx, by - rh * 1.25); ctx.bezierCurveTo(cx + rw * 0.25, by - rh, cx + rw, by - rh * 0.9, cx + rw, by); ctx.closePath(); ctx.fill(); }
  function minaret(cx, h, w) { poly([[cx - w, hy], [cx - w, hy - h], [cx - w * 0.6, hy - h - w * 2.4], [cx + w * 0.6, hy - h - w * 2.4], [cx + w, hy - h], [cx + w, hy]]); ctx.fillRect(cx - w * 1.6, hy - h * 0.72, w * 3.2, 1.2); }
  function cres(cx, cy, s) { ctx.save(); ctx.lineWidth = 0.9; ctx.strokeStyle = ground; ctx.beginPath(); ctx.arc(cx, cy, s, 0.5, Math.PI * 2 - 0.5); ctx.stroke(); ctx.restore(); }
  ctx.fillStyle = ground;
  if (id === 'kuwait') {
    function tower(tx, h, w) { poly([[tx - w, hy], [tx - w * 0.35, hy - h], [tx + w * 0.35, hy - h], [tx + w, hy]]); }
    tower(x, H * 0.36, 3.2); tower(x + 11, H * 0.26, 2.6); tower(x - 8, H * 0.18, 1.6);
    poly([[x - 0.6, hy - H * 0.36], [x, hy - H * 0.43], [x + 0.6, hy - H * 0.36]]);
    ctx.beginPath(); ctx.arc(x, hy - H * 0.22, H * 0.055, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x, hy - H * 0.31, H * 0.03, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 11, hy - H * 0.19, H * 0.045, 0, Math.PI * 2); ctx.fill();
    var lx = W * 0.74; // برج التحرير
    poly([[lx - 3, hy], [lx - 1.5, hy - H * 0.27], [lx, hy - H * 0.33], [lx + 1.5, hy - H * 0.27], [lx + 3, hy]]);
  } else if (id === 'riyadh') {
    // برج المملكة: يضيق لفوق، ورأسه قرنين بينهم فتحة وجسر
    var h = H * 0.42, w = 7, bt = hy - h * 0.62;
    ctx.beginPath(); ctx.moveTo(x - w, hy); ctx.quadraticCurveTo(x - w * 0.85, hy - h * 0.35, x - 3.8, bt); ctx.lineTo(x + 3.8, bt);
    ctx.quadraticCurveTo(x + w * 0.85, hy - h * 0.35, x + w, hy); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.strokeStyle = ground; ctx.lineWidth = 2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 3, bt + 1); ctx.quadraticCurveTo(x - 2.6, hy - h * 0.86, x, hy - h); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 3, bt + 1); ctx.quadraticCurveTo(x + 2.6, hy - h * 0.86, x, hy - h); ctx.stroke();
    ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x - 2.8, hy - h * 0.72); ctx.lineTo(x + 2.8, hy - h * 0.72); ctx.stroke(); ctx.restore();
    var fx = W * 0.74; // برج الفيصلية
    poly([[fx - 6, hy], [fx, hy - H * 0.27], [fx + 6, hy]]);
    ctx.beginPath(); ctx.arc(fx, hy - H * 0.17, 2.4, 0, Math.PI * 2); ctx.fill();
    poly([[fx - 0.5, hy - H * 0.27], [fx, hy - H * 0.31], [fx + 0.5, hy - H * 0.27]]);
  } else if (id === 'dubai') {
    // برج خليفة: درجات وإبرة
    var st = [[7, 0.10], [5.5, 0.2], [4.2, 0.3], [3, 0.39], [2, 0.46], [1.2, 0.52]];
    for (var i = 0; i < st.length; i++) ctx.fillRect(x - st[i][0], hy - H * st[i][1], st[i][0] * 2, H * st[i][1]);
    poly([[x - 0.7, hy - H * 0.52], [x, hy - H * 0.64], [x + 0.7, hy - H * 0.52]]);
  } else if (id === 'abudhabi') {
    // جامع الشيخ زايد: قبة كبيرة وقبب صغار و4 منارات
    ctx.fillRect(x - 16, hy - H * 0.06, 32, H * 0.06);
    dome(x, hy - H * 0.06, 8, H * 0.14); dome(x - 11, hy - H * 0.06, 3.5, H * 0.06); dome(x + 11, hy - H * 0.06, 3.5, H * 0.06);
    minaret(x - 18, H * 0.26, 1.3); minaret(x + 18, H * 0.26, 1.3);
    cres(x, hy - H * 0.06 - H * 0.14 * 1.25 - 2.6, 1.4);
  } else if (id === 'doha') {
    // برج الدوحة: أسطوانة رأسها مدوّر
    var dh = H * 0.36;
    ctx.fillRect(x - 4.5, hy - dh, 9, dh);
    ctx.beginPath(); ctx.ellipse(x, hy - dh, 4.5, 4, 0, Math.PI, 0); ctx.fill();
    poly([[x - 0.5, hy - dh - 4], [x, hy - dh - 12], [x + 0.5, hy - dh - 4]]);
    ctx.fillRect(x + 9, hy - H * 0.2, 6, H * 0.2);
  } else if (id === 'makkah') {
    // برج الساعة
    ctx.fillRect(x - 14, hy - H * 0.14, 28, H * 0.14);
    ctx.fillRect(x - 6, hy - H * 0.36, 12, H * 0.22);
    ctx.fillRect(x - 5, hy - H * 0.45, 10, H * 0.09);
    poly([[x - 3, hy - H * 0.45], [x, hy - H * 0.56], [x + 3, hy - H * 0.45]]);
    ctx.fillRect(x - 0.4, hy - H * 0.6, 0.8, H * 0.05);
    cres(x, hy - H * 0.615, 1.4);
    ctx.fillStyle = dark > 0.4 ? 'rgba(255,240,190,0.9)' : 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.arc(x, hy - H * 0.405, 3, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'madinah') {
    // القبة الخضرا ومنارات
    ctx.fillRect(x - 15, hy - H * 0.06, 30, H * 0.06);
    ctx.fillStyle = H_mix('#1E7A4A', ground, 0.35 + dark * 0.4);
    dome(x, hy - H * 0.06, 6, H * 0.1);
    ctx.fillStyle = ground;
    minaret(x - 14, H * 0.3, 1.3); minaret(x + 13, H * 0.25, 1.2); minaret(x + 19, H * 0.28, 1.2);
  } else if (id === 'jeddah') {
    // نافورة الملك فهد
    var g = ctx.createLinearGradient(0, hy - H * 0.5, 0, hy);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.35, 'rgba(255,255,255,' + (0.55 - dark * 0.2) + ')'); g.addColorStop(1, 'rgba(255,255,255,0.75)');
    ctx.fillStyle = g; poly([[x - 1.2, hy], [x - 0.5, hy - H * 0.5], [x + 3, hy - H * 0.46], [x + 1.8, hy]]);
    ctx.fillStyle = ground; ctx.fillRect(x - 14, hy - 3, 28, 3);
  } else if (id === 'manama') {
    // مركز التجارة العالمي: برجين شراع وجسور
    poly([[x - 12, hy], [x - 8, hy - H * 0.34], [x - 3, hy - H * 0.3], [x - 2.5, hy]]);
    poly([[x + 12, hy], [x + 8, hy - H * 0.34], [x + 3, hy - H * 0.3], [x + 2.5, hy]]);
    for (var k = 1; k <= 3; k++) ctx.fillRect(x - 3, hy - H * 0.08 * k, 6, 1.6);
  } else if (id === 'muscat') {
    // جامع السلطان قابوس: قبة ومنارة طويلة
    ctx.fillRect(x - 13, hy - H * 0.07, 26, H * 0.07);
    dome(x, hy - H * 0.07, 7, H * 0.12);
    minaret(x + 17, H * 0.38, 1.6); minaret(x - 15, H * 0.2, 1.1);
  } else if (id === 'cairo') {
    poly([[x - 18, hy], [x - 4, hy - H * 0.3], [x + 10, hy]]);
    poly([[x + 4, hy], [x + 14, hy - H * 0.2], [x + 24, hy]]);
  } else {
    // أفق عام: مسجد بقبة ومنارتين
    ctx.fillRect(x - 13, hy - H * 0.07, 26, H * 0.07);
    dome(x, hy - H * 0.07, 7, H * 0.12);
    minaret(x - 15, H * 0.3, 1.3); minaret(x + 15, H * 0.3, 1.3);
    cres(x, hy - H * 0.07 - H * 0.15 - 2.6, 1.3);
  }
  ctx.fillStyle = ground;
}

var HELPERS = [SP_city, SP_landmark];

function DRAW(ctx, W, H, D) {
  var T = D.times, t = D.now, nx = H_next(D);
  var sky = H_sky(D, t), dark = H_dark(D, t);
  var g = ctx.createLinearGradient(0, 0, 0, H * 0.72); g.addColorStop(0, sky[0]); g.addColorStop(1, sky[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  H_stars(ctx, W, H, D, dark, H * 0.62);

  var hy = H * 0.72, cx = W / 2, rx = W * 0.41, ry = H * 0.5, ryN = H * 0.17;
  function pos(m) {
    var dayLen = T.maghrib - T.sunrise, f;
    if (m >= T.sunrise && m <= T.maghrib) { f = (m - T.sunrise) / dayLen; return [cx + rx * Math.cos(Math.PI * f), hy - ry * Math.sin(Math.PI * f), 1]; }
    var dm = m - T.maghrib; if (dm < 0) dm += 1440; f = dm / (1440 - dayLen);
    return [cx - rx * Math.cos(Math.PI * f), hy + ryN * Math.sin(Math.PI * f), 0];
  }

  // قوس النهار
  ctx.save(); ctx.setLineDash([1.5, 4]); ctx.lineCap = 'round'; ctx.lineWidth = 1.4;
  ctx.strokeStyle = 'rgba(255,255,255,' + (0.55 - dark * 0.25) + ')';
  ctx.beginPath(); ctx.ellipse(cx, hy, rx, ry, 0, Math.PI, 2 * Math.PI); ctx.stroke(); ctx.restore();

  // الشمس أو الهلال (قبل الأرض عشان تغيب ورا الأبراج)
  var p = pos(t);
  if (p[2]) {
    var rg = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], H * 0.32);
    rg.addColorStop(0, 'rgba(255,236,170,0.75)'); rg.addColorStop(0.25, 'rgba(255,214,120,0.25)'); rg.addColorStop(1, 'rgba(255,200,90,0)');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#FFF1C4'; ctx.beginPath(); ctx.arc(p[0], p[1], H * 0.055, 0, Math.PI * 2); ctx.fill();
  }

  // الأرض + معلم المدينة + مباني
  var ground = H_mix(sky[1], '#0A0A14', 0.72 + dark * 0.15);
  ctx.fillStyle = ground;
  ctx.fillRect(0, hy, W, H - hy);
  var lm = SP_city(D), r = H_rand(11);
  for (var b = 0; b < 26; b++) {
    var bx = r() * W, bw = 6 + r() * 16, bh = 4 + r() * 16;
    if (Math.abs(bx - W * 0.25) < 22 || (lm.second && Math.abs(bx - W * 0.74) < 12)) continue;
    ctx.fillRect(bx, hy - bh, bw, bh + 1);
    if (dark > 0.4) { ctx.fillStyle = 'rgba(255,210,120,' + (dark * 0.7) + ')'; for (var wi = 0; wi < 3; wi++) if (r() > 0.5) ctx.fillRect(bx + 2 + r() * (bw - 4), hy - bh + 2 + r() * (bh - 4), 1, 1); ctx.fillStyle = ground; }
  }
  SP_landmark(ctx, W, H, hy, lm.id, ground, dark);

  // درب الليل تحت الأرض
  ctx.save(); ctx.setLineDash([1.2, 3.5]); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.beginPath(); ctx.ellipse(cx, hy, rx, ryN, 0, 0, Math.PI); ctx.stroke(); ctx.restore();
  if (!p[2]) { // هلال
    ctx.fillStyle = '#F4F0E0'; ctx.beginPath(); ctx.arc(p[0], p[1], H * 0.045, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = ground; ctx.beginPath(); ctx.arc(p[0] + H * 0.022, p[1] - H * 0.01, H * 0.04, 0, Math.PI * 2); ctx.fill();
  }

  // نقاط الصلوات
  ctx.textAlign = 'center'; ctx.direction = 'rtl';
  for (var i = 0; i < H_ORDER.length; i++) {
    var k = H_ORDER[i], q = pos(T[k]), isN = k === nx.key, passed = !isN && (T[k] < t);
    ctx.fillStyle = isN ? '#FFD84D' : (passed ? 'rgba(255,255,255,0.45)' : '#FFFFFF');
    ctx.beginPath(); ctx.arc(q[0], q[1], isN ? 3.6 : 2.4, 0, Math.PI * 2); ctx.fill();
    if (isN) { ctx.strokeStyle = 'rgba(255,216,77,0.55)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(q[0], q[1], 7, 0, Math.PI * 2); ctx.stroke(); }
    ctx.font = H_f(isN ? 10 : 8.5, isN ? 800 : 600);
    var lx = q[0], ly;
    if (q[2]) { var dx = q[0] - cx, dy = (q[1] - hy) * (rx / ry), dl = Math.sqrt(dx * dx + dy * dy) || 1; lx = q[0] + dx / dl * 16; ly = q[1] + dy / dl * 12 - 2; }
    else ly = q[1] + 13;
    ctx.textBaseline = 'middle';
    ctx.fillText(H_SHORT[k] + ' ' + H_hm(T[k], D), Math.max(26, Math.min(W - 26, lx)), ly);
    ctx.textBaseline = 'alphabetic';
  }

  // الكتابة: الصلاة الجاية يمين، المتبقي والتاريخ يسار
  ctx.shadowColor = 'rgba(0,0,0,0.25)'; ctx.shadowBlur = 4;
  ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'right'; ctx.textBaseline = 'top';
  ctx.font = H_f(22, 900); ctx.fillText(nx.name, W - 14, 11);
  ctx.font = H_f(15, 700); ctx.fillStyle = '#FFE38A'; ctx.fillText(H_hm(nx.at, D) + ' ' + H_ampm(nx.at), W - 14, 38);
  ctx.textAlign = 'left'; ctx.fillStyle = '#FFFFFF'; ctx.direction = 'rtl';
  ctx.font = H_f(9, 600); ctx.globalAlpha = 0.85; ctx.fillText('باقي', 14, 12);
  ctx.globalAlpha = 1; ctx.font = H_f(19, 900); ctx.fillText(H_left(nx.left, D), 14, 24);
  ctx.font = H_f(8.5, 600); ctx.globalAlpha = 0.7; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.fillText(H_hijri(D), cx, H - 6);
  ctx.globalAlpha = 1; ctx.shadowBlur = 0;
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
