/* دفتر يوميات نون — منطق الدفتر التفاعلي (بدون مكتبات، يعمل دون إنترنت) */
(function () {
  'use strict';
  var D = window.NOON_DATA, CH = D.chapters;
  var IMG = 'assets/img/';
  var WHO = {
    noon: { label: 'نون تسأل', name: 'نون', img: 'noon_head.webp' },
    mom: { label: 'ماما تجيب', name: 'ماما', img: 'mom_head.webp' },
    salma: { label: 'د. سلمى تجيب', name: 'د. سلمى', img: 'salma_head.webp' },
    rana: { label: 'مس رنا تجيب', name: 'مس رنا', img: 'rana_head.webp' }
  };
  var BOX = {
    know: { ic: 'i_star', corner: 'i_star' }, remember: { ic: 'i_heart', corner: 'i_heart' },
    help: { ic: 'i_heart2', corner: '' }, activity: { ic: 'i_flower', corner: 'i_flower' }
  };

  /* ---------- حفظ محلي آمن ---------- */
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem('noon:' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('noon:' + k, JSON.stringify(v)); } catch (e) {} }
  };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function rich(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b style="color:var(--blue-d)">$1</b>'); }
  function lead(s) {
    var i = s.indexOf(':');
    if (i > 0 && i < 40) return '<b style="color:var(--blue-d)">' + esc(s.slice(0, i + 1)) + '</b>' + esc(s.slice(i + 1));
    return esc(s);
  }
  function img(n, alt, cls) { return '<img src="' + IMG + n + '.webp" alt="' + esc(alt || '') + '"' + (cls ? ' class="' + cls + '"' : '') + ' loading="lazy">'; }
  function av(who) { return '<img class="av" src="' + IMG + WHO[who].img + '" alt="' + WHO[who].name + '">'; }

  /* ---------- الكتل ---------- */
  var uid = 0;
  function block(b, ch) {
    uid++;
    switch (b.t) {
      case 'h': return '<h2>' + esc(b.text) + '</h2>';
      case 'p': return '<p>' + rich(b.text) + '</p>';
      case 'ul': return '<ul class="list">' + b.items.map(function (x) { return '<li><span>' + lead(x) + '</span></li>'; }).join('') + '</ul>';
      case 'ol': return '<ol class="list ol">' + b.items.map(function (x) { return '<li><span>' + esc(x) + '</span></li>'; }).join('') + '</ol>';
      case 'ask':
        var hide = b.who !== 'noon';
        return '<div class="bubble ' + b.who + (hide ? ' hidden' : '') + '">' + av(b.who) + '<div class="in"><div class="who">' + WHO[b.who].label + ':</div>' +
          (hide ? '<button class="reveal" data-reveal>اضغطي لتقرئي الجواب</button>' : '') + '<div class="text">' + esc(b.text) + '</div></div></div>';
      case 'box':
        var c = BOX[b.kind], key = ch.id + ':act:' + uid, on = store.get(key, false);
        return '<div class="box ' + b.kind + '">' + (c.corner ? img(c.corner, '', 'corner') : '') +
          '<div class="chip">' + img(c.ic) + esc(b.title) + '</div>' +
          (b.intro ? '<p>' + esc(b.intro) + '</p>' : '') +
          (b.items && b.items.length ? '<ul class="list">' + b.items.map(function (x) { return '<li><span>' + esc(x) + '</span></li>'; }).join('') + '</ul>' : '') +
          (b.outro ? '<div class="outro">' + esc(b.outro) + '</div>' : '') +
          (b.lines ? [1, 2, 3].map(function (i) { var k = ch.id + ':line' + i; return '<input class="field" style="margin-top:8px" data-save="' + k + '" placeholder="' + i + '. اسم شخص كبير أثق به" value="' + esc(store.get(k, '')) + '">'; }).join('') : '') +
          (b.kind === 'activity' ? '<label class="tick"><input type="checkbox" data-save-check="' + key + '"' + (on ? ' checked' : '') + '> عملنا هذا النشاط معًا</label>' : '') +
          '</div>';
      case 'table':
        return '<div class="tw"><table><thead><tr>' + b.head.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
          b.rows.map(function (r) { return '<tr>' + r.map(function (x) { return '<td>' + esc(x) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
      case 'stations':
        return '<div class="steps" data-steps>' + b.items.map(function (s, i) {
          return '<div class="stage' + (i === 0 ? ' on' : '') + '"><b>' + (i + 1) + '. ' + esc(s[0]) + '</b><p>' + esc(s[1]) + '</p></div>';
        }).join('') + '<div class="dots">' + b.items.map(function (s, i) { return '<button class="' + (i === 0 ? 'on' : '') + '" data-step="' + i + '" aria-label="المحطة ' + (i + 1) + '">' + (i + 1) + '</button>'; }).join('') +
          '</div></div>';
      case 'colors':
        return '<div class="grid3">' + b.items.map(function (c) { return '<div class="card"><b><span class="swatch" style="background:' + c[0] + '"></span>' + esc(c[1]) + '</b><p>' + esc(c[2]) + '</p></div>'; }).join('') + '</div>';
      case 'cards':
        return '<div class="grid2">' + b.items.map(function (c) { return '<div class="card"><b>' + esc(c[0]) + '</b><p>' + esc(c[1]) + '</p></div>'; }).join('') + '</div>';
      case 'chips':
        return '<div class="chips">' + b.items.map(function (c) { return '<span>' + esc(c) + '</span>'; }).join('') + '</div>';
      case 'checklist':
        return '<div class="list" style="gap:8px">' + b.items.map(function (c, i) {
          var k = 'bag:' + i, on = store.get(k, false);
          return '<label class="check' + (on ? ' on' : '') + '"><input type="checkbox" data-save-check="' + k + '"' + (on ? ' checked' : '') + '><b>' + esc(c[0]) + '</b><span>' + esc(c[1]) + '</span></label>';
        }).join('') + '</div>';
      case 'tools':
        return '<div class="box remember"><div class="chip">' + img('i_heart') + esc(b.title) + '</div><p>' + esc(b.intro) + '</p><div class="grid2">' +
          b.items.map(function (t, i) { return '<div class="card"><b>' + (i + 1) + '. ' + esc(t[0]) + '</b><p>' + esc(t[1]) + '</p></div>'; }).join('') + '</div></div>';
      case 'rules':
        return '<ol class="list ol">' + b.items.map(function (r) { return '<li><span><b style="color:var(--pink-d)">' + esc(r[0]) + ':</b> ' + esc(r[1]) + '</span></li>'; }).join('') + '</ol>';
      case 'hotlines':
        return '<div class="hot"><b style="font-size:20px">' + esc(b.title) + '</b><p>' + esc(b.intro) + '</p><div class="grid3">' +
          b.items.map(function (h) { return '<div>' + esc(h[0]) + '<a href="tel:' + h[1] + '">' + h[1] + '</a><small>' + esc(h[2]) + '</small></div>'; }).join('') + '</div></div>';
      case 'qa':
        return '<details class="qa"><summary>' + esc(b.q) + '</summary><div class="ans">' + av(b.who) + '<p><b style="color:var(--blue-d)">' + WHO[b.who].name + ':</b> ' + esc(b.a) + '</p></div></details>';
      case 'myth':
        return '<button class="flip" data-flip aria-label="اقلبي البطاقة"><div class="f"><div class="s front"><small>ما سمعته (خرافة)</small><p>' + esc(b.myth) + '</p><em>اضغطي لتعرفي الحقيقة</em></div>' +
          '<div class="s back"><small>الحقيقة</small><p>' + esc(b.fact) + '</p></div></div></button>';
      case 'calendar':
        return '<div class="tw cal"><table><thead><tr><th>الشهر</th><th>أول يوم</th><th>آخر يوم</th><th>كيف شعرت؟</th></tr></thead><tbody>' +
          b.items.map(function (m, i) {
            function f(n, type) { var k = 'cal:' + i + ':' + n; return '<td><input type="' + type + '" data-save="' + k + '" value="' + esc(store.get(k, '')) + '" aria-label="' + esc(m) + '"></td>'; }
            return '<tr><td>' + esc(m) + '</td>' + f(0, 'text') + f(1, 'text') + f(2, 'text') + '</tr>';
          }).join('') + '</tbody></table></div><p style="font-size:14px;color:var(--muted)">تُحفظ ملاحظاتكِ على هذا الجهاز فقط.</p>';
      case 'letter':
        var lk = 'letter:' + uid;
        return '<label class="card" style="display:block"><b>' + esc(b.title) + '</b><textarea data-save="' + lk + '">' + esc(store.get(lk, '')) + '</textarea></label>';
      case 'gloss':
        return '<input class="search" type="search" placeholder="ابحثي عن كلمة…" data-gloss aria-label="بحث في القاموس"><div class="grid2" data-gloss-list>' +
          b.items.map(function (g) { return '<div class="card" data-term="' + esc(g[0] + ' ' + g[1]) + '"><b>' + esc(g[0]) + '</b><p>' + esc(g[1]) + '</p></div>'; }).join('') + '</div>';
      case 'diagram':
        return '<div class="diagram"><img src="' + IMG + 'uterus.webp" alt="رسم للرحم والمبيضين">' +
          [['قناة فالوب', 14, 4], ['قناة فالوب', 86, 4], ['المبيض', 12, 60, 'p'], ['المبيض', 88, 60, 'p'], ['الرحم', 50, 14, 'p'], ['بطانة الرحم (الفرشة)', 50, 44], ['عنق الرحم', 80, 82], ['المهبل', 75, 96]]
            .map(function (l) { return '<span class="' + (l[3] || '') + '" style="left:' + l[1] + '%;top:' + l[2] + '%">' + l[0] + '</span>'; }).join('') + '</div>';
    }
    return '';
  }

  /* ---------- التقدم ---------- */
  function doneSet() { return store.get('done', {}); }
  function updateProgress() {
    var d = doneSet(), n = CH.filter(function (c) { return d[c.id]; }).length;
    var bar = document.querySelector('.prog i'); if (bar) bar.style.width = Math.round(n / CH.length * 100) + '%';
    var pl = document.getElementById('progLabel'); if (pl) pl.textContent = n + ' من ' + CH.length;
    document.querySelectorAll('[data-nav]').forEach(function (a) { a.classList.toggle('done', !!d[a.getAttribute('data-nav')]); });
  }
  function toast(msg, icon) {
    var t = document.createElement('div'); t.className = 'badge-toast'; t.setAttribute('role', 'status');
    t.innerHTML = '<img src="' + IMG + (icon || 'i_star') + '.webp" alt="">' + esc(msg);
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2600);
  }

  /* ---------- الصفحات ---------- */
  var main = document.getElementById('main');
  function renderNav(cur) {
    var nav = document.getElementById('nav'), d = doneSet();
    var html = '<a class="navitem' + (cur === 'home' ? ' on' : '') + '" href="#home"><img src="' + IMG + 'noon_head.webp" alt="" style="border-radius:50%">البداية<small>رسالة نون ورفيقات الرحلة</small></a>' +
      CH.map(function (c) {
        return '<a class="navitem' + (cur === c.id ? ' on' : '') + (d[c.id] ? ' done' : '') + '" data-nav="' + c.id + '" href="#' + c.id + '">' + img(c.icon.replace(/^/, 'i_')) +
          '<span>' + esc(c.title) + '<small>' + esc(c.num === 'الختام' ? 'في الختام' : 'الفصل ' + c.num) + '</small></span><i class="ok" aria-hidden="true"></i></a>';
      }).join('') +
      '<a class="navitem' + (cur === 'parents' ? ' on' : '') + '" href="#parents">' + img('i_envelope') + 'رسالة إلى الأهل</a>' +
      '<a class="navitem' + (cur === 'end' ? ' on' : '') + '" href="#end">' + img('i_heart') + 'رسالة الختام من نون</a>';
    nav.innerHTML = html;
    var sl = document.getElementById('sheetList'); if (sl) sl.innerHTML = html;
  }
  var ORDER = ['home'].concat(CH.map(function (c) { return c.id; }), ['parents', 'end']);
  var TITLES = { home: 'دفتر يوميات نون', parents: 'رسالة إلى الأهل', end: 'رسالة الختام' };
  CH.forEach(function (c) { TITLES[c.id] = c.title; });
  function setChrome(h) {
    var i = ORDER.indexOf(h), mt = document.getElementById('mTitle');
    if (mt) mt.textContent = TITLES[h] || 'دفتر يوميات نون';
    var pv = document.getElementById('tbPrev'), nx = document.getElementById('tbNext');
    if (pv) { pv.classList.toggle('off', i <= 0); pv.href = '#' + ORDER[Math.max(0, i - 1)]; }
    if (nx) { nx.classList.toggle('off', i >= ORDER.length - 1); nx.href = '#' + ORDER[Math.min(ORDER.length - 1, i + 1)]; }
    document.querySelectorAll('[data-tb]').forEach(function (t) { t.classList.toggle('on', t.getAttribute('data-tb') === h); });
    var sp = document.getElementById('sheetProg'), d = doneSet();
    if (sp) sp.textContent = 'أنجزتِ ' + CH.filter(function (c) { return d[c.id]; }).length + ' من ' + CH.length;
  }
  function sheet(open) {
    var sh = document.getElementById('sheet'); if (!sh) return;
    sh.classList.toggle('open', open); sh.setAttribute('aria-hidden', open ? 'false' : 'true');
    if (open) { var on = sh.querySelector('.navitem.on'); if (on) on.scrollIntoView({ block: 'center' }); }
  }

  function homePage() {
    var d = doneSet();
    return '<section class="welcome">' + '<img src="' + IMG + 'noon_bust1.webp" alt="نون">' +
      '<div><h1>رسالة من نون إليكِ</h1><p>مرحبًا يا صديقتي، أنا نون، عمري 11 سنة، وفي الصف السادس. أحب الرسم، وأحب كرة السلة، وأحب أكثر شيء أن أسأل: لماذا؟</p>' +
      '<p>قبل فترة لاحظت أن جسمي بدأ يتغيّر… صارت الأسئلة تملأ رأسي، فاشتريت دفترًا صغيرًا سمّيته «دفتر الفضول»، ثم حملته إلى ثلاث نساء أثق بهنّ: ماما، والدكتورة سلمى، ومس رنا. هيا نبدأ رحلتنا!</p>' +
      '<b style="color:var(--pink-d);font-size:20px">صديقتكِ، نون</b></div></section>' +
      '<h2 style="color:var(--blue-d)">رفيقات الرحلة</h2><div class="grid2" style="grid-template-columns:repeat(auto-fill,minmax(220px,1fr));margin-bottom:22px">' +
      [['noon', 'نون', 'بنت في الحادية عشرة، فضولية ومرحة.', 'تسأل الأسئلة التي تدور في رؤوسنا جميعًا.'],
       ['mom', 'ماما', 'أم نون، مرّت بالرحلة نفسها قبل سنوات.', 'تجيب بخبرتها وحنانها، وتحكي لنا قصصها.'],
       ['salma', 'د. سلمى', 'طبيبة تهتم بصحة البنات.', 'تشرح كيف يعمل الجسم من الداخل بكلام بسيط.'],
       ['rana', 'مس رنا', 'المرشدة في مدرسة نون.', 'تساعدنا في المشاعر والصداقة والمواقف في المدرسة.']].map(function (p) {
        var full = p[0] === 'noon' ? 'noon_stand' : p[0] + '_full';
        return '<button type="button" class="card mate-card-btn" data-mate-full="' + IMG + full + '.webp" data-mate-name="' + p[1] + '" data-mate-desc="' + p[2] + ' ' + p[3] + '" style="display:flex;gap:12px;align-items:center;text-align:start;font:inherit;color:inherit;cursor:pointer;width:100%">' + av(p[0]) + '<div><b>' + p[1] + '</b><p style="font-size:15px;line-height:1.5">' + p[2] + ' ' + p[3] + '</p><small style="color:var(--pink-d);font-weight:700">اضغطي لتتعرّفي عليها ←</small></div></button>';
      }).join('') + '</div>' +
      '<h2 style="color:var(--blue-d)">فهرس الرحلة <small style="font-size:16px;color:var(--muted)">أنجزتِ <span id="progLabel"></span></small></h2><div class="home-grid">' +
      CH.map(function (c) {
        return '<a class="hcard' + (d[c.id] ? ' done' : '') + '" href="#' + c.id + '">' + img('i_' + c.icon) + '<small>' + esc(c.num === 'الختام' ? 'في الختام' : 'الفصل ' + c.num) + '</small><b>' + esc(c.title) + '</b><span>' + esc(c.sub) + '</span></a>';
      }).join('') + '</div>';
  }

  function chapterPage(i) {
    var c = CH[i], d = doneSet(), col = i % 2 ? 'pink' : 'blue', face = c.guide === 'noon' ? 'noon_write' : c.guide + '_head';
    uid = 0;
    var html = '<section class="opener ' + col + '"><div class="txt"><span class="chipw">' + esc(c.num === 'الختام' ? 'في الختام' : 'الفصل ' + c.num) + '</span><h1>' + esc(c.title) + '</h1><p>' + esc(c.sub) + '</p></div>' +
      img('i_' + c.icon, '', 'ic') + '<img class="face" src="' + IMG + face + '.webp" alt=""><div class="waves" style="opacity:.25"></div></section>' +
      '<div class="quote">' + av('noon') + '«' + esc(c.quote) + '»</div><div class="blocks">' + c.blocks.map(function (b) { return block(b, c); }).join('') + '</div>';
    if (c.num !== 'الختام') html += '<div class="done-bar"><button class="done-btn' + (d[c.id] ? ' on' : '') + '" data-done="' + c.id + '"><span>' + (d[c.id] ? '✓' : '') + '</span>' + (d[c.id] ? 'أنجزتُ هذا الفصل!' : 'أنجزتُ هذا الفصل؟ اضغطي هنا') + '</button></div>';
    var prev = i > 0 ? CH[i - 1] : null, next = i < CH.length - 1 ? CH[i + 1] : null;
    html += '<nav class="pager">' + (prev ? '<a href="#' + prev.id + '"><small>السابق</small><b>' + esc(prev.title) + '</b></a>' : '<a href="#home"><small>السابق</small><b>البداية</b></a>') +
      (next ? '<a class="next" href="#' + next.id + '"><small>التالي</small><b>' + esc(next.title) + '</b></a>' : '<a class="next" href="#parents"><small>التالي</small><b>رسالة إلى الأهل</b></a>') + '</nav>';
    return html;
  }

  function parentsPage() {
    return '<section class="opener blue"><div class="txt"><span class="chipw">صفحة للكبار</span><h1>رسالة إلى الأهل</h1></div>' + img('i_envelope', '', 'ic') + '<img class="face" src="' + IMG + 'mom_head.webp" alt=""></section>' +
      '<div class="blocks" style="margin-top:18px"><p><b style="color:var(--purple)">عزيزتي الأم، عزيزي الأب، وكل من يرعى بنتًا في هذا العمر،</b></p><p>' + esc(D.parents.intro) + '</p><div class="grid2">' +
      D.parents.tips.map(function (t, i) { return '<div class="card"><b>' + (i + 1) + '. ' + esc(t[0]) + '</b><p>' + esc(t[1]) + '</p></div>'; }).join('') + '</div>' +
      '<div class="box remember">' + img('i_heart', '', 'corner') + '<div class="chip">' + img('i_heart') + 'رسالة نحملها معًا</div><p>البلوغ الجسدي لا يعني النضج ولا الاستعداد للزواج. حق ابنتكم في التعليم والصحة والطفولة الكاملة هو أجمل ما تحمونه لها في هذه المرحلة.</p></div></div>' +
      '<nav class="pager"><a href="#' + CH[CH.length - 1].id + '"><small>السابق</small><b>' + esc(CH[CH.length - 1].title) + '</b></a><a class="next" href="#end"><small>التالي</small><b>رسالة الختام</b></a></nav>';
  }

  function endPage() {
    var d = doneSet(), n = CH.filter(function (c) { return d[c.id]; }).length;
    return '<section class="welcome"><img src="' + IMG + 'noon_hug.webp" alt="نون"><div><h1>رسالة الختام من نون</h1>' +
      '<p>يا صديقتي، وصلنا إلى آخر صفحة، لكن رحلتكِ ما زالت في بدايتها. عندما بدأت أكتب في «دفتر الفضول» كنت خائفة ومحتارة. أما الآن، فما زلت أسأل كثيرًا، لكنني لم أعد خائفة. صرت أعرف أن جسمي ليس لغزًا مخيفًا، بل صديق ذكي يعرف ما يفعل.</p>' +
      '<b style="color:var(--pink-d);font-size:22px">أحبّكِ، وأفتخر بكِ. نون</b></div></section>' +
      '<h2 style="color:var(--blue-d)">تذكّري ثلاثة أشياء:</h2><div class="grid3" style="text-align:center">' +
      [['i_star', 'جسمكِ طبيعي'], ['i_heart', 'سؤالكِ مهم'], ['i_flower', 'لستِ وحدكِ']].map(function (x) { return '<div class="card">' + img(x[0], '', '') .replace('<img', '<img style="width:64px;margin:0 auto"') + '<b>' + x[1] + '</b></div>'; }).join('') + '</div>' +
      '<div class="box know" style="margin-top:18px"><div class="chip">' + img('i_star') + 'رحلتكِ</div><p>أنجزتِ ' + n + ' من ' + CH.length + ' فصول. ' + (n === CH.length ? 'أحسنتِ! أكملتِ الدفتر كله.' : 'يمكنكِ العودة إلى أي فصل في أي وقت.') + '</p></div>' +
      '<div class="hot" style="margin-top:18px"><b>تحتاجين مساعدة؟</b><div class="grid3" style="margin-top:8px"><div>شبكة سوا<a href="tel:164">164</a><small>مجانًا</small></div><div>الشرطة<a href="tel:100">100</a></div><div>الإسعاف<a href="tel:101">101</a></div></div></div>' +
      '<p style="font-size:14px;color:var(--muted);margin-top:16px">المعلومات في هذا الدفتر توعوية عامة، ولا تغني عن استشارة الطبيبة عند الحاجة.</p>';
  }

  var swipeDir = '';
  function route() {
    var h = (location.hash || '#home').slice(1), i = CH.findIndex(function (c) { return c.id === h; });
    if (i >= 0) main.innerHTML = chapterPage(i);
    else if (h === 'parents') main.innerHTML = parentsPage();
    else if (h === 'end') main.innerHTML = endPage();
    else { h = 'home'; main.innerHTML = homePage(); }
    renderNav(h); updateProgress(); setChrome(h); sheet(false);
    if (swipeDir) { main.classList.remove('swipe-next', 'swipe-prev'); void main.offsetWidth; main.classList.add('swipe-' + swipeDir); swipeDir = ''; }
    window.scrollTo(0, 0); main.focus({ preventScroll: true });
    observe();
    document.title = (i >= 0 ? CH[i].title + ' · ' : '') + 'دفتر يوميات نون';
  }

  /* ---------- ظهور تدريجي عند التمرير ---------- */
  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in-view'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }) : null;
  function observe() {
    var els = main.querySelectorAll('.blocks > *');
    els.forEach(function (el, i) {
      if (!io) { el.classList.add('in-view'); return; }
      el.style.transitionDelay = (i < 4 ? i * 70 : 0) + 'ms';
      io.observe(el);
    });
  }
  function burst(from) {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var r = from.getBoundingClientRect(), icons = ['i_star', 'i_heart', 'i_flower', 'i_sparkle', 'i_star2', 'i_heart2'];
    for (var k = 0; k < 14; k++) {
      var im = document.createElement('img'); im.className = 'burst'; im.alt = '';
      im.src = IMG + icons[k % icons.length] + '.webp';
      var a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 120;
      im.style.left = (r.left + r.width / 2 - 17) + 'px'; im.style.top = (r.top + r.height / 2 - 17) + 'px';
      im.style.setProperty('--dx', Math.cos(a) * d + 'px'); im.style.setProperty('--dy', (Math.sin(a) * d - 60) + 'px');
      im.style.setProperty('--r', (Math.random() * 360 - 180) + 'deg');
      document.body.appendChild(im); setTimeout(function (x) { return function () { x.remove(); }; }(im), 1200);
    }
  }

  /* ---------- التفاعل ---------- */
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-sheet-open]')) { sheet(true); return; }
    if (e.target.closest('[data-sheet-close]')) { sheet(false); return; }
    var t = e.target.closest('[data-reveal]');
    if (t) { t.closest('.bubble').classList.remove('hidden'); t.remove(); return; }
    t = e.target.closest('[data-flip]'); if (t) { t.classList.toggle('on'); if (t.classList.contains('on') && !t.dataset.seen) { t.dataset.seen = 1; burst(t); } return; }
    t = e.target.closest('[data-step]');
    if (t) {
      var box = t.closest('[data-steps]'), k = +t.getAttribute('data-step');
      box.querySelectorAll('.stage').forEach(function (s, j) { s.classList.toggle('on', j === k); });
      box.querySelectorAll('[data-step]').forEach(function (b, j) { b.classList.toggle('on', j === k); });
      return;
    }
    t = e.target.closest('[data-done]');
    if (t) {
      var id = t.getAttribute('data-done'), d = doneSet(); d[id] = !d[id]; store.set('done', d);
      t.classList.toggle('on', d[id]); t.innerHTML = '<span>' + (d[id] ? '✓' : '') + '</span>' + (d[id] ? 'أنجزتُ هذا الفصل!' : 'أنجزتُ هذا الفصل؟ اضغطي هنا');
      updateProgress(); if (d[id]) { burst(t); toast('رائع! أضفتِ نجمة جديدة إلى دفتركِ', 'i_star'); }
      return;
    }
    t = e.target.closest('[data-font]');
    if (t) {
      var fs = Math.min(22, Math.max(15, store.get('fs', 17) + (+t.getAttribute('data-font'))));
      store.set('fs', fs); document.documentElement.style.setProperty('--fs', fs + 'px');
    }
  });
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t.matches('[data-save-check]')) {
      store.set(t.getAttribute('data-save-check'), t.checked); var l = t.closest('.check'); if (l) l.classList.toggle('on', t.checked);
      if (t.checked && t.getAttribute('data-save-check').indexOf('bag:') === 0) {
        var all = document.querySelectorAll('[data-save-check^="bag:"]'), n = 0; all.forEach(function (x) { if (x.checked) n++; });
        if (n === all.length) { burst(t); toast('حقيبتكِ جاهزة! أحسنتِ', 'i_pouch'); }
      }
    }
  });
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t.matches('[data-save]')) store.set(t.getAttribute('data-save'), t.value);
    if (t.matches('[data-gloss]')) {
      var q = t.value.trim();
      document.querySelectorAll('[data-gloss-list] [data-term]').forEach(function (c) { c.style.display = !q || c.getAttribute('data-term').indexOf(q) > -1 ? '' : 'none'; });
    }
  });
  document.documentElement.style.setProperty('--fs', store.get('fs', 17) + 'px');
  window.addEventListener('hashchange', route);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') sheet(false); });
  /* السحب بين الصفحات على الهاتف (يمين/يسار) */
  var sx = 0, sy = 0, st = 0, ok = false;
  main.addEventListener('touchstart', function (e) {
    var t = e.touches[0]; sx = t.clientX; sy = t.clientY; st = Date.now();
    ok = !e.target.closest('.tw, .chips, input, textarea, .flip, .diagram');
  }, { passive: true });
  main.addEventListener('touchend', function (e) {
    if (!ok || (window.innerWidth > 860 && !(window.innerHeight <= 520 && window.innerWidth > window.innerHeight))) return;
    var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx) * 0.6 || Date.now() - st > 700) return;
    var h = (location.hash || '#home').slice(1), i = ORDER.indexOf(h); if (i < 0) i = 0;
    var j = dx < 0 ? i + 1 : i - 1;   /* في الاتجاه العربي: السحب لليسار = التالي */
    if (j < 0 || j >= ORDER.length) return;
    swipeDir = dx < 0 ? 'next' : 'prev'; location.hash = ORDER[j];
  }, { passive: true });
  route();
})();
