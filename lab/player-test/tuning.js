/* دوزنها: اكتشاف دوزان الأغنية (انحرافها عن العالمي A = 440 هرتز)
   الفكرة: نلتقط قمم الطيف (النغمات) ونقيس بُعد كل قمة عن أقرب درجة على شبكة 440،
   ثم نجمعها في مدرّج دائري من 100 سنت. أعلى نقطة فيه = انحراف دوزان الأغنية.
   النتيجة بين −60 و +40 سنت (نصف التون الكامل لا يُكتشف من الصوت، وهو أصلاً خارج سؤال الدوزان). */
var DZTune = (function () {
  'use strict';
  var MIN_FRAMES = 40;

  function Acc() { this.h = new Float64Array(100); this.frames = 0; this.prevPeaks = null; }

  /* db: مقادير الطيف بالديسيبل، binHz: عرض الخانة بالهرتز */
  Acc.prototype.addSpectrum = function (db, binHz) {
    /* نلتقط النغمات بين 90 و3000 هرتز، ونحسب فقط النغمة التي تثبت
       في إطارين متتاليين (تتجاهل الطبول والضجيج والانزلاقات)، ونعطي القوية وزناً أكبر */
    var lo = Math.max(9, Math.floor(90 / binHz)), hi = Math.min(db.length - 9, Math.ceil(3000 / binHz));
    var mx = -Infinity, i;
    for (i = lo; i <= hi; i++) if (db[i] > mx) mx = db[i];
    var prev = this.prevPeaks; this.prevPeaks = null;
    if (!(mx > -75)) return false;               // صمت
    var thr = mx - 20, cur = [];
    for (i = lo; i <= hi; i++) {
      var b = db[i];
      if (b < thr || b <= db[i - 1] || b < db[i + 1] || b <= db[i - 2] || b < db[i + 2]) continue;
      var mn = b;
      for (var q = i - 8; q <= i + 8; q++) if (db[q] < mn) mn = db[q];
      if (b - mn < 10) continue;                  // قمة بارزة فقط
      var a = db[i - 1], c = db[i + 1], den = a - 2 * b + c;
      var p = den !== 0 ? 0.5 * (a - c) / den : 0;
      if (p > 0.5 || p < -0.5) continue;
      cur.push({ c: 1200 * Math.log((i + p) * binHz / 440) / Math.LN2, w: Math.pow(10, (b - mx) / 10) });
    }
    this.prevPeaks = cur;
    if (!prev) return false;
    var got = 0;
    for (var k = 0; k < cur.length; k++) {
      var pk = cur[k], ok = false;
      for (var j = 0; j < prev.length; j++) if (Math.abs(prev[j].c - pk.c) < 25) { ok = true; break; }
      if (!ok) continue;
      var off = pk.c - Math.round(pk.c / 100) * 100;          // −50..50
      var x = off + 100, kk = Math.floor(x), fr = x - kk;
      this.h[kk % 100] += pk.w * (1 - fr);
      this.h[(kk + 1) % 100] += pk.w * fr;
      got++;
    }
    if (got) this.frames++;
    return got > 0;
  };

  Acc.prototype.result = function (minFrames) {
    if (this.frames < (minFrames || MIN_FRAMES)) return null;
    var s = new Float64Array(100), i, j, tot = 0;
    for (i = 0; i < 100; i++) {            // تنعيم دائري (غاوس σ = 4 سنت)
      var v = 0;
      for (j = -12; j <= 12; j++) v += this.h[(i + j + 100) % 100] * Math.exp(-(j * j) / 32);
      s[i] = v; tot += v;
    }
    if (!(tot > 0)) return null;
    var m = 0;
    for (i = 1; i < 100; i++) if (s[i] > s[m]) m = i;
    var mean = tot / 100, conf = s[m] / mean;
    var a = s[(m + 99) % 100], b = s[m], c = s[(m + 1) % 100], den = a - 2 * b + c;
    var p = den !== 0 ? 0.5 * (a - c) / den : 0;
    /* +48 و −52 نفس الدوزان (بينهما نصف تون كامل). الأغاني نادراً ما تكون أعلى من العالمي،
       فنعرض الانحراف بين −60 و +40 سنت */
    var off = m + p; if (off >= 40) off -= 100;
    return { cents: Math.round(off), conf: conf, ok: conf >= 1.25 };
  };

  /* ---------- تحليل ملف كامل (مشغّل الملفات) ---------- */
  function fft(re, im) {
    var n = re.length, i, j, k, l;
    for (i = 1, j = 0; i < n; i++) {
      var bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) { var t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
    }
    for (l = 2; l <= n; l <<= 1) {
      var ang = -2 * Math.PI / l, wr = Math.cos(ang), wi = Math.sin(ang), h = l >> 1;
      for (i = 0; i < n; i += l) {
        var cr = 1, ci = 0;
        for (k = 0; k < h; k++) {
          var ar = re[i + k + h] * cr - im[i + k + h] * ci, ai = re[i + k + h] * ci + im[i + k + h] * cr;
          re[i + k + h] = re[i + k] - ar; im[i + k + h] = im[i + k] - ai;
          re[i + k] += ar; im[i + k] += ai;
          var nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr;
        }
      }
    }
  }

  function analyzeChannels(chans, sr) {
    var N = 16384, d0 = chans[0], d1 = chans[1] || d0, len = d0.length;
    if (len < N * 4) return null;
    var acc = new Acc(), re = new Float64Array(N), im = new Float64Array(N), db = new Float32Array(N / 2);
    var win = new Float64Array(N), i, f;
    for (i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1));
    var start = Math.floor(len * 0.05), end = len * 0.95 - N, frames = 200;
    var step = Math.max(N / 2, Math.floor((end - start) / frames));
    var hop = 4096;
    end -= hop;
    for (var pos = start; pos < end; pos += step) {
      acc.prevPeaks = null;
      for (var pp = 0; pp < 2; pp++) {               // إطاران متتاليان لكل موضع
        var at = pos + pp * hop;
        for (i = 0; i < N; i++) { re[i] = (d0[at + i] + d1[at + i]) * 0.5 * win[i]; im[i] = 0; }
        fft(re, im);
        for (f = 0; f < N / 2; f++) { var m2 = re[f] * re[f] + im[f] * im[f]; db[f] = m2 > 1e-20 ? 10 * Math.log(m2) / Math.LN10 - 60 : -200; }
        acc.addSpectrum(db, sr / N);
      }
    }
    return acc.result(25);
  }

  /* ---------- دوزان كل جزء من الأغنية ----------
     بعض الأغاني (خاصة التسجيلات الحية والقديمة) يتغيّر دوزانها في منتصفها.
     نحلل الأغنية مقاطع (segSec ثانية) ونجمع المتجاورة المتقاربة في «أجزاء». */
  function cdist(a, b) { var d = Math.abs(a - b) % 100; return d > 50 ? 100 - d : d; }
  function analyzeSegments(chans, sr, segSec) {
    segSec = segSec || 30;
    var N = 16384, hop = 4096, d0 = chans[0], d1 = chans[1] || d0, len = d0.length;
    var segLen = Math.floor(sr * segSec), nseg = Math.max(1, Math.round(len / segLen));
    segLen = Math.floor(len / nseg);
    var re = new Float64Array(N), im = new Float64Array(N), db = new Float32Array(N / 2), win = new Float64Array(N), i, f;
    for (i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1));
    var step = Math.max(N, Math.floor(sr * 0.75)), segs = [];
    for (var s = 0; s < nseg; s++) {
      var acc = new Acc(), a = s * segLen, z = Math.min(len, a + segLen) - N - hop;
      for (var pos = a; pos < z; pos += step) {
        acc.prevPeaks = null;
        for (var pp = 0; pp < 2; pp++) {
          var at = pos + pp * hop;
          for (i = 0; i < N; i++) { re[i] = (d0[at + i] + d1[at + i]) * 0.5 * win[i]; im[i] = 0; }
          fft(re, im);
          for (f = 0; f < N / 2; f++) { var m2 = re[f] * re[f] + im[f] * im[f]; db[f] = m2 > 1e-20 ? 10 * Math.log(m2) / Math.LN10 - 60 : -200; }
          acc.addSpectrum(db, sr / N);
        }
      }
      var r = acc.result(8);
      segs.push({ t0: a / sr, t1: Math.min(len, a + segLen) / sr, acc: acc, r: r && r.ok ? r : null });
    }
    /* نجمع المقاطع المتجاورة المتقاربة (فرق ≤ 12 سنت) في أجزاء، ونحسب لكل جزء نتيجة من مجموع مدرّجاته */
    var parts = [], cur = null;
    segs.forEach(function (g) {
      if (!g.r) { if (cur) { cur.t1 = g.t1; cur.segs.push(g); } return; }
      if (cur && cur.r && cdist(cur.r.cents, g.r.cents) <= 12) { cur.t1 = g.t1; cur.segs.push(g); }
      else { cur = { t0: parts.length ? g.t0 : 0, t1: g.t1, segs: [g], r: g.r }; parts.push(cur); }
      var A = new Acc(); cur.segs.forEach(function (x) { for (var k = 0; k < 100; k++) A.h[k] += x.acc.h[k]; A.frames += x.acc.frames; });
      var rr = A.result(8); if (rr && rr.ok) cur.r = rr;
    });
    /* الأجزاء القصيرة جداً (مقطع واحد بين جزأين متشابهين) تُدمج مع ما حولها */
    for (var k = 1; k < parts.length - 1; k++) {
      if (parts[k].segs.length === 1 && cdist(parts[k - 1].r.cents, parts[k + 1].r.cents) <= 12) {
        parts[k - 1].t1 = parts[k + 1].t1; parts[k - 1].segs = parts[k - 1].segs.concat(parts[k].segs, parts[k + 1].segs);
        parts.splice(k, 2); k--;
      }
    }
    if (parts.length) parts[parts.length - 1].t1 = len / sr;
    return parts.map(function (p) { return { t0: p.t0, t1: p.t1, cents: p.r.cents, conf: p.r.conf, ok: true }; });
  }

  /* ---------- الأسماء ---------- */
  var REF = 440;
  function hz(c) { return Math.round(REF * Math.pow(2, c / 1200)); }
  function arNum(n) { return String(n); } // الأرقام الإنجليزية في كل الواجهات
  /* اسم الانحراف: «عالمي» أو «− ربع تون» أو «+ 15 سنت» */
  function name(c, ar) {
    var r = Math.round(c), q = Math.round(r / 50);
    if (r !== q * 50) {                                // «عالمي» أو «نصف تون» فقط عند المطابقة التامة
      return (r > 0 ? '+ ' : '− ') + (ar ? Math.abs(r) + ' سنت' : Math.abs(r) + ' cents');
    }
    if (q === 0) return ar ? 'عالمي' : 'Standard';
    var n = Math.abs(q), t = Math.floor(n / 4), rem = n % 4, sg = q > 0 ? '+ ' : '− ';
    if (!ar) {
      if (n === 1) return sg + 'quarter tone';
      var st = n / 2;
      return sg + st + (st === 1 ? ' semitone' : ' semitones');
    }
    var remW = ['', 'ربع', 'نصف', 'ثلاثة أرباع'][rem], txt;
    if (!t) txt = remW + ' تون';
    else txt = (t === 1 ? 'تون' : t === 2 ? 'تونان' : arNum(t) + ' تونات') + (rem ? ' و' + remW : '');
    return sg + txt;
  }
  /* خيارات القائمة: الأكثر استخداماً أولاً، والزائد في الأسفل */
  var TARGETS = [0, -50, -100, -200, -300, -400, null, 50, 100, 200];
  function optionLabel(c, ar) {
    var h = hz(c);
    return (ar ? '‏' : '') + name(c, ar) + ' (' + h + (ar ? ' هرتز' : ' Hz') + ')';
  }

  /* خيارات النقل من طبقة الأغنية الأصلية (بدون هرتز، لأن طبقة الأغنية غير معروفة) */
  function shiftOptionLabel(c, ar) {
    if (c === 0) return ar ? 'الأصلية' : 'Original';
    return (ar ? '\u200f' : '') + name(c, ar);
  }

  return { _fft: fft, Acc: Acc, analyzeChannels: analyzeChannels, analyzeSegments: analyzeSegments, hz: hz, name: name, TARGETS: TARGETS, optionLabel: optionLabel, shiftOptionLabel: shiftOptionLabel };
})();
if (typeof module !== 'undefined') module.exports = DZTune;
/* دوزنها: اكتشاف سرعة الأغنية (نبضة في الدقيقة، مثل المترونوم)
   نحسب «غلاف البدايات» (الزيادة المفاجئة في الطاقة عند كل ضربة)، ثم نبحث بالارتباط الذاتي
   عن الفترة التي تتكرر بها الضربات. نفضّل المدى 70–140 لتقليل خطأ الضعف/النصف. */
var DZTempo = (function () {
  'use strict';
  var FS = 50; // عيّنات الغلاف في الثانية

  function Acc() { this.t = []; this.v = []; this.prev = null; }
  /* db: طيف إطار قصير بالديسيبل (يُستدعى كل ~20 ملّي ثانية) */
  Acc.prototype.addSpectrum = function (db, tMs) {
    var lt = this.t.length ? this.t[this.t.length - 1] : null;
    if (lt !== null && (tMs <= lt || tMs - lt > 500)) { this.t = []; this.v = []; this.prev = null; } // انقطاع: نبدأ من جديد
    var n = Math.min(db.length, 200), flux = 0, cur = new Float32Array(n), i;
    for (i = 1; i < n; i++) { var x = db[i]; cur[i] = x > -100 ? x : -100; }
    if (this.prev) for (i = 1; i < n; i++) { var d = cur[i] - this.prev[i]; if (d > 0) flux += d; }
    this.prev = cur;
    this.t.push(tMs); this.v.push(flux);
  };
  Acc.prototype.seconds = function () { var t = this.t; return t.length > 1 ? (t[t.length - 1] - t[0]) / 1000 : 0; };
  Acc.prototype.result = function () {
    var t = this.t, v = this.v; if (t.length < 50) return null;
    var dur = (t[t.length - 1] - t[0]) / 1000, n = Math.floor(dur * FS), env = new Float64Array(n), j = 0, k;
    for (k = 0; k < n; k++) {                    // إعادة تشكيل على شبكة منتظمة
      var tm = t[0] + k * 1000 / FS;
      while (j < t.length - 2 && t[j + 1] < tm) j++;
      env[k] = v[j];
    }
    return estimate(env, FS);
  };

  function estimate(env, fs) {
    var n = env.length, i, w = Math.round(fs * 0.5), out = new Float64Array(n), sum = 0, q = [];
    /* نطرح المتوسط المتحرك ونُبقي الموجب فقط */
    var cs = new Float64Array(n + 1);
    for (i = 0; i < n; i++) cs[i + 1] = cs[i] + env[i];
    for (i = 0; i < n; i++) {
      var a = Math.max(0, i - w), b = Math.min(n, i + w + 1), m = (cs[b] - cs[a]) / (b - a);
      out[i] = Math.max(0, env[i] - m);
    }
    var minLag = Math.floor(fs * 60 / 200), maxLag = Math.ceil(fs * 60 / 50), best = -1, bl = 0, lagTop = Math.min(n - 1, maxLag * 4 + 2), r = new Float64Array(lagTop + 2), mean = 0;
    for (var L = minLag - 1; L <= lagTop; L++) {
      var acc = 0;
      for (i = 0; i + L < n; i++) acc += out[i] * out[i + L];
      r[L] = acc / (n - L);
    }
    for (L = minLag; L <= maxLag; L++) mean += r[L];
    mean /= (maxLag - minLag + 1);
    for (L = minLag; L <= maxLag; L++) {
      var bpm = 60 * fs / L, oc = Math.log(bpm / 105) / Math.LN2;
      var wt = Math.exp(-0.5 * (oc / 0.75) * (oc / 0.75));
      /* مشط: النبضة الحقيقية تتكرر أيضاً عند ضعفها وثلاثة أضعافها وأربعة */
      var comb = r[L];
      for (var h = 2; h <= 4; h++) { var LL = L * h; if (LL + 1 <= lagTop) comb += Math.max(r[LL - 1], r[LL], r[LL + 1]) / h; }
      var sc = comb * wt;
      if (sc > best) { best = sc; bl = L; }
    }
    if (!bl || !(mean > 0)) return null;
    var a1 = r[bl - 1], b1 = r[bl], c1 = r[bl + 1], den = a1 - 2 * b1 + c1;
    var p = den !== 0 ? 0.5 * (a1 - c1) / den : 0; if (p > 0.5 || p < -0.5) p = 0;
    var bpmOut = 60 * fs / (bl + p);
    return { bpm: Math.round(bpmOut), conf: r[bl] / mean, ok: r[bl] / mean >= 1.25 };
  }

  /* غلاف التدفق الطيفي لجزء من الملف */
  function analyzeRange(d0, d1, start, end, sr) {
    var N = 1024, hop = Math.round(sr / 100), fs = sr / hop;
    var nb = 128, prev = null, env = [], win = new Float64Array(N), i, b;
    for (i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1));
    /* بنوك ترددية بسيطة: نستخدم FFT من DZTune عبر نافذة صغيرة */
    var re = new Float64Array(N), im = new Float64Array(N);
    for (var pos = start; pos < end; pos += hop) {
      for (i = 0; i < N; i++) { re[i] = (d0[pos + i] + d1[pos + i]) * 0.5 * win[i]; im[i] = 0; }
      DZTune._fft(re, im);
      var cur = new Float64Array(nb), flux = 0;
      for (b = 1; b < nb; b++) { var m2 = re[b] * re[b] + im[b] * im[b]; cur[b] = Math.log(1 + 1000 * Math.sqrt(m2)); }
      if (prev) for (b = 1; b < nb; b++) { var dd = cur[b] - prev[b]; if (dd > 0) flux += dd; }
      prev = cur; env.push(flux);
    }
    return estimate(Float64Array.from(env), fs);
  }

  /* تحليل ملف كامل: عدة مقاطع موزعة على الأغنية، فلا يربكنا موال أو مقدمة بلا إيقاع.
     نجمع نتائج المقاطع الواضحة، ونختار السرعة التي تتفق عليها أكثرها وضوحاً */
  function windowsOf(len, sr) {
    var W = Math.round(sr * 30), K = 6, wins = [], k;
    if (len < sr * 40) wins.push([0, len]);
    else {
      var a = Math.floor(len * 0.08), z = Math.floor(len * 0.92) - W;
      if (z <= a) wins.push([a, Math.min(len, a + W)]);
      else for (k = 0; k < K; k++) { var st = Math.round(a + (z - a) * k / (K - 1)); wins.push([st, st + W]); }
    }
    return wins;
  }
  function analyzeChannels(chans, sr) {
    var d0 = chans[0], d1 = chans[1] || d0, len = d0.length - 1024;
    if (len < sr * 6) return null;
    var wins = windowsOf(len, sr), res = [], k;
    for (k = 0; k < wins.length; k++) res.push(analyzeRange(d0, d1, wins[k][0], wins[k][1], sr));
    return combine(res, wins.length);
  }
  /* نفس التحليل لكن مقطعاً مقطعاً مع استراحة بينها، حتى لا تتجمد الواجهة على الجوال */
  function analyzeChannelsAsync(chans, sr, done) {
    var d0 = chans[0], d1 = chans[1] || d0, len = d0.length - 1024;
    if (len < sr * 6) { setTimeout(function () { done(null); }, 0); return; }
    var wins = windowsOf(len, sr), res = [], k = 0;
    (function next() {
      if (k >= wins.length) { done(combine(res, wins.length)); return; }
      try { res.push(analyzeRange(d0, d1, wins[k][0], wins[k][1], sr)); } catch (e) {}
      k++; setTimeout(next, 0);
    })();
  }
  function combine(all, nw) {
    var res = [], best = null;
    all.forEach(function (r) { if (r) { res.push(r); if (!best || r.conf > best.conf) best = r; } });
    var ok = res.filter(function (r) { return r.ok; });
    if (!ok.length) return best ? { bpm: best.bpm, conf: best.conf, ok: false } : null;
    var top = null;
    ok.forEach(function (c) {
      var g = ok.filter(function (r) { return Math.abs(r.bpm - c.bpm) <= c.bpm * 0.04; });
      var sc = g.reduce(function (s, r) { return s + r.conf; }, 0);
      if (!top || sc > top.sc) top = { sc: sc, g: g };
    });
    var wsum = 0, bsum = 0, cmax = 0;
    top.g.forEach(function (r) { wsum += r.conf; bsum += r.bpm * r.conf; if (r.conf > cmax) cmax = r.conf; });
    return { bpm: Math.round(bsum / wsum), conf: cmax, ok: true, votes: top.g.length, windows: nw };
  }

  return { Acc: Acc, analyzeChannels: analyzeChannels, analyzeChannelsAsync: analyzeChannelsAsync, combine: combine };
})();
if (typeof module !== 'undefined') module.exports.DZTempo = DZTempo;

