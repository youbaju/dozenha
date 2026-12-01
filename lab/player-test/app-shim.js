document.documentElement.classList.add('in-app');
/* داخل تطبيق أندرويد: لا يوجد chrome.runtime، والمشغّل مفتوح في نسخة التجربة */
window.chrome = window.chrome || {};
chrome.runtime = {
  lastError: null,
  sendMessage: function (msg, cb) {
    setTimeout(function () {
      if (!cb) return;
      if (msg && msg.type === 'naghma-status') cb({ plan: 'pro', buyUrl: '#' });
      else cb({ ok: true });
    }, 0);
  }
};
