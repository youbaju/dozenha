/* دوزنها: المظهر الداكن/الفاتح
   يتبع وضع الجهاز تلقائياً حتى يختار المستخدم، ثم يُحفظ اختياره.
   يُحمَّل في <head> قبل رسم الصفحة لمنع الوميض. */
(function () {
  'use strict';
  var KEY = 'dzTheme', root = document.documentElement;
  function saved() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  var t = saved();
  if (!t) { var m = location.search.match(/theme=(dark|light)/); if (m) t = m[1]; }
  if (t === 'dark' || t === 'light') root.setAttribute('data-theme', t);

  function effective() {
    var a = root.getAttribute('data-theme');
    if (a === 'dark' || a === 'light') return a;
    return window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  var MOON = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" style="display:block"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg>';
  var SUN = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" style="display:block"><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>';
  function T(ar, en) { return window.DZ && DZ.T ? DZ.T(ar, en) : ar; }
  /* الزر يبيّن المظهر الذي سينتقل إليه (مثل زر اللغة) */
  function label() {
    var b = document.getElementById('themebtn'); if (!b) return;
    var toDark = effective() === 'light';
    b.innerHTML = (toDark ? MOON : SUN) + '<span style="margin-inline-start:5px">' + (toDark ? T('داكن', 'Dark') : T('فاتح', 'Light')) + '</span>';
    b.title = toDark ? T('المظهر الداكن', 'Dark mode') : T('المظهر الفاتح', 'Light mode');
  }
  function toggle() {
    var next = effective() === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem(KEY, next); } catch (e) {}
    try { if (window.NaghmaApp && NaghmaApp.setTheme) NaghmaApp.setTheme(next); } catch (e) {} // تطبيق أندرويد: لون الأشرطة
    label();
  }
  document.addEventListener('DOMContentLoaded', function () {
    var b = document.getElementById('themebtn');
    if (b) b.addEventListener('click', toggle);
    label();
    if (window.DZ && DZ.onChange) DZ.onChange(label);
    if (window.matchMedia) try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', label); } catch (e) {}
  });
})();
