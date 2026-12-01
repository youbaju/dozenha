var lastPitchBtn = null; // آخر زر طبقة ضُغط
/* ================= الترخيص والتجربة ================= */
var LIC = { plan: 'free', trialLeft: 0, buyUrl: '' };
function isPro() { return LIC.plan === 'pro' || LIC.plan === 'trial'; }
function el$(id) { return document.getElementById(id); }
function renderPlan() {
  if (LIC.plan === 'trial') {
    if (LIC.songsLimit == null) LIC.songsLimit = 3;
    if (LIC.songsLeft == null) LIC.songsLeft = LIC.songsLimit;
    if (LIC.downloadsLimit == null) LIC.downloadsLimit = 2;
    if (LIC.downloadsLeft == null) LIC.downloadsLeft = LIC.downloadsLimit;
  }
  var t = el$('planTag');
  t.className = 'plantag' + (LIC.plan === 'pro' ? ' pro' : '');
  t.textContent = LIC.plan === 'pro' ? DZ.T('برو ⭐', 'Pro ⭐') : LIC.plan === 'trial' ? DZ.T('تجربة: ' + DZ.arN(LIC.trialLeft, ['يوم واحد', 'يومان', 'أيام', 'يوماً']), 'Trial: ' + DZ.enN(LIC.trialLeft, 'day', 'days')) : DZ.T('اشترك 🔒', 'Subscribe 🔒');
  document.body.classList.toggle('locked', !isPro());
  el$('buy').href = LIC.buyUrl || '#';
  el$('locktxt').textContent = LIC.plan === 'pro' ? DZ.T('دوزنها برو مفعّلة على هذا الجهاز ✓', 'Dozenha Pro is active on this device ✓')
    : LIC.plan === 'trial' ? (window.__dzReason || DZ.T('الفترة التجريبية: متبقٍ ' + DZ.arN(LIC.trialLeft, ['يوم واحد', 'يومان', 'أيام', 'يوماً']) + '، والأغاني المتبقية ' + LIC.songsLeft + ' من ' + LIC.songsLimit + '، والتنزيلات المتبقية ' + LIC.downloadsLeft + ' من ' + LIC.downloadsLimit + '.',
        'Free trial: ' + DZ.enN(LIC.trialLeft, 'day', 'days') + ' left, ' + LIC.songsLeft + ' of ' + LIC.songsLimit + ' songs and ' + LIC.downloadsLeft + ' of ' + LIC.downloadsLimit + ' downloads.'))
    : DZ.T('انتهت الفترة التجريبية المجانية. اشترك لمواصلة استخدام دوزنها.', 'Your free trial has ended. Subscribe to keep using Dozenha.');
}
function refreshLic() {
  try { chrome.runtime.sendMessage({ type: 'naghma-status' }, function (r) { if (chrome.runtime.lastError || !r) return; LIC = r; renderPlan(); }); } catch (e) {}
}
function openLock(reason) {
  window.__dzReason = { songs: DZ.T('استخدمت الأغاني الثلاث المتاحة في الفترة التجريبية. اشترك لفتح أي أغنية.', 'You’ve used the 3 songs included in the trial. Subscribe to open any song.'), downloads: DZ.T('استخدمت التنزيلين المتاحين في الفترة التجريبية. اشترك لتنزيل بلا حدود.', 'You’ve used the 2 downloads included in the trial. Subscribe for unlimited downloads.') }[reason] || '';
  renderPlan(); el$('lock').classList.remove('hidden');
}
/* حدود التجربة: كل ملف مختلف يُحسب أغنية، والتنزيلات محدودة */
var dzAllowedFiles = {}, dzDownloadPass = false;
window.__dzGateFile = function (f, cb) {
  if (LIC.plan === 'pro') return true;
  if (!isPro()) { openLock(); return false; }
  var id = 'file:' + f.name + ':' + f.size;
  if (dzAllowedFiles[id]) return true;
  chrome.runtime.sendMessage({ type: 'naghma-use-song', id: id }, function (r) {
    if (chrome.runtime.lastError) return;
    if (r && r.ok) { dzAllowedFiles[id] = 1; refreshLic(); cb(); } else openLock(r && r.reason);
  });
  return false;
};
window.__dzGateDownload = function (cb) {
  if (LIC.plan === 'pro') return true;
  if (dzDownloadPass) { dzDownloadPass = false; return true; }
  chrome.runtime.sendMessage({ type: 'naghma-use-download' }, function (r) {
    if (chrome.runtime.lastError) return;
    if (r && r.ok) { dzDownloadPass = true; refreshLic(); cb(); } else openLock(r && r.reason);
  });
  return false;
};
function closeLock() { el$('lock').classList.add('hidden'); }
function licMsg(t, ok) { var m = el$('licmsg'); m.textContent = t; m.className = 'licmsg ' + (ok ? 'ok' : 'err'); }
function inLock(e) { return e.target.closest && (e.target.closest('#lock') || e.target.closest('#planTag') || e.target.closest('#unlock')); }
document.addEventListener('click', function (e) {
  if (e.target.closest && (e.target.closest('#planTag') || e.target.closest('#unlock'))) { e.preventDefault(); openLock(); return; }
  if (isPro() || inLock(e)) return;
  if (e.target.closest && (e.target.closest('#drop') || e.target.closest('#player button') || e.target.closest('#wave'))) { e.preventDefault(); e.stopImmediatePropagation(); openLock(); }
}, true);
['pointerdown', 'input'].forEach(function (ev) {
  document.addEventListener(ev, function (e) {
    if (isPro() || inLock(e)) return;
    if (e.target.closest && e.target.closest('#player')) { e.preventDefault(); e.stopImmediatePropagation(); if (ev === 'pointerdown' && e.target.tagName === 'CANVAS' && e.pointerType !== 'touch') openLock(); }
  }, true);
});
['dragover', 'drop'].forEach(function (ev) {
  document.addEventListener(ev, function (e) { if (!isPro()) { e.preventDefault(); e.stopImmediatePropagation(); if (ev === 'drop') openLock(); } }, true);
});
document.addEventListener('keydown', function (e) { if (!isPro() && !inLock(e)) { e.stopImmediatePropagation(); } }, true);
el$('lockclose').addEventListener('click', closeLock);
el$('activate').addEventListener('click', function () {
  var key = el$('lickey').value.trim();
  if (!key) return licMsg(DZ.T('اكتب مفتاح الترخيص أولاً', 'Enter your license key first'));
  licMsg(DZ.T('جارٍ التحقق…', 'Checking…'), true);
  chrome.runtime.sendMessage({ type: 'naghma-activate', key: key }, function (r) {
    if (chrome.runtime.lastError || !r) return licMsg(DZ.T('حدث خطأ، حاول مرة أخرى', 'Something went wrong, please try again'));
    if (r.ok) { licMsg(DZ.T('تم التفعيل ✓ شكراً لك', 'Activated ✓ Thank you!'), true); el$('lickey').value = ''; refreshLic(); setTimeout(closeLock, 1200); }
    else licMsg(DZ.ar ? (r.msg || 'المفتاح غير صحيح') : (r.msgEn || 'Invalid license key'));
  });
});
renderPlan();
refreshLic();
setInterval(refreshLic, 10 * 60 * 1000);

(function(){
'use strict';

/* ================= محرك تغيير السرعة والطبقة (WSOLA + إعادة أخذ العينات) ================= */
function Stretcher(chans, sr){
  this.ch = chans; this.nc = chans.length; this.len = chans[0].length; this.sr = sr;
  var N = Math.round(0.064 * sr); if (N % 2) N++;
  this.N = N; this.H = N / 2;
  this.win = new Float32Array(N);
  for (var n = 0; n < N; n++) this.win[n] = 0.5 - 0.5 * Math.cos(2 * Math.PI * n / N);
  this.D = Math.round(0.012 * sr);
  if (this.nc === 1) this.mono = chans[0];
  else { var m = new Float32Array(this.len), a = chans[0], b = chans[1];
    for (var i = 0; i < this.len; i++) m[i] = 0.5 * (a[i] + b[i]); this.mono = m; }
  this.tail = []; for (var c = 0; c < this.nc; c++) this.tail.push(new Float32Array(this.H));
  this.L = Math.min(256, Math.floor(this.H / 4));
  this.ref = new Float32Array(this.L);
  this.nom = 0; this.prevP = null;
}
Stretcher.prototype.seek = function(pos){ this.nom = Math.max(0, Math.min(this.len - 1, pos)); this.prevP = null; };
Stretcher.prototype.read = function(c, x){
  var i = Math.floor(x); if (i < 0 || i + 1 >= this.len) return 0;
  var f = x - i; return c[i] + (c[i + 1] - c[i]) * f;
};
Stretcher.prototype.search = function(nominal, q, ratio){
  var mono = this.mono, L = this.L, ref = this.ref, st = 4 * ratio, i;
  for (i = 0; i < L; i++) ref[i] = mono[Math.round(q + i * st)] || 0;
  var best = nominal, bestScore = -Infinity, D = this.D;
  function score(base){
    var s = 0, e = 0, v;
    for (var k = 0; k < L; k++){ v = mono[(base + k * st) | 0] || 0; s += ref[k] * v; e += v * v; }
    return s / Math.sqrt(e + 1e-9);
  }
  var d, sc;
  for (d = -D; d <= D; d += 3){ sc = score(nominal + d); if (sc > bestScore){ bestScore = sc; best = nominal + d; } }
  var c0 = best;
  for (d = -2; d <= 2; d++){ if (!d) continue; sc = score(c0 + d); if (sc > bestScore){ bestScore = sc; best = c0 + d; } }
  return best;
};
/* يُنتج H عيّنة لكل قناة */
Stretcher.prototype.hop = function(speed, ratio, outs){
  var H = this.H, N = this.N, win = this.win, p;
  if (this.prevP === null) p = this.nom;
  else p = this.search(this.nom, this.prevP + H * ratio, ratio);
  for (var c = 0; c < this.nc; c++){
    var src = this.ch[c], tail = this.tail[c], out = outs[c], n;
    for (n = 0; n < H; n++) out[n] = tail[n] + this.read(src, p + n * ratio) * win[n];
    for (n = H; n < N; n++) tail[n - H] = this.read(src, p + n * ratio) * win[n];
  }
  this.prevP = p;
  this.nom += H * speed;
};

/* ================= الحالة ================= */
var S = { speed: 1, cents: 0, a: null, b: null, playing: false };
var ctx = null, node = null, st = null, buf = null, fileName = '';
var fifo = [], fifoPos = 0, fifoLen = 0, hopOut = [];
var $ = function(id){ return document.getElementById(id); };

function ratio(){ return Math.pow(2, S.cents / 1200); }
function fmt(t){ if (t == null || !isFinite(t)) return '—'; t = Math.max(0, t); var m = Math.floor(t / 60), s = Math.floor(t % 60); return m + ':' + (s < 10 ? '0' : '') + s; }
function curTime(){ return st ? st.nom / buf.sampleRate : 0; }

function resetFifo(){ fifoPos = 0; fifoLen = 0; }

function ensureNode(){
  if (node) return;
  node = ctx.createScriptProcessor(4096, 1, 2);
  node.onaudioprocess = function(e){
    var o0 = e.outputBuffer.getChannelData(0), o1 = e.outputBuffer.getChannelData(1), F = o0.length;
    if (!S.playing || !st){ o0.fill(0); o1.fill(0); return; }
    var sr = buf.sampleRate, r = ratio();
    for (var i = 0; i < F; i++){
      if (fifoPos >= fifoLen){
        if (S.a != null && S.b != null && st.nom >= S.b * sr) st.seek(S.a * sr);
        if (st.nom >= st.len){ st.seek(0); if (S.repeatAll) continue; S.playing = false; o0.fill(0, i); o1.fill(0, i); requestAnimationFrame(syncPlayBtn); return; } // تكرار الأغنية كاملة
        st.hop(S.speed, r, hopOut);
        fifo = hopOut; fifoPos = 0; fifoLen = st.H;
      }
      o0[i] = fifo[0][fifoPos];
      o1[i] = fifo[st.nc > 1 ? 1 : 0][fifoPos];
      fifoPos++;
    }
  };
  node.connect(ctx.destination);
}

/* ================= تحميل الملف ================= */
function loadFile(f){
  if (window.dzTabDefault) window.dzTabDefault();
  if (!f) return;
  if (window.__dzGateFile && !window.__dzGateFile(f, function(){ loadFile(f); })) return;
  fileName = f.name.replace(/\.[^.]+$/, '');
  $('fname').textContent = DZ.T('جارٍ القراءة… ', 'Reading… ') + f.name;
  $('player').classList.remove('hidden'); document.body.classList.add('hasfile');
  if (!ctx){ var AC = window.AudioContext || window.webkitAudioContext; ctx = new AC(); }
  var rd = new FileReader();
  rd.onload = function(){
    var done = function(b){
      buf = b; S.playing = false; S.a = S.b = null;
      var chans = []; for (var c = 0; c < Math.min(2, b.numberOfChannels); c++) chans.push(b.getChannelData(c));
      st = new Stretcher(chans, b.sampleRate);
      hopOut = chans.map(function(){ return new Float32Array(st.H); });
      resetFifo();
      $('fname').textContent = f.name;
      setTimeout(function(){ if (window.dzFit) window.dzFit(); }, 50);
      $('tdur').textContent = fmt(b.duration);
      computePeaks(); ensureNode(); render(); draw();
      if (DZ_TUNE) detectTune(chans, b.sampleRate); else { TU.target = null; renderTune(); } detectTempo(chans, b.sampleRate);
    };
    var fail = function(){ $('fname').textContent = DZ.T('تعذّرت قراءة الملف — جرّب صيغة أخرى (MP3 أو WAV)', 'Couldn’t read this file — try another format (MP3 or WAV)'); };
    try { var p = ctx.decodeAudioData(rd.result, done, fail); if (p && p.catch) p.catch(fail); } catch (e) { fail(); }
  };
  rd.readAsArrayBuffer(f);
}
$('drop').addEventListener('click', function(){ $('file').click(); });
$('file').addEventListener('change', function(){ loadFile(this.files[0]); this.value = ''; });
['dragenter','dragover'].forEach(function(ev){ $('drop').addEventListener(ev, function(e){ e.preventDefault(); this.classList.add('over'); }); });
['dragleave','drop'].forEach(function(ev){ $('drop').addEventListener(ev, function(e){ e.preventDefault(); this.classList.remove('over'); }); });
$('drop').addEventListener('drop', function(e){ loadFile(e.dataTransfer.files[0]); });

/* ================= الموجة ================= */
var peaks = null, cv = $('wave'), g = cv.getContext('2d');
function computePeaks(){
  var W = 600, d = buf.getChannelData(0), step = Math.floor(d.length / W) || 1;
  peaks = new Float32Array(W);
  for (var x = 0; x < W; x++){
    var mx = 0, s = x * step, e = Math.min(d.length, s + step);
    for (var i = s; i < e; i += 8){ var v = Math.abs(d[i]); if (v > mx) mx = v; }
    peaks[x] = mx;
  }
  var top = 0; for (x = 0; x < W; x++) if (peaks[x] > top) top = peaks[x];
  if (top > 0) for (x = 0; x < W; x++) peaks[x] /= top;
}
function css(v){ return getComputedStyle(document.documentElement).getPropertyValue(v).trim(); }
function draw(){
  if (!buf) return;
  var dpr = window.devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight;
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)){ cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); } // العرض أو الارتفاع (التصغير التلقائي يغيّر الارتفاع)
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
  var dur = buf.duration, px = function(t){ return t / dur * w; };
  if (S.a != null){ var bx = S.b != null ? px(S.b) : px(curTime()); g.fillStyle = css('--loop'); g.fillRect(px(S.a), 0, Math.max(2, bx - px(S.a)), h); }
  var pos = px(curTime()), n = peaks.length, bw = w / n, cw = css('--wave'), cp = css('--played');
  for (var i = 0; i < n; i++){
    var x = i * bw, a = Math.max(1, peaks[i] * (h / 2 - 4));
    g.fillStyle = x < pos ? cp : cw;
    g.fillRect(x, h / 2 - a, Math.max(1, bw - 0.5), a * 2);
  }
  g.fillStyle = css('--fg'); g.fillRect(pos - 1, 0, 2, h);
  if (S.a != null){ g.fillStyle = css('--accent'); g.fillRect(px(S.a) - 1, 0, 2, h); }
  if (S.b != null){ g.fillStyle = css('--accent'); g.fillRect(px(S.b) - 1, 0, 2, h); }
  $('tcur').textContent = fmt(curTime());
}
function seekTo(t){ if (!st) return; st.seek(t * buf.sampleRate); resetFifo(); draw(); }
function seekToX(x){ var r = cv.getBoundingClientRect(); seekTo(Math.max(0, Math.min(1, (x - r.left) / r.width)) * buf.duration); }
window.__dzWave = { el: cv, has: function(){ return !!buf; }, seekX: seekToX }; // لقسم اللمس في آخر الملف
cv.addEventListener('pointerdown', function(e){
  if (!buf || e.pointerType === 'touch') return;   // اللمس: الانتقال بنقرة أو بسحب أفقي فقط (انظر قسم اللمس في آخر الملف)
  seekToX(e.clientX);
});
(function loop(){ if (S.playing) draw(); requestAnimationFrame(loop); })();
window.addEventListener('resize', draw);
try { new ResizeObserver(function(){ draw(); }).observe(cv); } catch (e) {} // أي تغيّر في حجم الموجة (التصغير التلقائي مثلاً) يعيد رسمها

/* ================= التحكم ================= */
var IC_PLAY = '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>', IC_PAUSE = '<svg viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/></svg>';
var focusOn = false;   /* تطبيق أندرويد: نطلب تركيز الصوت فيتوقف أي تطبيق آخر يشغّل أغنية */
function syncFocus(){
  if (focusOn === S.playing) return; focusOn = S.playing;
  try { if (window.NaghmaApp && NaghmaApp.audioFocus) NaghmaApp.audioFocus(S.playing); } catch (e) {}
}
window.dzFocusLost = function(){ if (S.playing && st){ S.playing = false; resetFifo(); st.prevP = null; focusOn = false; syncPlayBtn(); } }; // تطبيق آخر بدأ التشغيل أو مكالمة
function syncPlayBtn(){ $('play').innerHTML = S.playing ? IC_PAUSE : IC_PLAY; draw(); syncFocus(); }
function togglePlay(){
  if (!st) return;
  if (ctx.state !== 'running') ctx.resume();
  S.playing = !S.playing; resetFifo(); st.prevP = null; syncPlayBtn();
}
$('play').addEventListener('click', togglePlay);
$('back').addEventListener('click', function(){ seekTo(curTime() - 5); });
$('repeat').addEventListener('click', function(){ S.repeatAll = !S.repeatAll; this.classList.toggle('on', S.repeatAll); this.title = S.repeatAll ? DZ.T('تكرار الأغنية: مفعّل', 'Repeat song: on') : DZ.T('تكرار الأغنية', 'Repeat song'); });
$('restart').addEventListener('click', function(){ seekTo(S.a != null && S.b != null ? S.a : 0); }); // من البداية (أو بداية المقطع المكرر)
$('fwd').addEventListener('click', function(){ seekTo(curTime() + 5); });
$('stop').addEventListener('click', function(){ if (!st) return; if (S.playing){ S.playing = false; resetFifo(); st.prevP = null; } seekTo(S.a != null && S.b != null ? S.a : 0); syncPlayBtn(); }); // إيقاف ورجوع للبداية

function setCents(c){ S.cents = Math.max(-1200, Math.min(1200, c)); render(); }
$('pslider').addEventListener('input', function(){
  lastPitchBtn = null; if (DZ_TUNE) TU.target = null;
  var v = parseInt(this.value, 10);
  if (TU.status === 'ok' && TU.res) v -= TU.res.cents; // الشريط بالنسبة للعالمي
  setCents(v);
});
document.querySelectorAll('[data-step]').forEach(function(b){
  b.addEventListener('click', function(){ if (DZ_TUNE) TU.target = null; setCents(S.cents + parseInt(b.dataset.step, 10)); });
});
function setSpeed(s){ S.speed = Math.max(0.5, Math.min(1.5, Math.round(s * 10000) / 10000)); render(); }
/* ================= سرعة الأغنية ================= */
var TE = { status: 'idle', res: null };
var teJob = 0; // رقم التحليل الحالي: نتجاهل نتيجة ملف قديم إذا فُتح ملف جديد أثناء التحليل
function detectTempo(chans, sr){
  var job = ++teJob;
  TE.status = 'listen'; TE.res = null; render();
  setTimeout(function(){
    if (job !== teJob) return;
    var fin = function(r){ if (job !== teJob) return; if (r && r.ok){ TE.res = r; TE.status = 'ok'; } else TE.status = 'fail'; render(); };
    try {
      if (DZTempo.analyzeChannelsAsync) DZTempo.analyzeChannelsAsync(chans, sr, fin); // عدة مقاطع موزعة على الأغنية
      else fin(DZTempo.analyzeChannels(chans, sr));
    } catch (e) { fin(null); }
  }, 1500);
}
function bpmStep(d){
  if (TE.status === 'ok'){ var b = TE.res.bpm; return setSpeed((Math.round(b * S.speed) + d) / b); }
  setSpeed(S.speed + d * 0.01);
}
document.querySelectorAll('[data-c]').forEach(function(b){
  b.addEventListener('click', function(){ var d = +b.dataset.c; TU.target = null; setCents(d); }); // كل زر يضبط الطبقة مباشرة من الأصل
});
$('speed').addEventListener('input', function(){ var v = +this.value; if (TE.status === 'ok') v = v / TE.res.bpm; setSpeed(v); });
$('sminus').addEventListener('click', function(){ bpmStep(-1); });
$('splus').addEventListener('click', function(){ bpmStep(1); });

$('resetall').addEventListener('click', function(){ TU.target = null; lastPitchBtn = null; S.cents = 0; setSpeed(1); });

$('la').addEventListener('click', function(){ S.a = curTime(); if (S.b != null && S.b <= S.a) S.b = null; render(); draw(); });
$('lb').addEventListener('click', function(){ var t = curTime(); if (t > (S.a || 0)){ if (S.a == null) S.a = 0; S.b = t; seekTo(S.a); } render(); draw(); });
$('lc').addEventListener('click', function(){ S.a = S.b = null; render(); draw(); });

function arNum(n){ return String(n); } // الأرقام الإنجليزية في كل الواجهات
/* «مقارنةً بالأصلية»: اسم النقلة إذا طابقت خياراً في القائمة، وإلا الفرق بالسنت */
/* السرعة نسبةً إلى الأصل حين تتعذر معرفة رقمها: «أبطأ 10%» / «أسرع 5%» */
function relSpeed(x){
  var p = Math.round((x - 1) * 100);
  if (!p) return DZ.T('الأصلية', 'Original');
  return p < 0 ? DZ.T('أبطأ ', '') + '\u2066' + (-p) + '%\u2069' + DZ.T('', ' slower') : DZ.T('أسرع ', '') + '\u2066' + p + '%\u2069' + DZ.T('', ' faster');
}
function cmpLabel(c){
  if (c === 0) return DZ.T('بدون تغيير', 'No change');
  if (DZTune.TARGETS.indexOf(c) >= 0) return DZTune.name(c, DZ.ar);
  return (c > 0 ? '+ ' : '− ') + Math.abs(c) + DZ.T(' سنت', ' cents');
}
function pitchLabel(c){
  if (!DZ.ar){
    if (c === 0) return 'Original';
    var st = c / 100, sg = c > 0 ? '+' : '−';
    return sg + Math.abs(st).toFixed(Math.abs(c) % 100 ? 2 : 0).replace(/\.?0+$/, '') + (Math.abs(c) === 100 ? ' semitone' : ' semitones') + '  (' + (c > 0 ? '+' : '-') + Math.abs(c) + ' cents)';
  }
  if (c === 0) return 'الأصلية';
  var sign = c > 0 ? '+' : '−', a = Math.abs(c);
  var q = Math.floor(a / 50), rest = a - q * 50, tones = Math.floor(q / 4), qq = q % 4;
  var qqTxt = ['', 'ربع', 'نصف', 'ثلاثة أرباع'][qq], txt;
  if (!tones) txt = qq ? qqTxt + ' تون' : '';
  else txt = (tones === 1 ? 'تون' : tones === 2 ? 'تونان' : tones + ' تونات') + (qq ? ' و' + qqTxt : '');
  if (rest) txt += (txt ? ' و' : '') + rest + ' سنت';
  return sign + ' ' + txt;
}
/* ================= دوزان الأغنية =================
   متوقف حالياً: أرباع الأصوات في المقامات العربية تربك التحديد، فنكتفي بتغيير الطبقة نسبةً إلى الأصل */
var DZ_TUNE = false;
if (!DZ_TUNE) { var tl0 = document.getElementById('tuneval'); tl0 = tl0 && tl0.closest('.tl'); if (tl0) tl0.hidden = true; } // نُبقي قائمة الطبقات فقط
var TU = { status: 'idle', res: null, target: null }; // target: الطبقة المختارة من القائمة
function detectTune(chans, sr){
  TU.status = 'listen'; TU.res = null; TU.target = null; buildTuneOptions(); renderTune();
  setTimeout(function(){
    var r = null;
    try { r = DZTune.analyzeChannels(chans, sr); } catch (e) {}
    if (r && r.ok){ TU.res = r; TU.status = 'ok'; } else TU.status = 'fail';
    buildTuneOptions(); render();
  }, 1200); // نترك «جارٍ التحديد…» ظاهرة لحظة حتى يرى المستخدم أن التحديد يحدث
}
function buildTuneOptions(){
  var sel = $('tunesel'); sel.textContent = '';
  var ph = document.createElement('option'); ph.value = ''; ph.disabled = true; ph.textContent = DZ_TUNE ? DZ.T('اختر دوزانًا محددًا…', 'Choose a tuning…') : '—'; sel.appendChild(ph);
  var org = TU && TU.status === 'ok' && TU.res ? TU.res.cents : null;
  DZTune.TARGETS.forEach(function(t){
    if (t !== null && org !== null && Math.abs(t - org) <= 5) return; // الطبقة الأصلية مكتوبة بالأعلى، فلا نكررها
    var o = document.createElement('option');
    if (t === null){ o.disabled = true; o.textContent = '─────'; }
    else { o.value = String(t); o.textContent = DZ_TUNE ? DZTune.optionLabel(t, DZ.ar) : DZTune.shiftOptionLabel(t, DZ.ar); }
    sel.appendChild(o);
  });
}
function renderTune(){
  if (!TU) return;
  var v = $('tuneval'), sel = $('tunesel');
  if (!DZ_TUNE){                                   // القائمة تغيّر الطبقة من الأصل مباشرة (عالمي = بلا تغيير)
    sel.disabled = false;
    /* القائمة تعرض الطبقة الحالية: «الأصلية» أو النقلة المطابقة، وإلا «—» إذا ضُبطت بالأزرار */
    sel.value = TU.target !== null ? String(TU.target) : '0'; // القائمة لا تتغير إلا باختيار المستخدم
    if (typeof dzSel !== 'undefined' && dzSel) dzSel.sync();
    return;
  }
  sel.disabled = TU.status !== 'ok';
  if (TU.status === 'ok'){
    var org = TU.res.cents, cur = org + S.cents, std = Math.abs(org) <= 5;
    v.className = 'tv'; v.textContent = '';
    var h = document.createElement('bdi'); h.className = 'hz'; h.textContent = DZTune.hz(org) + DZ.T(' هرتز', ' Hz'); v.appendChild(h);
    if (TU.target !== null && S.cents !== TU.target - org) TU.target = null;
    sel.value = TU.target !== null ? String(TU.target) : '';
  } else {
    if (sel.options[0]) sel.options[0].textContent = TU.status === 'fail' ? DZ.T('غير متاحة: تعذّر تحديد الطبقة', 'Unavailable: pitch not detected') : DZ.T('تعمل بعد تحديد طبقة الأغنية', 'Available once the pitch is detected');
    sel.value = ''; v.className = 'tv dim';
    v.textContent = TU.status === 'listen' ? DZ.T('🎧 جارٍ التحديد…', '🎧 Detecting…')
      : TU.status === 'fail' ? DZ.T('تعذّر التحديد', 'Couldn’t detect') : DZ.T('افتح أغنية لتحديد دوزانها', 'Open a song to detect its tuning');
  }
  if (typeof dzSel !== 'undefined' && dzSel) dzSel.sync();
}
/* قائمة منسدلة مرسومة بالصفحة نفسها بدل قائمة النظام، حتى تتبع المظهر الداكن/الفاتح في التطبيق */
var dzSel = (function(){
  var sel = $('tunesel'), btn = document.createElement('button'), sheet = null;
  btn.type = 'button'; btn.className = 'dsel'; btn.setAttribute('data-dz-skip', '');
  btn.innerHTML = '<span class="dsel-t"></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  sel.parentNode.insertBefore(btn, sel); sel.style.display = 'none';
  function sync(){
    var o = sel.options[sel.selectedIndex] || sel.options[0];
    btn.querySelector('.dsel-t').textContent = o ? o.textContent : '';
    btn.disabled = sel.disabled; btn.classList.toggle('ph', !sel.value);
  }
  function close(){ if (sheet){ sheet.remove(); sheet = null; } }
  btn.addEventListener('click', function(){
    if (sel.disabled) return;
    close();
    sheet = document.createElement('div'); sheet.className = 'dsheet';
    var box = document.createElement('div'); box.className = 'dsheet-box'; sheet.appendChild(box);
    var hd = document.createElement('div'); hd.className = 'dsheet-h'; hd.textContent = DZ.T('ارفع أو اخفض الطبقة الأصلية', 'Raise or lower the original pitch'); box.appendChild(hd);
    Array.prototype.forEach.call(sel.options, function(o, i){
      if (i === 0 && o.disabled) return;                          // عنوان القائمة
      if (o.disabled){ var hr = document.createElement('div'); hr.className = 'dsheet-sep'; box.appendChild(hr); return; }
      var it = document.createElement('button'); it.type = 'button'; it.className = 'dsheet-i' + (o.value === sel.value ? ' on' : '');
      it.textContent = o.textContent; it.setAttribute('data-dz-skip', '');
      it.addEventListener('click', function(){ sel.value = o.value; close(); sync(); sel.dispatchEvent(new Event('change', { bubbles: true })); });
      box.appendChild(it);
    });
    sheet.addEventListener('click', function(e){ if (e.target === sheet) close(); });
    document.body.appendChild(sheet);
  });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape') close(); });
  new MutationObserver(sync).observe(sel, { childList: true, subtree: true, characterData: true, attributes: true });
  return { sync: sync };
})();
buildTuneOptions(); renderTune();
$('tunesel').addEventListener('change', function(){
  var t = parseInt(this.value, 10);
  if (isNaN(t)) return;
  if (!DZ_TUNE){ lastPitchBtn = null; TU.target = t; setCents(t); return; }
  if (TU.status !== 'ok') return;
  lastPitchBtn = null; TU.target = t; setCents(t - TU.res.cents);
});
if (DZ.onChange) DZ.onChange(function(){ buildTuneOptions(); renderTune(); });

function render(){
  renderTune();
  if (TU && TU.status === 'ok' && TU.res){
    var cur = TU.res.cents + S.cents;
    $('pv').textContent = (DZ.ar ? '\u2067' : '\u2066') + DZTune.hz(cur) + DZ.T(' هرتز', ' Hz') + ' · ' + DZTune.name(cur, DZ.ar) + '\u2069';
    $('pslider').value = Math.max(-600, Math.min(600, cur));
  } else {
    $('pv').textContent = cmpLabel(S.cents);
    $('pslider').value = S.cents;
  }
  var sp = $('speed'), tv = $('tempoval');
  if (TE && TE.status === 'ok'){
    var bpm = TE.res.bpm;
    sp.min = Math.round(bpm * 0.5); sp.max = Math.round(bpm * 1.5); sp.step = 1; sp.value = Math.round(bpm * S.speed);
    $('sv').textContent = String(Math.round(bpm * S.speed));
    tv.className = 'tv hz'; tv.textContent = String(bpm);
  } else {
    sp.min = 0.5; sp.max = 1.5; sp.step = 0.01; sp.value = S.speed;
    $('sv').textContent = relSpeed(S.speed);
    tv.className = 'tv dim';
    tv.textContent = !TE || TE.status === 'idle' ? DZ.T('افتح أغنية لتحديد سرعتها', 'Open a song to detect its tempo') : TE.status === 'listen' ? DZ.T('🎧 جارٍ التحديد…', '🎧 Detecting…') : DZ.T('تعذّر التحديد', 'Couldn’t detect');
  }
  var fromList = TU && TU.target !== null; // عند الاختيار من القائمة تبقى الأزرار مطفأة
  document.querySelectorAll('[data-c]').forEach(function(b){ var v = +b.dataset.c; b.classList.remove('on'); });
  $('lv').textContent = (S.a != null && S.b != null) ? DZ.T('يتكرر ', 'Looping ') + fmt(S.a) + ' ← ' + fmt(S.b) : DZ.T('متوقف', 'Off');
  $('la').classList.toggle('on', S.a != null); $('lb').classList.toggle('on', S.b != null);
  $('lat').textContent = S.a != null ? fmt(S.a) : '—';
  $('lbt').textContent = S.b != null ? fmt(S.b) : '—';
}

document.addEventListener('keydown', function(e){
  if (!st || e.target.tagName === 'INPUT' && e.target.type !== 'range') return;
  if (e.code === 'Space'){ e.preventDefault(); togglePlay(); }
  else if (e.key === 'ArrowUp'){ e.preventDefault(); setCents(S.cents + 100); }
  else if (e.key === 'ArrowDown'){ e.preventDefault(); setCents(S.cents - 100); }
  else if (e.key === 'ArrowRight'){ e.preventDefault(); seekTo(curTime() + 5); }
  else if (e.key === 'ArrowLeft'){ e.preventDefault(); seekTo(curTime() - 5); }
});

/* ================= التصدير WAV ================= */
function encodeWav(chs, sr){
  var nc = chs.length, n = chs[0].length, bps = 2, data = n * nc * bps;
  var ab = new ArrayBuffer(44 + data), v = new DataView(ab), o = 0;
  function str(s){ for (var i = 0; i < s.length; i++) v.setUint8(o++, s.charCodeAt(i)); }
  str('RIFF'); v.setUint32(o, 36 + data, true); o += 4; str('WAVE'); str('fmt ');
  v.setUint32(o, 16, true); o += 4; v.setUint16(o, 1, true); o += 2; v.setUint16(o, nc, true); o += 2;
  v.setUint32(o, sr, true); o += 4; v.setUint32(o, sr * nc * bps, true); o += 4; v.setUint16(o, nc * bps, true); o += 2; v.setUint16(o, 16, true); o += 2;
  str('data'); v.setUint32(o, data, true); o += 4;
  for (var i = 0; i < n; i++) for (var c = 0; c < nc; c++){
    var s = Math.max(-1, Math.min(1, chs[c][i])); v.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true); o += 2;
  }
  return new Blob([ab], { type: 'audio/wav' });
}
function processRange(startSec, endSec, speed, cents, onProgress, onDone){
  var sr = buf.sampleRate, chans = [];
  for (var c = 0; c < Math.min(2, buf.numberOfChannels); c++) chans.push(buf.getChannelData(c));
  var x = new Stretcher(chans, sr), r = Math.pow(2, cents / 1200);
  var start = Math.floor(startSec * sr), end = Math.floor(endSec * sr);
  x.seek(start);
  var est = Math.ceil((end - start) / speed) + x.N * 2;
  var out = chans.map(function(){ return new Float32Array(est); }), w = 0;
  var tmp = chans.map(function(){ return new Float32Array(x.H); });
  (function step(){
    var t0 = performance.now();
    while (x.nom < end && performance.now() - t0 < 30){
      x.hop(speed, r, tmp);
      var k = Math.min(x.H, est - w);
      for (var c = 0; c < out.length; c++) out[c].set(tmp[c].subarray(0, k), w);
      w += k;
    }
    onProgress(Math.min(1, (x.nom - start) / (end - start)));
    if (x.nom < end && w < est) setTimeout(step, 0);
    else onDone(out.map(function(a){ return a.subarray(0, w); }), sr);
  })();
}
window.__naghmaProcess_unused = function(chans, sr, speed, cents){ /* للاختبار */
  var x = new Stretcher(chans, sr), r = Math.pow(2, cents / 1200), res = [], tmp = chans.map(function(){ return new Float32Array(x.H); });
  while (x.nom < x.len){ x.hop(speed, r, tmp); res.push(Float32Array.from(tmp[0])); }
  var tot = new Float32Array(res.length * x.H); res.forEach(function(a, i){ tot.set(a, i * x.H); }); return tot;
};
/* ---------- MP3 ---------- */
function toI16(f){ var o = new Int16Array(f.length); for (var i = 0; i < f.length; i++){ var v = Math.max(-1, Math.min(1, f[i])); o[i] = v < 0 ? v * 0x8000 : v * 0x7fff; } return o; }
function encodeMp3(chs, sr, onProg, done){
  var nc = Math.min(2, chs.length), enc = new lamejs.Mp3Encoder(nc, sr, 192);
  var L = toI16(chs[0]), R = nc > 1 ? toI16(chs[1]) : null, n = L.length, pos = 0, blk = 1152 * 40, parts = [];
  (function step(){
    var t0 = performance.now();
    while (pos < n && performance.now() - t0 < 30){
      var e = Math.min(n, pos + blk), d = nc > 1 ? enc.encodeBuffer(L.subarray(pos, e), R.subarray(pos, e)) : enc.encodeBuffer(L.subarray(pos, e));
      if (d.length) parts.push(new Uint8Array(d)); pos = e;
    }
    onProg(pos / n);
    if (pos < n) setTimeout(step, 0);
    else { var f = enc.flush(); if (f.length) parts.push(new Uint8Array(f)); done(new Blob(parts, { type: 'audio/mpeg' })); }
  })();
}
/* ---------- M4A (AAC داخل MP4) ---------- */
var AAC = 'mp4a.40.2';
function m4aSupported(sr, nc){
  if (!window.AudioEncoder || !window.Mp4Muxer) return Promise.resolve(false);
  return AudioEncoder.isConfigSupported({ codec: AAC, sampleRate: sr, numberOfChannels: nc, bitrate: 192000 })
    .then(function(r){ return !!(r && r.supported); }).catch(function(){ return false; });
}
function encodeM4a(chs, sr, onProg, done, fail){
  var nc = Math.min(2, chs.length), n = chs[0].length;
  var muxer = new Mp4Muxer.Muxer({ target: new Mp4Muxer.ArrayBufferTarget(), audio: { codec: 'aac', sampleRate: sr, numberOfChannels: nc }, fastStart: 'in-memory' });
  var failed = false;
  var enc = new AudioEncoder({ output: function(chunk, meta){ muxer.addAudioChunk(chunk, meta); }, error: function(e){ failed = true; fail(e); } });
  enc.configure({ codec: AAC, sampleRate: sr, numberOfChannels: nc, bitrate: 192000 });
  var pos = 0, blk = 4096;
  (function step(){
    if (failed) return;
    var t0 = performance.now();
    while (pos < n && performance.now() - t0 < 30){
      var e = Math.min(n, pos + blk), len = e - pos, data = new Float32Array(len * nc);
      for (var c = 0; c < nc; c++) data.set(chs[c].subarray(pos, e), c * len);
      var ad = new AudioData({ format: 'f32-planar', sampleRate: sr, numberOfFrames: len, numberOfChannels: nc, timestamp: Math.round(pos / sr * 1e6), data: data });
      enc.encode(ad); ad.close(); pos = e;
    }
    onProg(pos / n);
    if (pos < n) setTimeout(step, 0);
    else enc.flush().then(function(){ enc.close(); muxer.finalize(); done(new Blob([muxer.target.buffer], { type: 'audio/mp4' })); }).catch(function(e){ fail(e); });
  })();
}

var FMT = 'mp3';
var FMT_NOTE = {
  get mp3(){ return DZ.T('MP3: حجم صغير ويعمل على كل الأجهزة والبرامج.', 'MP3: small files that play on every device and app.'); },
  get m4a(){ return DZ.T('M4A (MP4): جودة أعلى من MP3 بنفس الحجم تقريباً، وتعمل على الآيفون والأندرويد وواتساب.', 'M4A (MP4): better quality than MP3 at about the same size; works on iPhone, Android and WhatsApp.'); },
  get wav(){ return DZ.T('WAV: بدون ضغط وأعلى جودة، لكن حجمه كبير (حوالي 10 ميجا لكل دقيقة).', 'WAV: uncompressed, best quality, but large (about 10 MB per minute).'); }
};
function renderFmt(){
  document.querySelectorAll('.fmt').forEach(function(b){ b.classList.toggle('on', b.dataset.fmt === FMT); });
  $('fmtnote').textContent = (DZ.ar ? '\u200f' : '') + FMT_NOTE[FMT];
}
document.querySelectorAll('.fmt').forEach(function(b){ b.addEventListener('click', function(){ FMT = b.dataset.fmt; renderFmt(); }); });
renderFmt();
window.__dzRender = function(){ render(); renderFmt(); };

function download(blob, ext){
  /* داخل تطبيق أندرويد: الحفظ في التنزيلات عبر التطبيق */
  if (window.NaghmaApp){
    var tag0 = (S.cents ? (S.cents > 0 ? '+' : '') + S.cents + 'c' : '0c') + '_' + S.speed.toFixed(2) + 'x';
    var rd = new FileReader();
    var fname = fileName + '_' + tag0 + '.' + ext;
    rd.onload = function(){
      var b64 = String(rd.result).split(',')[1] || '';
      var where = NaghmaApp.saveFile(b64, fname, blob.type || 'application/octet-stream');
      if (where) showSaved(fname);
    };
    rd.readAsDataURL(blob);
    return;
  }
  var a = document.createElement('a');
  var tag = (S.cents ? (S.cents > 0 ? '+' : '') + S.cents + 'c' : '0c') + '_' + S.speed.toFixed(2) + 'x';
  a.href = URL.createObjectURL(blob); a.download = fileName + '_' + tag + '.' + ext;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function(){ URL.revokeObjectURL(a.href); }, 10000);
}
$('exp').addEventListener('click', function(){
  if (!buf) return;
  var self = this;
  if (window.__dzGateDownload && !window.__dzGateDownload(function(){ self.click(); })) return;
  var btn = this, prog = $('prog'), bar = prog.firstElementChild, fmt = FMT, note = $('expnote');
  var s = (S.a != null && S.b != null) ? S.a : 0, e = (S.a != null && S.b != null) ? S.b : buf.duration;
  var split = fmt === 'wav' ? 1 : 0.6;
  function setP(p){ bar.style.width = (p * 100).toFixed(1) + '%'; }
  function finish(msg){ btn.disabled = false; setTimeout(function(){ prog.style.display = 'none'; }, 800); if (msg) note.textContent = msg; }
  function start(){
    btn.disabled = true; prog.style.display = 'block'; setP(0);
    note.textContent = DZ.T('جارٍ التجهيز…', 'Preparing…');
    processRange(s, e, S.speed, S.cents, function(p){ setP(p * split); }, function(chs, sr){
      if (fmt === 'wav'){ download(encodeWav(chs, sr), 'wav'); return finish(DZ.T('تم التنزيل ✓', 'Downloaded ✓')); }
      if (fmt === 'mp3'){ return encodeMp3(chs, sr, function(p){ setP(split + p * (1 - split)); }, function(b){ download(b, 'mp3'); finish(DZ.T('تم التنزيل ✓', 'Downloaded ✓')); }); }
      encodeM4a(chs, sr, function(p){ setP(split + p * (1 - split)); }, function(b){ download(b, 'm4a'); finish(DZ.T('تم التنزيل ✓', 'Downloaded ✓')); },
        function(){ finish(DZ.T('تعذّر إنشاء M4A في هذا المتصفح، جرّب MP3.', 'Couldn’t create M4A in this browser — try MP3.')); });
    });
  }
  if (fmt !== 'm4a') return start();
  m4aSupported(buf.sampleRate, Math.min(2, buf.numberOfChannels)).then(function(ok){
    if (ok) start(); else note.textContent = DZ.T('صيغة M4A غير مدعومة في هذا المتصفح، اختر MP3.', 'M4A isn’t supported in this browser — choose MP3.');
  });
});

render();
window.__naghmaLoadFile = loadFile;
})();
/* ---------- تكامل تطبيق أندرويد ---------- */
function showSaved(fname){
  var box = document.getElementById('savedBox');
  if (!box){
    box = document.createElement('div'); box.id = 'savedBox';
    box.style.cssText = 'margin-top:10px;padding:12px;border-radius:12px;background:var(--accent2);text-align:center';
    box.innerHTML = '<div id="savedMsg" style="font-weight:700;margin-bottom:8px"></div>' +
      '<div class="row"><button id="shareBtn" class="on">' + DZ.T('↗ مشاركة (واتساب وغيره)', '↗ Share (WhatsApp & more)') + '</button><button id="saveAsBtn">' + DZ.T('📁 حفظ في مكان آخر', '📁 Save elsewhere') + '</button></div>';
    document.getElementById('prog').parentNode.appendChild(box);
    document.getElementById('shareBtn').onclick = function(){ NaghmaApp.shareLast(); };
    document.getElementById('saveAsBtn').onclick = function(){ NaghmaApp.saveAsLast(box.dataset.name); };
  }
  box.dataset.name = fname;
  document.getElementById('savedMsg').textContent = DZ.T('✓ حُفظت في جهازك: التنزيلات ← Dozenha ← ', '✓ Saved on your device: Downloads → Dozenha → ') + fname;
  box.style.display = 'block';
}
(function(){
  var A = window.NaghmaApp; if (!A) return;
  var h = document.getElementById('home'); if (h) h.onclick = function(){ A.goHome(); };
  if (A.hasSharedFile()){
    var name = A.sharedFileName() || 'song';
    fetch('/shared').then(function(r){ return r.blob(); }).then(function(b){
      A.clearSharedFile();
      window.__naghmaLoadFile(new File([b], name, { type: b.type }));
    }).catch(function(){ A.toast(DZ.T('تعذّرت قراءة الملف', 'Couldn’t read the file')); });
  }
})();

/* ---------- اللغة ---------- */
(function(){
  function applyLang(){
    document.documentElement.lang = DZ.lang;
    document.documentElement.dir = DZ.dir();
    var b = document.getElementById('langbtn');
    if (b){ b.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" style="display:block"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><ellipse cx="12" cy="12" rx="4" ry="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3 12h18M4.5 7.5h15M4.5 16.5h15" fill="none" stroke="currentColor" stroke-width="1.6"/></svg><span style="margin-inline-start:5px">' + (DZ.ar ? 'English' : 'عربي') + '</span>'; b.title = DZ.ar ? 'English' : 'العربية'; }
    document.title = DZ.T('دوزنها – مشغّل الملفات', 'Dozenha – File player');
    var ol = document.getElementById('openlbl'); if (ol) ol.textContent = DZ.T('افتح أغنية من جهازك', 'Open a song');
    DZ.apply(document);
    try { if (window.__dzRender) window.__dzRender(); } catch (e) {}
    try { if (typeof renderPlan === 'function') renderPlan(); } catch (e) {}
  }
  var lb = document.getElementById('langbtn');
  if (lb) lb.addEventListener('click', function(e){ e.preventDefault(); e.stopPropagation(); DZ.toggle(); }, true);
  DZ.onChange(applyLang);
  applyLang();
})();

/* وميض عند الضغط على أي زر */
document.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('button'); if (!b) return;
  b.classList.remove('tap'); void b.offsetWidth; b.classList.add('tap'); setTimeout(function () { b.classList.remove('tap'); }, 220);
}, true);


/* ================= التبويبات (الطبقة والسرعة / التنزيل) =================
   «الطبقة والسرعة» هو الافتراضي دائماً: عند فتح المشغّل وعند فتح أي أغنية */
(function(){
  var panes = { p: 'paneP', d: 'paneD' };
  function show(k){
    if (!panes[k]) k = 'p';
    Object.keys(panes).forEach(function(x){ var el = document.getElementById(panes[x]); if (el) el.hidden = x !== k; });
    document.querySelectorAll('.tabs .tab').forEach(function(b){ var on = b.dataset.tab === k; b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
    if (window.dzFit) window.dzFit();
  }
  document.querySelectorAll('.tabs .tab').forEach(function(b){ b.addEventListener('click', function(){ show(b.dataset.tab); }); });
  window.dzTabDefault = function(){ show('p'); };
  show('p');
  var ob = document.getElementById('openbtn');
  if (ob) ob.addEventListener('click', function(){ document.getElementById('file').click(); });
})();

/* ================= اللمس: التمرير لا يضغط الأزرار ولا يحرّك الأشرطة أو الموجة =================
   - الزر يُضغط فقط بنقرة حقيقية: إذا تحرّك الإصبع أكثر من 5 بكسل، أو تحرّكت الصفحة، أو كانت الصفحة
     ما زالت تتمرّر لحظة اللمس (لمسة لإيقاف التمرير)، تُلغى الضغطة.
   - الشريط (الطبقة والسرعة): اللمس وحده لا يغيّر شيئاً، والسحب الأفقي فقط يحرّكه من قيمته الحالية،
     والسحب العمودي يمرّر الصفحة.
   - الموجة: الانتقال بنقرة أو بسحب أفقي، والسحب العمودي يمرّر الصفحة. */
(function(){
  var TAP = 5, lastScroll = 0, down = null, drag = null, scrub = null;
  var coarse = window.matchMedia && matchMedia('(pointer: coarse)').matches;
  if (coarse) document.documentElement.classList.add('touchui');
  window.addEventListener('scroll', function(){ lastScroll = Date.now(); }, { passive: true, capture: true });

  function ranges(){ return Array.prototype.slice.call(document.querySelectorAll('#player input[type=range]')); }
  ranges().forEach(function(r){ if (r.parentElement) r.parentElement.style.touchAction = 'pan-y'; });
  function rangeAt(x, y){
    var rs = ranges();
    for (var i = 0; i < rs.length; i++){
      var b = rs[i].getBoundingClientRect(); if (!b.width) continue;
      if (x >= b.left - 4 && x <= b.right + 4 && y >= b.top - 14 && y <= b.bottom + 14) return rs[i];
    }
    return null;
  }

  window.addEventListener('pointerdown', function(e){
    if (e.pointerType !== 'touch'){ down = null; drag = null; scrub = null; return; }
    down = { x: e.clientX, y: e.clientY, sy: window.scrollY, moved: false, fling: Date.now() - lastScroll < 250 };
    var r = (coarse && isPro()) ? rangeAt(e.clientX, e.clientY) : null;
    drag = r ? { r: r, x: e.clientX, y: e.clientY, v: +r.value, on: false } : null;
    var WV = window.__dzWave;
    scrub = (WV && e.target === WV.el && WV.has()) ? { x: e.clientX, y: e.clientY, on: false, t: 0 } : null;
  }, true);

  window.addEventListener('pointermove', function(e){
    if (e.pointerType !== 'touch' || !down) return;
    var dx = e.clientX - down.x, dy = e.clientY - down.y;
    if (Math.abs(dx) > TAP || Math.abs(dy) > TAP) down.moved = true;
    if (drag){
      if (!drag.on){
        if (Math.abs(dx) > TAP && Math.abs(dx) > Math.abs(dy)) drag.on = true;
        else if (Math.abs(dy) > TAP){ drag = null; return; }
      }
      if (drag && drag.on){
        var r = drag.r, min = +r.min, max = +r.max, step = +r.step || 1, w = r.getBoundingClientRect().width || 1;
        var dir = getComputedStyle(r).direction === 'rtl' ? -1 : 1;
        var nv = drag.v + dir * (e.clientX - drag.x) / w * (max - min);
        nv = Math.max(min, Math.min(max, Math.round((nv - min) / step) * step + min));
        if (Math.abs(nv - +r.value) > 1e-9){ r.value = nv; r.dispatchEvent(new Event('input', { bubbles: true })); }
      }
    }
    if (scrub){
      if (!scrub.on){
        if (Math.abs(dx) > TAP && Math.abs(dx) > Math.abs(dy)) scrub.on = true;
        else if (Math.abs(dy) > TAP){ scrub = null; return; }
      }
      if (scrub && scrub.on && Date.now() - scrub.t > 60){ scrub.t = Date.now(); window.__dzWave.seekX(e.clientX); }
    }
  }, true);

  window.addEventListener('pointercancel', function(){ if (down) down.moved = true; drag = null; scrub = null; }, true);
  window.addEventListener('pointerup', function(e){
    if (e.pointerType !== 'touch') return;
    if (down) down.up = Date.now();
    if (scrub && scrub.on) window.__dzWave.seekX(e.clientX);
    else if (scrub && down && !down.moved && !down.fling && Math.abs(window.scrollY - down.sy) < 3 && isPro()) window.__dzWave.seekX(e.clientX); // نقرة على الموجة
    drag = null; scrub = null;
  }, true);

  // يُسجَّل على window قبل باقي مستمعي الضغط، فتُلغى الضغطة قبل أن تصل لأي زر
  window.addEventListener('click', function(e){
    if (!down || !e.isTrusted) return;
    if (down.up && Date.now() - down.up > 700){ down = null; return; } // ضغطة متأخرة ليست من هذا اللمس
    var bad = down.moved || down.fling || Math.abs(window.scrollY - down.sy) > 2;
    down = null;
    if (bad){ e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
})();
