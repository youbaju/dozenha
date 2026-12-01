/* دوزنها – الترجمة (عربي / English)
   اللغة تُختار تلقائياً من لغة المتصفح أو الجوال، ويمكن تبديلها بزر EN / ع */
(function (G) {
  if (G.DZ) return;

  var TAGLINE_AR = 'تحكّم في دوزان وسرعة أي أغنية… من يوتيوب أو واتساب أو جهازك';
  var TAGLINE_EN = 'Control the pitch & speed of any song — from YouTube, WhatsApp or your device';

  /* نصوص ثابتة: المفتاح هو النص العربي كما يظهر في الصفحة */
  var EN = {
    /* اللوحة على يوتيوب */
    'الأصل': 'Reset',
    'الشرح': 'Help',
    'يخيّرك Firefox كل مرة بين البقاء فيه وفتح التطبيق؟': 'Firefox keeps asking whether to stay or open the app?',
    'الحل': 'Fix it',
    'افتح <b>Firefox</b> واضغط <b>⋮</b> ثم <b>الإعدادات</b>.': 'Open <b>Firefox</b>, tap <b>⋮</b>, then <b>Settings</b>.',
    'انزل إلى قسم <b>متقدم</b>.': 'Scroll down to the <b>Advanced</b> section.',
    'اضغط <b>فتح الروابط في التطبيقات</b>.': 'Tap <b>Open links in apps</b>.',
    'اختر <b>أبداً</b>.': 'Choose <b>Never</b>.',
    'عن دوزنها': 'Overview',
    'من نحن': 'About',
    'الشروط': 'Terms',
    'اشترك الآن': 'Subscribe now',
    'رجوع': 'Back',
    'طبقة الأغنية الأصلية': 'Original pitch',
    'تغيير الطبقة': 'Pitch change',
    'الطبقة الآن': 'Pitch now',
    'مقارنةً بالأصلية': 'Compared to original',
    'حدّد بداية المقطع للتكرار': 'Set loop start',
    'حدّد نهاية المقطع للتكرار': 'Set loop end',
    'إلغاء التكرار': 'Stop loop',
    'من البداية': 'From the start',
    'تكرار الأغنية': 'Repeat song',
    'إذا حدّدت بداية ونهاية للتكرار يُحفظ المقطع فقط، وإلا تُحفظ الأغنية كاملة.': 'If a loop start and end are set, only that section is saved; otherwise the whole song is saved.',
    'أثناء تشغيل الأغنية أو المقطع، اضغط الزر الأول عند بداية المقطع الذي تريد تكراره، ثم الزر الثاني عند نهايته، فيتكرر المقطع بالطبقة والسرعة الحالية حتى تلغيه.': 'While the song or section is playing, press the first button at the start of the passage you want to repeat, then the second at its end. It repeats at the current pitch and tempo until you stop it.',
    'داكن': 'Dark',
    'فاتح': 'Light',
    'سرعة الأغنية الأصلية': 'Original tempo',
    'السرعة الآن': 'Tempo now',
    'إعادة الأغنية إلى سرعتها الأصلية': 'Back to the original tempo',
    'إعادة الأغنية إلى طبقتها وسرعتها الأصلية': 'Back to original pitch & speed',
    'إعادة الأغنية إلى طبقتها الأصلية': 'Back to the original pitch',
    'اختر طبقة للأغنية': 'Set the song to',
    'ارفع أو اخفض الطبقة الأصلية': 'Raise or lower the original pitch',
    'اختر النقلة…': 'Choose a shift…',
    '→ رجوع': '← Back',
    'تختار الباقة في صفحة الدفع': 'You choose the plan on the checkout page',
    'مفتاح واحد يعمل على 5 أجهزة · أندرويد والكمبيوتر': 'One key works on 5 devices · Android & computers',
    '✓ الطبقة بالسنت': '✓ Pitch to the cent',
    '✓ السرعة بدون تغيير الطبقة': '✓ Speed, same pitch',
    '✓ تكرار المقاطع': '✓ Loop sections',
    '✓ حفظ المقاطع': '✓ Save sections',
    '✓ رفع السرعة تدريجياً': '✓ Gradual speed-up',
    '✓ معرفة سرعة الأغنية': '✓ Detects the tempo',
    '✓ كل المزايا القادمة': '✓ All upcoming features',
    'عندك مفتاح ترخيص؟': 'Have a license key?',
    'ريال شهرياً': 'SAR / month',
    'ريال سنوياً': 'SAR / year',
    'الأوفر': 'Best value',
    'بداية': 'Start',
    'نهاية': 'End',
    '✕ إلغاء': '✕ Cancel',
    'أثناء التشغيل: اضغط «بداية» ثم «نهاية» لتكرار المقطع': 'While playing: press “Start” then “End” to loop a section',

    '🎉 سعر الإطلاق لمدة شهرين': '🎉 Launch price for two months',
    'ريال مدى الحياة': 'SAR lifetime',
    'الطبقة الأصلية': 'Original pitch',
    'زر دوزنها لا يظهر على يوتيوب؟': 'Dozenha button not showing on YouTube?',
    'أعد إضافته إلى Firefox': 'Add it to Firefox again',
    'الخصوصية': 'Privacy',
    'الطبقة': 'Pitch',
    '− نصف': '− ½', '+ نصف': '+ ½', '− ربع': '− ¼', '+ ربع': '+ ¼',
    '− تون': '− 1 tone', '+ تون': '+ 1 tone', '٠': '0',
    '−10 سنت': '−10 cents', '+10 سنت': '+10 cents',
    'السرعة': 'Speed',
    'تكرار مقطع': 'Loop a section',
    'A بداية': 'A start', 'B نهاية': 'B end', 'إلغاء': 'Clear',
    'رفع السرعة تدريجياً': 'Gradual speed-up',
    'مقاطعي في هذه الأغنية': 'My sections in this song',
    'حفظ': 'Save',
    'يُحفظ المقطع مع الطبقة والسرعة الحالية. وإن لم تحدد بداية ونهاية للتكرار تُحفظ إعدادات الأغنية كاملة.': 'The section is saved with the current pitch and tempo. Without a loop start and end, the whole song’s settings are saved.',
    'اختصارات: Alt+↑/↓ نصف تون · Alt+←/→ السرعة': 'Shortcuts: Alt+↑/↓ semitone · Alt+←/→ speed',
    '📂 فتح ملف من جهازك': '📂 Open a file from your device',
    '⭐ دوزنها برو': '⭐ Dozenha Pro',
    'تغيير <b>الطبقة</b>: تون، نصف، ربع، والضبط الدقيق بالسنت': 'Change the <b>pitch</b> freely, down to single cents',
    'تغيير <b>السرعة</b> مع بقاء الطبقة ثابتة': 'Change the <b>speed</b> without changing the pitch',
    '<b>تكرار المقاطع</b> للتمرين': '<b>Loop sections</b> for practice',
    '<b>حفظ المقاطع</b> لكل أغنية مع طبقتها وسرعتها': '<b>Save sections</b> for each song with their pitch and speed',
    '<b>رفع السرعة تدريجياً</b> أثناء تكرار المقطع': '<b>Gradual speed-up</b> while looping',
    'كل المزايا الجديدة القادمة، مثل كشف القرار': 'All upcoming features, like key detection',
    'اشترِ دوزنها برو': 'Buy Dozenha Pro',
    'عندك مفتاح ترخيص؟': 'Have a license key?',
    'تفعيل': 'Activate',
    '✓ دوزنها برو مفعّلة على هذا الجهاز': '✓ Dozenha Pro is active on this device',
    'إلغاء التفعيل من هذا الجهاز': 'Deactivate on this device',
    'إلغاء التفعيل يسمح لك بنقل المفتاح إلى جهاز آخر.': 'Deactivating lets you move your key to another device.',
    '→ رجوع': '← Back',
    'اشترك في دوزنها برو للمتابعة': 'Subscribe to Dozenha Pro to continue',
    '🔒 انتهت الفترة التجريبية المجانية<br><button id="unlock">اشترك في دوزنها برو للمتابعة</button>': '🔒 Your free trial has ended<br><button id="unlock">Subscribe to Dozenha Pro to continue</button>',

    /* مشغّل الملفات */
    'مشغّل الملفات': 'File player',
    'الرئيسية': 'Home',
    'افتح أغنية من جهازك': 'Open a song from your device',
    'MP3 · M4A · WAV · وأيضاً ملفات الفيديو MP4<span class="dragtxt"> — أو اسحب الملف هنا</span>': 'MP3 · M4A · WAV · and MP4 videos<span class="dragtxt"> — or drop the file here</span>',
    'الطبقة (التون)': 'Pitch',
    'اضغط A عند بداية المقطع و B عند نهايته، وسيتكرر تلقائياً.': 'Press A at the start of the section and B at its end, and it will loop automatically.',
    'تنزيل النسخة المعدّلة': 'Download the edited version',
    'التنزيل': 'Download',
    'الطبقة والسرعة': 'Pitch &amp; Speed',
    'الأصلية:': 'Original:',
    'الآن:': 'Now:',
    'عن الأصلية:': 'vs orig.:',
    'مقاطعي': 'My sections',
    'أغنية أخرى': 'Another song',
    'الصيغة:': 'Format:',
    '⬇ تنزيل بالطبقة والسرعة الحالية': '⬇ Download with the current pitch and speed',
    'إذا حدّدت مقطع A–B يُحفظ المقطع فقط، وإلا تُحفظ الأغنية كاملة.': 'If an A–B section is set, only that section is saved; otherwise the whole song.',
    'اختصارات لوحة المفاتيح: المسافة تشغيل/إيقاف مؤقت · ↑ و↓ رفع أو خفض نصف تون · → و← تقديم أو رجوع 5 ثوانٍ': 'Keyboard shortcuts: Space play/pause · ↑ / ↓ raise or lower a semitone · → / ← forward or back 5 seconds',
    'تغيير الطبقة: تون، نصف، ربع، والسنت': 'Change the pitch freely, down to single cents',
    'تغيير السرعة مع بقاء الطبقة ثابتة': 'Change the speed without changing the pitch',
    'تكرار وحفظ المقاطع': 'Loop and save sections',
    'يوتيوب وملفات جهازك باشتراك واحد': 'YouTube and your own files with one subscription',
    'إغلاق': 'Close',
    '🔒 انتهت الفترة التجريبية المجانية — <a href="#" id="unlock">اشترك في دوزنها برو للمتابعة</a>': '🔒 Your free trial has ended — <a href="#" id="unlock">Subscribe to Dozenha Pro to continue</a>',

    /* تطبيق أندرويد */
    'دوزنها': 'Dozenha',
    'الإعداد لأول مرة (دقيقة واحدة)': 'First-time setup (one minute)',
    'ثبّت متصفح Firefox': 'Install the Firefox browser',
    'دوزنها تعمل على يوتيوب من خلال Firefox. التثبيت مجاني ومرة واحدة.': 'Dozenha works on YouTube through Firefox. It’s free and you only do it once.',
    'ثبّت Firefox': 'Install Firefox',
    'أضف دوزنها إلى Firefox': 'Add Dozenha to Firefox',
    'يفتح Firefox على صفحة دوزنها، اضغط «إضافة إلى Firefox».': 'Firefox opens the Dozenha page — tap “Add to Firefox”.',
    'أضفتها ✓': 'Done ✓',
    'بعد إضافة دوزنها في Firefox، اضغط «أضفتها&nbsp;✓» لإكمال الإعداد': 'After adding Dozenha in Firefox, tap “Done&nbsp;✓” to finish setup',
    'نصيحة مهمة': 'Important tip',
    'إذا خيّرك Firefox بين «ابقَ في Firefox‏» و«افتح في تطبيق»، اختر دائماً <b>«ابقَ في Firefox‏»</b>.': 'If Firefox offers “Stay in Firefox” or “Open in app”, always choose <b>“Stay in Firefox”</b>.',
    'ولتخطّي هذا السؤال دائماً: من إعدادات Firefox، في قسم <b>متقدم</b>: <b>فتح الروابط في التطبيقات</b>&nbsp;← <b>أبداً</b>.': 'To skip this question for good: in Firefox settings, under <b>Advanced</b>: <b>Open links in apps</b>&nbsp;→ <b>Never</b>.',
    'افتح يوتيوب مع دوزنها': 'Open YouTube with Dozenha',
    '＋ أضف أيقونة «يوتيوب دوزنها» للشاشة الرئيسية': '＋ Add a “YouTube · Dozenha” icon to your home screen',
    'مشغّل الملفات (أغاني الجهاز وواتساب)': 'File player (device songs & WhatsApp)',
    'تتصفح يوتيوب من تطبيقه؟': 'Using the YouTube app?',
    'افتح الأغنية في تطبيق يوتيوب كالعادة.': 'Open the song in the YouTube app as usual.',
    'اضغط <b>مشاركة</b> ثم اختر <b>دوزنها</b>.': 'Tap <b>Share</b>, then choose <b>Dozenha</b>.',
    'تفتح الأغنية مباشرة ولوحة دوزنها جاهزة.': 'The song opens right away with the Dozenha panel ready.',
    'أو الصق رابط الأغنية هنا:': 'Or paste the song link here:',
    'افتح الرابط': 'Open link',
    'تحكّم في دوزان وسرعة أي أغنية… من يوتيوب أو واتساب أو جهازك': TAGLINE_EN,
    '١': '1', '٢': '2', '٣': '3'
  };
  /* نصوص الخصائص (placeholder / title) */
  var EN_ATTR = {
    'الرئيسية': 'Home',
    'تكرار الأغنية': 'Repeat song',
    'من البداية': 'From the start',
    '−10 سنت': '−10 cents',
    '+10 سنت': '+10 cents',
    'الطبقة الأصلية': 'Original pitch',
    'دوزنها': 'Dozenha',
    'إلغاء التكرار وإرجاع الطبقة والسرعة للأصل': 'Clear the loop and reset pitch and speed',
    'إخفاء': 'Hide',
    'اسم المقطع، مثلاً: تقسيم البداية': 'Section name, e.g. intro solo',
    'الصق المفتاح هنا': 'Paste your key here',
    'الصق مفتاح الترخيص هنا': 'Paste your license key here',
    'رجوع 5 ثوانٍ': 'Back 5 seconds',
    'تشغيل/إيقاف (مسافة)': 'Play/pause (Space)',
    'تشغيل/إيقاف مؤقت (مسافة)': 'Play/pause (Space)',
    'إيقاف': 'Stop',
    'تقديم 5 ثوانٍ': 'Forward 5 seconds',
    'تشغيل المقطع': 'Play section',
    'حذف': 'Delete'
  };

  var KEY = 'dz_lang';
  var listeners = [];
  function detect() {
    var l = (navigator.languages && navigator.languages[0]) || navigator.language || 'ar';
    return /^ar/i.test(l) ? 'ar' : 'en';
  }
  var lang = detect();
  try { var saved = localStorage.getItem(KEY); if (saved === 'ar' || saved === 'en') lang = saved; } catch (e) {}

  function hasChromeStorage() { try { return !!(G.chrome && chrome.storage && chrome.storage.local); } catch (e) { return false; } }

  var DZ = {
    TAGLINE_AR: TAGLINE_AR, TAGLINE_EN: TAGLINE_EN,
    get lang() { return lang; },
    get ar() { return lang === 'ar'; },
    dir: function () { return lang === 'ar' ? 'rtl' : 'ltr'; },
    /* نص متغيّر: T('عربي', 'English') */
    T: function (ar, en) { return lang === 'ar' ? ar : en; },
    /* العدد مع المعدود بالعربي: [واحد، اثنان، ٣–١٠، ١١ فأكثر] مثل ['يوم واحد','يومان','أيام','يوماً'] */
    arN: function (n, f) { return n === 1 ? f[0] : n === 2 ? f[1] : (n >= 3 && n <= 10) ? n + ' ' + f[2] : n + ' ' + f[3]; },
    enN: function (n, one, many) { return n + ' ' + (n === 1 ? one : many); },
    onChange: function (fn) { listeners.push(fn); },
    set: function (l) {
      if (l !== 'ar' && l !== 'en') return;
      var changed = l !== lang;
      lang = l;
      try { localStorage.setItem(KEY, l); } catch (e) {}
      if (hasChromeStorage()) { try { var o = {}; o[KEY] = l; chrome.storage.local.set(o); } catch (e) {} }
      if (G.NaghmaApp && NaghmaApp.setPref) { try { NaghmaApp.setPref(KEY, l); } catch (e) {} }
      if (changed) listeners.forEach(function (f) { try { f(lang); } catch (e) {} });
    },
    toggle: function () { DZ.set(lang === 'ar' ? 'en' : 'ar'); },
    /* ترجمة النصوص الثابتة داخل عنصر أو صفحة */
    apply: function (root) {
      root = root || document;
      var els = root.querySelectorAll('*');
      for (var i = 0; i < els.length; i++) {
        var el = els[i];
        if (el.tagName === 'STYLE' || el.tagName === 'SCRIPT' || el.hasAttribute('data-dz-skip')) continue;
        if (!el.isConnected) continue;
        var ar = el.getAttribute('data-ar');
        var cur = el.innerHTML.trim();
        if (lang === 'en') {
          var key = ar != null ? ar : cur;
          if (EN[key] != null) { if (ar == null) el.setAttribute('data-ar', cur); if (el.innerHTML !== EN[key]) el.innerHTML = EN[key]; }
        } else if (ar != null) {
          el.innerHTML = ar; el.removeAttribute('data-ar');
        }
        ['placeholder', 'title', 'aria-label'].forEach(function (a) {
          var orig = el.getAttribute('data-ar-' + a), v = el.getAttribute(a);
          if (lang === 'en') {
            var k = orig != null ? orig : v;
            if (k && EN_ATTR[k] != null) { if (orig == null) el.setAttribute('data-ar-' + a, v); el.setAttribute(a, EN_ATTR[k]); }
          } else if (orig != null) { el.setAttribute(a, orig); el.removeAttribute('data-ar-' + a); }
        });
      }
    }
  };

  /* اللغة المحفوظة في الإضافة (مشتركة بين يوتيوب ومشغّل الملفات) */
  if (hasChromeStorage()) {
    try {
      chrome.storage.local.get(KEY, function (r) {
        if (r && (r[KEY] === 'ar' || r[KEY] === 'en') && r[KEY] !== lang) {
          lang = r[KEY]; listeners.forEach(function (f) { try { f(lang); } catch (e) {} });
        }
      });
    } catch (e) {}
  }
  if (G.NaghmaApp && NaghmaApp.getPref) {
    try { var p = NaghmaApp.getPref(KEY); if (p === 'ar' || p === 'en') lang = p; } catch (e) {}
  }
  /* روابط موقع دوزنها (الشرح والخصوصية) تفتح بنفس لغة الواجهة */
  try {
    document.addEventListener('click', function (e) {
      var path = e.composedPath ? e.composedPath() : [e.target];
      for (var i = 0; i < path.length; i++) {
        var a = path[i];
        if (a && a.tagName === 'A' && a.href && a.href.indexOf('youbaju.github.io/dozenha/') >= 0) {
          var th = document.documentElement.getAttribute('data-theme');
          if (th !== 'dark' && th !== 'light') th = (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
          a.href = a.href.split('?')[0] + '?lang=' + lang + '&theme=' + th; break; // نفس اللغة والمظهر
        }
      }
    }, true);
  } catch (e) {}
  G.DZ = DZ;
})(typeof window !== 'undefined' ? window : this);
