/* دفتر يوميات نون — الدفتر التفاعلي (النسخة الثالثة): بدون مكتبات، يعمل دون إنترنت */
(function () {
  'use strict';
  var D = window.NOON_DATA, CH = D.chapters;
  var IMG = 'assets/img/';
  var WHO = {
    noon: { label: 'نون تسأل', name: 'نون' }, mom: { label: 'ماما تجيب', name: 'ماما' },
    salma: { label: 'د. سلمى تجيب', name: 'د. سلمى' }, rana: { label: 'مس رنا تجيب', name: 'مس رنا' },
    sara: { label: 'سارة تقول', name: 'سارة' }, majd: { label: 'مجد يقول', name: 'مجد' }
  };
  var BOX = { know: 'i_star', remember: 'i_heart', help: 'i_heart2', activity: 'i_flower' };
  var HOT = [['شبكة سوا', '164', 'مجانًا · للأطفال والنساء'], ['الإسعاف', '101', 'الهلال الأحمر'], ['الدفاع المدني', '102', 'حريق أو انهيار'], ['الشرطة', '100', '']];
  var ID = {}; CH.forEach(function (c, i) { ID[c.id] = i; });

  /* ---------- حفظ محلي آمن ---------- */
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem('noon:' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('noon:' + k, JSON.stringify(v)); } catch (e) {} }
  };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function chLabel(c) { return c.num === 'الختام' ? 'في الختام' : (c.num === 'للكبار' ? 'صفحة للكبار' : 'الفصل ' + c.num); }
  function refs(h) { /* إحالات الكتيّب إلى روابط داخل الدفتر */
    return h.replace(/\[\[(c\d+)\]\]/g, function (m, id) { var c = CH[ID[id]]; return c ? '<a class="xref" href="#' + id + '">(' + esc(chLabel(c)) + ')</a>' : ''; });
  }
  function tels(h) { return h.replace(/(^|[^\d])(164|101|102|100)(?!\d)/g, '$1<a class="tel" href="tel:$2">$2</a>'); }
  function rich(s) { return refs(esc(s).replace(/\*\*(.+?)\*\*/g, '<b class="hl">$1</b>')); }
  function lead(s) {
    var i = s.indexOf(':');
    if (i > 0 && i < 48) return '<b class="hl">' + esc(s.slice(0, i + 1)) + '</b>' + rich(s.slice(i + 1));
    return rich(s);
  }
  function img(n, alt, cls) { return '<img src="' + IMG + n + '.webp" alt="' + esc(alt || '') + '"' + (cls ? ' class="' + cls + '"' : '') + ' loading="lazy">'; }
  function av(who) { return '<img class="av" src="' + IMG + who + '_head.webp" alt="' + esc(WHO[who] ? WHO[who].name : '') + '">'; }

  /* ---------- كلمات القاموس داخل النص ---------- */
  var GLOSS = [];
  CH.forEach(function (c) { c.blocks.forEach(function (b) { if (b.t === 'gloss') GLOSS = GLOSS.concat(b.items); }); });
  GLOSS.sort(function (a, b) { return b[0].length - a[0].length; });
  var usedTerms = {};
  function terms(h) {
    if (!termsOn) return h;
    GLOSS.forEach(function (g, gi) {
      var w = g[0]; if (w.length < 4 || usedTerms[w]) return;
      var i = h.indexOf(w); if (i < 0) return;
      var before = h.slice(0, i); if (before.lastIndexOf('<') > before.lastIndexOf('>')) return;
      usedTerms[w] = 1;
      h = before + '<button type="button" class="term" data-term="' + gi + '">' + w + '</button>' + h.slice(i + w.length);
    });
    return h;
  }
  var termsOn = false;

  /* ---------- الكتل ---------- */
  var uid = 0;
  function block(b, ch) {
    uid++;
    var key = ch.id + ':' + uid;
    switch (b.t) {
      case 'h': return '<h2>' + esc(b.text) + '</h2>';
      case 'h3': return '<h3>' + esc(b.text) + '</h3>';
      case 'p': return '<p>' + terms(rich(b.text)) + '</p>';
      case 'quote': return '<div class="quote">' + av('noon') + '«' + esc(b.text) + '»</div>';
      case 'ul': return '<ul class="list">' + b.items.map(function (x) { return '<li><span>' + terms(lead(x)) + '</span></li>'; }).join('') + '</ul>';
      case 'ol': return '<ol class="list ol">' + b.items.map(function (x) { return '<li><span>' + lead(x) + '</span></li>'; }).join('') + '</ol>';
      case 'ask':
        var hide = b.who !== 'noon' && b.who !== 'sara' && b.who !== 'majd';
        return '<div class="bubble ' + b.who + (hide ? ' hidden' : '') + '">' + av(b.who) + '<div class="in"><div class="who">' + WHO[b.who].label + ':</div>' +
          (hide ? '<button class="reveal" data-reveal>اضغطي لتقرئي الجواب</button>' : '') + '<div class="text">' + terms(rich(b.text)) + '</div></div></div>';
      case 'box':
        var on = store.get(key, false);
        return '<div class="box ' + b.kind + '">' + img(BOX[b.kind], '', 'corner') +
          '<div class="chip">' + img(BOX[b.kind]) + esc(b.title) + '</div>' +
          (b.intro ? '<p>' + rich(b.intro) + '</p>' : '') +
          (b.items && b.items.length ? '<ul class="list">' + b.items.map(function (x) { return '<li><span>' + lead(x) + '</span></li>'; }).join('') + '</ul>' : '') +
          (b.outro ? '<div class="outro">' + rich(b.outro) + '</div>' : '') +
          (b.lines ? '<div class="lines">' + Array.apply(null, Array(Math.min(b.lines, 3))).map(function (x, i) { var k = key + ':l' + i; return '<input class="field" data-save="' + k + '" aria-label="سطر ' + (i + 1) + '" value="' + esc(store.get(k, '')) + '">'; }).join('') + '</div>' : '') +
          (b.kind === 'activity' ? '<label class="tick"><input type="checkbox" data-save-check="' + key + '"' + (on ? ' checked' : '') + '> عملنا هذا النشاط معًا</label>' : '') +
          '</div>';
      case 'table':
        return '<div class="tw"><table><thead><tr>' + b.head.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
          b.rows.map(function (r) { return '<tr>' + r.map(function (x) { return '<td>' + rich(x) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
      case 'steps':
        var chk = b.kind === 'checklist';
        return '<div class="scards' + (b.items.length === 4 ? ' four' : '') + '">' + b.items.map(function (s, i) {
          var k = key + ':' + i, c = chk && store.get(k, false);
          return '<div class="scard s' + (i % 4) + (c ? ' on' : '') + '">' +
            (chk ? '<label class="sbox"><input type="checkbox" data-save-check="' + k + '"' + (c ? ' checked' : '') + ' aria-label="' + esc(s[0] || s[1]) + '"></label>' : '<span class="snum">' + (i + 1) + '</span>') +
            '<div class="sim">' + img(b.imgs[i] ? 'il/' + b.imgs[i] : 'i_star') + '</div>' +
            (s[0] ? '<b>' + esc(s[0]) + '</b>' : '') + '<p>' + rich(s[1]) + '</p></div>';
        }).join('') + '</div>';
      case 'illus': return '<figure class="illus">' + img(b.img) + '</figure>';
      case 'spot': return '<figure class="spot">' + img(b.img) + '</figure>';
      case 'stations':
        return '<div class="stations">' + b.items.map(function (s, i) { return '<div class="card"><span class="snum">' + (i + 1) + '</span><b>' + esc(s[0]) + '</b><p>' + rich(s[1]) + '</p></div>'; }).join('') + '</div>';
      case 'chips':
        return '<div class="chips">' + b.items.map(function (c) { return '<span>' + esc(c) + '</span>'; }).join('') + '</div>';
      case 'checklist':
        return '<div class="list" style="gap:8px">' + b.items.map(function (c, i) {
          var k = key + ':' + i, on = store.get(k, false);
          return '<label class="check' + (on ? ' on' : '') + '"><input type="checkbox" data-save-check="' + k + '"' + (on ? ' checked' : '') + '><b>' + esc(c[0]) + '</b><span>' + esc(c[1]) + '</span></label>';
        }).join('') + '</div>';
      case 'hotlines':
        return '<div class="hot"><b class="hot-t">' + esc(b.title) + '</b>' + hotGrid() + b.lines.filter(function (l) { return l.indexOf('164') < 0; }).map(function (l) { return '<p>' + rich(l) + '</p>'; }).join('') + '</div>';
      case 'qa':
        return '<details class="qa"><summary>' + esc(b.q) + '</summary><div class="ans">' + av(b.who) + '<p><b class="hl">' + WHO[b.who].name + ':</b> ' + terms(rich(b.a)) + '</p></div></details>';
      case 'myth':
        return '<button class="flip" data-flip aria-label="اقلبي البطاقة"><div class="f"><div class="s front"><small>ما سمعته (خرافة)</small><p>' + esc(b.myth) + '</p><em>اضغطي لتعرفي الحقيقة</em></div>' +
          '<div class="s back"><small>الحقيقة</small><p>' + esc(b.fact) + '</p></div></div></button>';
      case 'calendar':
        return '<div class="tw cal"><table><thead><tr><th>الشهر</th><th>أول يوم</th><th>آخر يوم</th><th>كيف شعرت؟</th></tr></thead><tbody>' +
          b.items.map(function (m, i) {
            function f(n) { var k = 'cal:' + i + ':' + n; return '<td><input type="text" data-save="' + k + '" value="' + esc(store.get(k, '')) + '" aria-label="' + esc(m) + '"></td>'; }
            return '<tr><td>' + esc(m) + '</td>' + f(0) + f(1) + f(2) + '</tr>';
          }).join('') + '</tbody></table></div><p class="muted">تُحفظ ملاحظاتكِ على هذا الجهاز فقط.</p>';
      case 'letter':
        return '<label class="card letterbox"><b>' + esc(b.title) + '</b><textarea data-save="' + key + '">' + esc(store.get(key, '')) + '</textarea></label>';
      case 'form':
        return '<div class="card formcard"><b>' + esc(b.title) + '</b>' + b.fields.map(function (f, i) {
          if (f.indexOf('☐') >= 0 || f.length > 60) return '<p class="muted">' + esc(f.replace(/☐\s*/g, '◻ ')) + '</p>';
          var k = key + ':' + i; return '<label class="frow"><span>' + esc(f) + '</span><input class="field" data-save="' + k + '" value="' + esc(store.get(k, '')) + '"></label>';
        }).join('') + '</div>';
      case 'diary':
        var sig = b.paras[b.paras.length - 1];
        return '<div class="diary"><small>صفحة من دفتري</small><b>' + esc(b.title) + '</b>' + b.paras.slice(0, -1).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '<em>' + esc(sig) + '</em></div>';
      case 'support':
        return '<div class="grid3 support">' + b.items.map(function (s, i) { return '<div class="card s' + (i % 4) + '"><b>' + tels(esc(s[0])) + '</b><p>' + esc(s[1]) + '</p></div>'; }).join('') + '</div>';
      case 'qr':
        return '<div class="qrbox"><img src="' + IMG + 'qr_help.webp" alt="رمز QR لخريطة نقاط الاتصال"><div><b>' + esc(b.title) + '</b><p>' + esc(b.text) + '</p>' +
          '<a class="btn" href="https://docs.google.com/presentation/d/1nvyZfcJeiUMbUXyJ8M7q-dmUPgriTbbp/edit?slide=id.p1#slide=id.p1" target="_blank" rel="noopener">افتحي الخريطة (مع شخص كبير)</a>' +
          (b.note ? '<p class="muted">' + esc(b.note) + '</p>' : '') + '</div></div>';
      case 'invite':
        return '<div class="invite"><small>' + esc(b.kicker) + '</small><b>' + esc(b.title) + '</b><p>' + esc(b.text) + '</p></div>';
      case 'replies':
        return '<div class="replies">' + b.items.map(function (r) { return '<div>' + esc(r) + '</div>'; }).join('') + '</div>';
      case 'gloss':
        return '<div class="grid2 glossg" data-gloss-list>' + b.items.map(function (g) { return '<div class="card" data-gterm="' + esc(g[0] + ' ' + g[1]) + '"><b>' + esc(g[0]) + '</b><p>' + esc(g[1]) + '</p></div>'; }).join('') + '</div>';
      case 'lettercard':
        return '<div class="lettercard"><p class="lead">' + esc(b.lead) + '</p><p>' + esc(b.text) + '</p></div>';
      case 'tips':
        return '<div class="grid2 tips">' + b.items.map(function (t, i) { return '<div class="tip t' + (i % 2) + '"><div><span class="snum">' + (i + 1) + '</span><b>' + esc(t[0]) + '</b></div><p>' + rich(t[1]) + '</p></div>'; }).join('') + '</div>';
      case 'introcard': return '<div class="introcard">' + rich(b.text) + '</div>';
      case 'fears':
        return '<div class="fears">' + b.items.map(function (f, i) { return '<div class="fear"><div class="fh"><span class="snum">' + (i + 1) + '</span><b>' + esc(f[0]) + '</b></div><p>' + rich(f[1]) + '</p></div>'; }).join('') + '</div>';
      case 'diagram':
        return '<div class="diagram"><img src="' + IMG + 'uterus.webp" alt="رسم للرحم والمبيضين">' +
          [['قناة فالوب', 14, 4], ['قناة فالوب', 86, 4], ['المبيض', 12, 60, 'p'], ['المبيض', 88, 60, 'p'], ['الرحم', 50, 14, 'p'], ['بطانة الرحم (الفرشة)', 50, 44], ['عنق الرحم', 80, 82], ['المهبل', 75, 96]]
            .map(function (l) { return '<span class="' + (l[3] || '') + '" style="left:' + l[1] + '%;top:' + l[2] + '%">' + l[0] + '</span>'; }).join('') + '</div>';
    }
    return '';
  }
  function hotGrid() {
    return '<div class="hotgrid">' + HOT.map(function (h) { return '<a href="tel:' + h[1] + '"><span>' + h[0] + '</span><b>' + h[1] + '</b><small>' + h[2] + '</small></a>'; }).join('') + '</div>';
  }

  /* ---------- الترتيب والتقدم ---------- */
  var ORDER = ['home'];
  CH.forEach(function (c) { if (c.id === 'c13') ORDER.push('part2'); ORDER.push(c.id); });
  ORDER.push('notes', 'end');
  var TITLES = { home: 'دفتر يوميات نون', part2: D.part2.title, notes: D.notes.title, end: 'رسالة الختام' };
  CH.forEach(function (c) { TITLES[c.id] = c.title; });
  var KIDS = CH.filter(function (c) { return c.part === 1 || c.part === 2; });
  function doneSet() { return store.get('done', {}); }
  function marks() { return store.get('marks', {}); }
  function updateProgress() {
    var d = doneSet(), n = KIDS.filter(function (c) { return d[c.id]; }).length;
    var bar = document.querySelector('.prog i'); if (bar) bar.style.width = Math.round(n / KIDS.length * 100) + '%';
    var pl = document.getElementById('progLabel'); if (pl) pl.textContent = n + ' من ' + KIDS.length;
    document.querySelectorAll('[data-nav]').forEach(function (a) { a.classList.toggle('done', !!d[a.getAttribute('data-nav')]); });
  }
  function toast(msg, icon) {
    var t = document.createElement('div'); t.className = 'badge-toast'; t.setAttribute('role', 'status');
    t.innerHTML = '<img src="' + IMG + (icon || 'i_star') + '.webp" alt="">' + esc(msg);
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2600);
  }

  function saveOwner() {
    var inp = document.getElementById('ownerIn'); if (!inp) return;
    var v = inp.value.trim(); inp.value = v; store.set('owner', v);
    var ok = document.querySelector('.ownerok');
    if (ok) { ok.textContent = v ? '✓ تم الحفظ' : 'تم مسح الاسم'; ok.classList.add('on'); clearTimeout(saveOwner.t); saveOwner.t = setTimeout(function () { ok.classList.remove('on'); }, 2200); }
    inp.blur();
  }
  document.addEventListener('focusin', function (e) { if (e.target.id === 'hsIn') openSearch(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target && e.target.id === 'ownerIn') { e.preventDefault(); saveOwner(); } });

  /* ---------- القائمة الجانبية ---------- */
  var main = document.getElementById('main');
  function navItem(id, ic, title, small, cur, d) {
    return '<a class="navitem' + (cur === id ? ' on' : '') + (d && d[id] ? ' done' : '') + '" data-nav="' + id + '" href="#' + id + '">' + ic +
      '<span>' + esc(title) + (small ? '<small>' + esc(small) + '</small>' : '') + '</span><i class="ok" aria-hidden="true"></i></a>';
  }
  function navHead(t) { return '<div class="navhead">' + esc(t) + '</div>'; }
  function renderNav(cur) {
    var d = doneSet();
    var html = '<a class="navitem' + (cur === 'home' ? ' on' : '') + '" href="#home"><img src="' + IMG + 'noon_head.webp" alt="" style="border-radius:50%"><span>البداية<small>رسالة نون ورفقاء الرحلة</small></span><i class="ok" aria-hidden="true" style="visibility:hidden"></i></a>';
    var part = 0;
    CH.forEach(function (c) {
      if (c.part !== part) {
        part = c.part;
        html += navHead(part === 1 ? 'الجزء الأول' : part === 2 ? 'الجزء الثاني: عندما تصعب الأيام' : part === 0 ? 'في الختام' : 'صفحات للكبار');
        if (part === 2) html += navItem('part2', img('i_heart'), D.part2.title, 'بداية الجزء الثاني', cur);
      }
      html += navItem(c.id, img('i_' + c.icon), c.title, chLabel(c), cur, d);
    });
    html += navHead('صفحات لي') + navItem('notes', img('i_notebook'), D.notes.title, 'أكتب ما يخطر في بالي', cur) + navItem('end', img('i_heart'), 'رسالة الختام من نون', '', cur);
    document.getElementById('nav').innerHTML = html;
    var sl = document.getElementById('sheetList'); if (sl) sl.innerHTML = html;
  }
  function setChrome(h) {
    var i = ORDER.indexOf(h), mt = document.getElementById('mTitle');
    if (mt) mt.textContent = TITLES[h] || 'دفتر يوميات نون';
    var pv = document.getElementById('tbPrev'), nx = document.getElementById('tbNext');
    if (pv) { pv.classList.toggle('off', i <= 0); pv.href = '#' + ORDER[Math.max(0, i - 1)]; }
    if (nx) { nx.classList.toggle('off', i >= ORDER.length - 1); nx.href = '#' + ORDER[Math.min(ORDER.length - 1, i + 1)]; }
    document.querySelectorAll('[data-tb]').forEach(function (t) { t.classList.toggle('on', t.getAttribute('data-tb') === h); });
    var sp = document.getElementById('sheetProg'), d = doneSet();
    if (sp) sp.textContent = 'أنجزتِ ' + KIDS.filter(function (c) { return d[c.id]; }).length + ' من ' + KIDS.length;
  }
  function sheet(open) {
    var sh = document.getElementById('sheet'); if (!sh) return;
    sh.classList.toggle('open', open); document.body.classList.toggle('sheet-on', open); sh.setAttribute('aria-hidden', open ? 'false' : 'true');
    if (open) { var on = sh.querySelector('.navitem.on'); if (on) on.scrollIntoView({ block: 'center' }); }
  }
  function pager(h) {
    var i = ORDER.indexOf(h), p = ORDER[i - 1], n = ORDER[i + 1];
    return '<nav class="pager">' + (p ? '<a href="#' + p + '"><small>السابق</small><b>' + esc(TITLES[p]) + '</b></a>' : '') +
      (n ? '<a class="next" href="#' + n + '"><small>التالي</small><b>' + esc(TITLES[n]) + '</b></a>' : '') + '</nav>';
  }

  /* ---------- الصفحات ---------- */
  var MATES = [['noon', 0], ['mom', 1], ['salma', 2], ['rana', 3]];
  function mateCard(key, name, desc, note) {
    return '<button type="button" class="card mate-card-btn" data-mate-full="' + IMG + key + '_full.webp" data-mate-name="' + esc(name) + '" data-mate-desc="' + esc(desc) + '">' + av(key) +
      '<div><b>' + esc(name) + '</b>' + (note ? '<small class="mnote">' + esc(note) + '</small>' : '') + '<p>' + esc(desc) + '</p><small class="more">اضغطي لتتعرّفي ' + (key === 'majd' ? 'عليه' : 'عليها') + ' ←</small></div></button>';
  }
  function hcard(c, d, m) {
    return '<a class="hcard' + (d[c.id] ? ' done' : '') + '" href="#' + c.id + '">' + (m[c.id] ? '<i class="mk" aria-label="محفوظ">★</i>' : '') + img('i_' + c.icon) + '<small>' + esc(chLabel(c)) + '</small><b>' + esc(c.title) + '</b><span>' + esc(c.sub) + '</span></a>';
  }
  function homePage() {
    var d = doneSet(), m = marks(), last = store.get('last', null), L = D.letter;
    var comp2 = D.companions2.paras;
    var html = '<section class="welcome"><img src="' + IMG + 'noon_happy.webp" alt="نون">' +
      '<div><small class="kick">الصفحة الأولى من دفتري</small><h1>' + esc(L.title) + '</h1>' + L.paras.map(function (p) {
        if (/لـِ?\s*:/.test(p)) return '<div class="ownerline"><label for="ownerIn">' + esc(p.replace(/[.…\s]+$/, '')) + '</label><input class="field" id="ownerIn" data-save="owner" value="' + esc(store.get('owner', '')) + '" placeholder="اكتبي اسمكِ" enterkeyhint="done"><button type="button" class="ownersave" data-owner-save>حفظ</button><span class="ownerok" role="status" aria-live="polite"></span></div>';
        if (p.indexOf('صديقتكِ') === 0) return '<b class="sig">' + esc(p) + '</b>';
        return '<p>' + esc(p) + '</p>';
      }).join('') + '</div></section>';
    if (last && last.h && last.h !== 'home' && TITLES[last.h]) html += '<a class="resume" href="#' + last.h + '">' + img('i_star') + '<span><small>أكملي من حيث توقفتِ</small><b>' + esc(TITLES[last.h]) + '</b></span><i>←</i></a>';
    var mk = CH.filter(function (c) { return m[c.id]; });
    if (mk.length) html += '<h2 class="sec">فصولي المحفوظة ★</h2><div class="home-grid">' + mk.map(function (c) { return hcard(c, d, m); }).join('') + '</div>';
    html += '<h2 class="sec">رفقاء الرحلة</h2><div class="mates">' +
      D.companions.map(function (p, i) { return mateCard(MATES[i][0], p[0], p[1] + ' ' + p[2]); }).join('') +
      mateCard('majd', 'مجد', comp2[2] + ' ' + comp2[4], 'من الجزء الثاني') + mateCard('sara', 'سارة', comp2[7] + ' ' + comp2[9], 'من الجزء الثاني') + '</div>';
    html += '<h2 class="sec">كيف أقرأ هذا الدفتر؟</h2><div class="howto"><p>' + esc(D.howto[0]) + '</p><div class="grid2">' +
      [['know', D.howto[2]], ['remember', D.howto[3]], ['help', D.howto[4]], ['activity', D.howto[5]]].map(function (x) {
        var t = x[1].split(/(?<=[؟!])\s|\s(?=معلومة|فكرة|علامات|شيء)/); return '<div class="box ' + x[0] + ' mini"><div class="chip">' + img(BOX[x[0]]) + esc(t[0]) + '</div><p>' + esc(t.slice(1).join(' ')) + '</p></div>';
      }).join('') + '</div></div>';
    html += '<h2 class="sec">فهرس الرحلة <small>أنجزتِ <span id="progLabel"></span></small></h2>';
    var groups = [[1, 'الجزء الأول'], [2, 'الجزء الثاني: عندما تصعب الأيام'], [0, 'في الختام'], [3, 'صفحات للكبار']];
    groups.forEach(function (g) {
      html += '<h3 class="parth">' + esc(g[1]) + '</h3><div class="home-grid">' + (g[0] === 2 ? '<a class="hcard part" href="#part2">' + img('i_heart') + '<small>بداية الجزء الثاني</small><b>' + esc(D.part2.title) + '</b><span>' + esc(D.part2.sub) + '</span></a>' : '') +
        CH.filter(function (c) { return c.part === g[0]; }).map(function (c) { return hcard(c, d, m); }).join('') + '</div>';
    });
    html += '<p class="muted note">' + esc(D.index_note) + '</p>';
    return html;
  }

  function chapterPage(i) {
    var c = CH[i], d = doneSet(), m = marks(), col = i % 2 ? 'pink' : 'blue';
    uid = 0; usedTerms = {}; termsOn = c.part === 1 || c.part === 2;
    var face = c.guide === 'noon' ? 'noon_happy' : c.guide + '_head';
    var html = '<section class="opener ' + col + '"><div class="txt"><span class="chipw">' + esc(chLabel(c)) + '</span><h1>' + esc(c.title) + '</h1><p>' + esc(c.sub) + '</p>' +
      '<button class="markbtn' + (m[c.id] ? ' on' : '') + '" data-mark="' + c.id + '">' + (m[c.id] ? '★ محفوظ في صفحاتي' : '☆ احفظي هذا الفصل') + '</button></div>' +
      img('i_' + c.icon, '', 'ic') + '<img class="face' + (c.guide === 'noon' ? ' full' : '') + '" src="' + IMG + face + '.webp" alt=""></section>' +
      (c.quote ? '<div class="quote">' + av('noon') + '«' + esc(c.quote) + '»</div>' : '');
    var body = '', B = c.blocks, firstSpace = true, bi = 0;
    while (bi < B.length) {
      var b = B[bi];
      if (b.t === 'h3' && B[bi + 1] && B[bi + 1].t === 'table' && B[bi + 1].head[0] === 'المساحة') {
        if (firstSpace) {
          firstSpace = false;
          var regs = []; for (var q = bi; q < B.length; q++) if (B[q].t === 'h3' && B[q + 1] && B[q + 1].t === 'table' && B[q + 1].head[0] === 'المساحة') regs.push(B[q].text);
          body += '<div class="sfilter" data-b="' + bi + '"><input class="search" type="search" placeholder="ابحثي عن مساحة آمنة بالاسم أو الشريك…" data-space-q aria-label="بحث في المساحات الآمنة">' +
            '<div class="chips rchips"><button class="on" data-region="">كل المناطق</button>' + regs.map(function (r) { return '<button data-region="' + esc(r) + '">' + esc(r) + '</button>'; }).join('') + '</div></div>';
        }
        body += '<section class="region" data-region-box="' + esc(b.text) + '" data-b="' + bi + '">' + block(b, c) + block(B[bi + 1], c) + '</section>';
        bi += 2; continue;
      }
      if (b.t === 'gloss' && !body.match(/data-gloss-q/)) body += '<input class="search" type="search" placeholder="ابحثي عن كلمة…" data-gloss-q aria-label="بحث في القاموس">';
      var h = block(b, c);
      if (h) body += h.replace(/^<(\w+)/, '<$1 data-b="' + bi + '"');
      bi++;
    }
    html += '<div class="blocks">' + body + '</div>';
    if (c.part === 1 || c.part === 2) html += '<div class="done-bar"><button class="done-btn' + (d[c.id] ? ' on' : '') + '" data-done="' + c.id + '"><span>' + (d[c.id] ? '✓' : '') + '</span>' + (d[c.id] ? 'أنجزتُ هذا الفصل!' : 'أنجزتُ هذا الفصل؟ اضغطي هنا') + '</button></div>';
    return html + pager(c.id);
  }

  function part2Page() {
    var P = D.part2.paras;
    return '<section class="opener pink part2op"><div class="txt"><span class="chipw">الجزء الثاني</span><h1>' + esc(D.part2.title) + '</h1><p>' + esc(D.part2.sub) + '</p></div><img class="face full" src="' + IMG + 'noon_happy.webp" alt=""></section>' +
      '<div class="blocks"><div class="diary"><small>' + esc(P[0]) + '</small>' + P.slice(1, -2).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '<em>' + esc(P[P.length - 2]) + '</em></div>' +
      '<h2>' + esc(D.companions2.title) + '</h2><p class="muted">' + esc(D.companions2.kicker) + '</p><div class="mates two">' +
      mateCard('majd', 'مجد · 13 سنة', D.companions2.paras[2] + ' ' + D.companions2.paras[4]) + mateCard('sara', 'سارة · 12 سنة', D.companions2.paras[7] + ' ' + D.companions2.paras[9]) + '</div></div>' + pager('part2');
  }
  function notesPage() {
    return '<section class="opener blue"><div class="txt"><span class="chipw">' + esc(D.notes.kicker) + '</span><h1>' + esc(D.notes.title) + '</h1><p>' + refs(esc(D.notes.text)) + '</p></div>' + img('i_notebook', '', 'ic') + '<img class="face full" src="' + IMG + 'noon_explain.webp" alt=""></section>' +
      '<div class="blocks"><textarea class="notes" data-save="notes:1" placeholder="اكتبي هنا…" aria-label="أسئلتي وأفكاري">' + esc(store.get('notes:1', '')) + '</textarea><p class="muted">تُحفظ على هذا الجهاز فقط، ولا تُرسل لأي مكان.</p></div>' + pager('notes');
  }
  function endPage() {
    var d = doneSet(), n = KIDS.filter(function (c) { return d[c.id]; }).length, E = D.closing;
    return '<section class="welcome"><img src="' + IMG + 'noon_hug.webp" alt="نون"><div><small class="kick">آخر صفحة في دفتري</small><h1>' + esc(E.title) + '</h1><p class="sub">' + esc(E.sub) + '</p>' +
      E.paras.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '<b class="sig">أحبّكِ، وأفتخر بكِ. صديقتكِ، نون</b></div></section>' +
      '<h2 class="sec">تذكّري ثلاثة أشياء:</h2><div class="grid3 three">' +
      [['i_star', 'جسمكِ طبيعي'], ['i_heart', 'سؤالكِ مهم'], ['i_flower', 'لستِ وحدكِ']].map(function (x) { return '<div class="card">' + img(x[0]) + '<b>' + x[1] + '</b></div>'; }).join('') + '</div>' +
      '<div class="box know" style="margin-top:18px"><div class="chip">' + img('i_star') + 'رحلتكِ</div><p>أنجزتِ ' + n + ' من ' + KIDS.length + ' فصلًا. ' + (n === KIDS.length ? 'أحسنتِ! أكملتِ الدفتر كله.' : 'يمكنكِ العودة إلى أي فصل في أي وقت.') + '</p></div>' +
      '<div class="hot" style="margin-top:18px"><b class="hot-t">تحتاجين مساعدة؟</b>' + hotGrid() + '</div>' +
      '<p class="muted" style="margin-top:16px">' + esc(D.back.lines[3] || 'المعلومات في هذا الدفتر توعوية عامة، ولا تغني عن استشارة الطبيبة عند الحاجة.') + '</p>' + pager('end');
  }

  /* ---------- البحث ---------- */
  var IDX = null;
  function strip(s) { return String(s).replace(/\[\[c\d+\]\]/g, '').replace(/\*\*/g, ''); }
  function blockText(b) {
    var out = [];
    (function walk(x) { if (typeof x === 'string') out.push(strip(x)); else if (Array.isArray(x)) x.forEach(walk); else if (x && typeof x === 'object') Object.keys(x).forEach(function (k) { if (k !== 't' && k !== 'kind' && k !== 'who' && k !== 'img' && k !== 'imgs') walk(x[k]); }); })(b);
    return out.join(' · ');
  }
  function normMap(s) {
    var n = '', m = [];
    for (var i = 0; i < s.length; i++) { var c = s[i]; if (/[\u064B-\u0652\u0640]/.test(c)) continue; n += norm(c); m.push(i); }
    m.push(s.length); return { n: n, m: m };
  }
  function findSpan(t, q) { var nm = normMap(t), i = nm.n.indexOf(q); if (i < 0) return null; return [nm.m[i], nm.m[i + q.length - 1] + 1]; }
  function norm(s) { return s.replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي'); }
  function buildIdx() {
    IDX = [];
    CH.forEach(function (c) {
      IDX.push({ h: c.id, b: -1, ch: c, text: c.title + ' · ' + c.sub, t: 'title' });
      c.blocks.forEach(function (b, i) { var tx = blockText(b); if (tx.trim()) IDX.push({ h: c.id, b: i, ch: c, text: tx }); });
    });
    IDX.forEach(function (r) { r.n = norm(r.text); });
  }
  function search(q) {
    if (!IDX) buildIdx();
    var nq = norm(q.trim()); if (nq.length < 2) return [];
    var words = nq.split(/\s+/), res = [];
    IDX.forEach(function (r) {
      if (words.every(function (w) { return r.n.indexOf(w) > -1; })) res.push(r);
    });
    return res.slice(0, 60);
  }
  function snippet(r, q) {
    var t = r.text, sp = findSpan(t, norm(q.trim().split(/\s+/)[0])) || [0, 0], i = sp[0], k = sp[1];
    var s = Math.max(0, i - 50), e = Math.min(t.length, k + 70);
    return esc((s > 0 ? '…' : '') + t.slice(s, i)) + '<mark>' + esc(t.slice(i, k)) + '</mark>' + esc(t.slice(k, e) + (e < t.length ? '…' : ''));
  }
  var hsT;
  function hsEls() { return { inp: document.getElementById('hsIn'), pan: document.getElementById('hsPanel'), bk: document.getElementById('hsBack') }; }
  function placePanel() {
    var e = hsEls(), bar = document.querySelector('.bar').getBoundingClientRect(), box = document.querySelector('.hsearch').getBoundingClientRect();
    e.pan.style.top = (bar.bottom + 6) + 'px';
    if (window.innerWidth > 860) { var w = Math.max(box.width, 560); e.pan.style.width = w + 'px'; e.pan.style.left = Math.max(10, Math.min(box.left + box.width / 2 - w / 2, window.innerWidth - w - 10)) + 'px'; e.pan.style.right = 'auto'; }
    else { e.pan.style.left = '8px'; e.pan.style.right = '8px'; e.pan.style.width = 'auto'; }
  }
  function openSearch() {
    var e = hsEls(); if (!e.inp) return;
    if (document.activeElement !== e.inp) e.inp.focus();
    placePanel(); e.pan.hidden = false; e.bk.hidden = false; document.body.classList.add('hs-on'); runSearch(e.inp.value);
  }
  function closeSearch() { var e = hsEls(); e.pan.hidden = true; e.bk.hidden = true; document.body.classList.remove('hs-on'); e.inp.blur(); }
  function recent() { return store.get('recent', []); }
  function addRecent(q) { q = q.trim(); if (q.length < 2) return; var r = recent().filter(function (x) { return x !== q; }); r.unshift(q); store.set('recent', r.slice(0, 6)); }
  function chip(q, cls) { return '<button type="button" class="hchip' + (cls ? ' ' + cls : '') + '" data-hq="' + esc(q) + '">' + esc(q) + '</button>'; }
  function runSearch(q) {
    var e = hsEls(), box = e.pan; e.pan.scrollTop = 0;
    document.querySelector('[data-hs-clear]').hidden = !q;
    if (!q.trim()) {
      var rc = recent(), h = '';
      if (rc.length) h += '<div class="hsec"><div class="hsh">آخر ما بحثتِ عنه <button type="button" class="hsclr" data-hs-forget>مسح</button></div><div class="hchips">' + rc.map(function (x) { return chip(x, 'rc'); }).join('') + '</div></div>';
      h += '<div class="hsec"><div class="hsh">كلمات من الدفتر</div><div class="hchips">' + GLOSS.map(function (g) { return chip(g[0]); }).join('') + '</div></div>';
      h += '<div class="hsec"><div class="hsh">انتقلي إلى فصل</div><div class="hchaps">' + KIDS.map(function (c) { return '<a class="hchap" href="#' + c.id + '">' + img('i_' + c.icon) + '<span>' + esc(c.title) + '</span></a>'; }).join('') + '</div></div>';
      box.innerHTML = h; return;
    }
    var r = search(q);
    if (q.trim().length < 2) { box.innerHTML = '<p class="muted hsmsg">اكتبي حرفين أو أكثر…</p>'; return; }
    if (!r.length) { box.innerHTML = '<p class="muted hsmsg">لم أجد شيئًا. جرّبي كلمة أخرى، أو اسألي شخصًا كبيرًا تثقين به.</p>'; return; }
    box.innerHTML = '<p class="muted hsmsg">' + r.length + (r.length === 60 ? '+' : '') + ' نتيجة</p>' + r.map(function (x) {
      return '<a class="sres" href="#' + x.h + (x.b >= 0 ? '/' + x.b : '') + '" data-q="' + esc(q) + '"><small>' + esc(chLabel(x.ch)) + ' · ' + esc(x.ch.title) + '</small><span>' + snippet(x, q) + '</span></a>';
    }).join('');
  }
  window.addEventListener('resize', function () { if (!hsEls().pan.hidden) placePanel(); });
  var pendingQ = '';
  function markIn(el, q) {
    var w = q.trim().split(/\s+/)[0]; if (!w) return;
    var nw = norm(w), walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (n) {
      var sp = findSpan(n.nodeValue, nw); if (!sp) return;
      var mk = document.createElement('mark'); mk.className = 'found';
      var r = document.createRange(); r.setStart(n, sp[0]); r.setEnd(n, sp[1]); try { r.surroundContents(mk); } catch (e) {}
    });
  }

  /* ---------- التوجيه ---------- */
  var swipeDir = '', lastH = '';
  function route() {
    var full = (location.hash || '#home').slice(1), parts = full.split('/'), h = parts[0], bi = parts[1], i = ID[h];
    if (i !== undefined) main.innerHTML = chapterPage(i);
    else if (h === 'part2') main.innerHTML = part2Page();
    else if (h === 'notes') main.innerHTML = notesPage();
    else if (h === 'end') main.innerHTML = endPage();
    else { h = 'home'; main.innerHTML = homePage(); }
    renderNav(h); updateProgress(); setChrome(h); sheet(false);
    if (swipeDir) { main.classList.remove('swipe-next', 'swipe-prev'); void main.offsetWidth; main.classList.add('swipe-' + swipeDir); swipeDir = ''; }
    observe();
    document.title = (h !== 'home' ? TITLES[h] + ' · ' : '') + 'دفتر يوميات نون';
    if (h !== lastH) { store.set('last', { h: h }); lastH = h; }
    var target = bi !== undefined ? main.querySelector('[data-b="' + bi + '"]') : null;
    if (target) {
      main.querySelectorAll('.blocks > *').forEach(function (el) { el.classList.add('in-view'); });
      target.querySelectorAll('details').forEach(function (x) { x.open = true; });
      target.querySelectorAll('.bubble.hidden').forEach(function (x) { x.classList.remove('hidden'); var r = x.querySelector('[data-reveal]'); if (r) r.remove(); });
      if (pendingQ) markIn(target, pendingQ);
      target.classList.add('flash');
      setTimeout(function () { target.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 60);
      pendingQ = '';
    } else { window.scrollTo(0, 0); }
    main.focus({ preventScroll: true });
  }

  /* ---------- ظهور تدريجي ---------- */
  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in-view'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 }) : null;
  function observe() {
    main.querySelectorAll('.blocks > *').forEach(function (el, i) {
      if (!io) { el.classList.add('in-view'); return; }
      el.style.transitionDelay = (i < 4 ? i * 70 : 0) + 'ms'; io.observe(el);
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

  /* ---------- نوافذ: المساعدة وتعريف الكلمة ---------- */
  function modal(html) {
    var m = document.getElementById('modal'); m.querySelector('.mbody').innerHTML = html; m.hidden = false;
    requestAnimationFrame(function () { m.classList.add('show'); }); m.querySelector('.mx').focus();
  }
  function closeModal() { var m = document.getElementById('modal'); m.classList.remove('show'); setTimeout(function () { m.hidden = true; }, 200); }
  function helpModal() {
    modal('<b class="mt">أحتاج مساعدة</b><p>إذا شعرتِ بالخطر أو الخوف، أو لم تجدي من تثقين به، اتصلي الآن:</p>' + hotGrid() +
      '<p>ويمكنكِ أيضًا الذهاب إلى أقرب مساحة آمنة للنساء والفتيات، أو التحدّث مع شخص كبير تثقين به.</p>' +
      '<a class="btn" href="#c17">أين أجد المساعدة؟ (الأماكن ورمز نقاط الاتصال)</a>');
  }

  /* ---------- التفاعل ---------- */
  document.addEventListener('click', function (e) {
    var t;
    if (e.target.closest('[data-sheet-open]')) { sheet(true); return; }
    if (e.target.closest('[data-sheet-close]')) { sheet(false); return; }
    if (e.target.closest('[data-search-open]')) { openSearch(); return; }
    if (e.target.closest('[data-search-close]')) { closeSearch(); return; }
    if (e.target.closest('[data-help]')) { helpModal(); return; }
    if (e.target.closest('.mx') || e.target.id === 'modal') { closeModal(); return; }
    t = e.target.closest('[data-hq]'); if (t) { var hi = document.getElementById('hsIn'); hi.value = t.getAttribute('data-hq'); hi.focus(); runSearch(hi.value); return; }
    if (e.target.closest('[data-hs-forget]')) { store.set('recent', []); runSearch(''); document.getElementById('hsIn').focus(); return; }
    if (e.target.closest('[data-hs-clear]')) { var hc = document.getElementById('hsIn'); hc.value = ''; hc.focus(); runSearch(''); return; }
    if (e.target.closest('[data-hs-close]')) { closeSearch(); return; }
    t = e.target.closest('.hchap'); if (t) { closeSearch(); return; }
    t = e.target.closest('.sres'); if (t) { pendingQ = t.getAttribute('data-q'); addRecent(pendingQ); closeSearch(); if (location.hash === t.getAttribute('href')) route(); return; }
    t = e.target.closest('#modal a.btn'); if (t) { closeModal(); return; }
    t = e.target.closest('[data-term]');
    if (t) { var g = GLOSS[+t.getAttribute('data-term')]; modal('<small class="kick">من قاموس نون الصغير</small><b class="mt">' + esc(g[0]) + '</b><p>' + esc(g[1]) + '</p><a class="btn" href="#c19">افتحي القاموس كله</a>'); return; }
    t = e.target.closest('[data-reveal]'); if (t) { t.closest('.bubble').classList.remove('hidden'); t.remove(); return; }
    t = e.target.closest('[data-flip]'); if (t) { t.classList.toggle('on'); if (t.classList.contains('on') && !t.dataset.seen) { t.dataset.seen = 1; burst(t); } return; }
    t = e.target.closest('[data-region]');
    if (t) {
      var r = t.getAttribute('data-region'); t.parentNode.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === t); });
      main.querySelectorAll('[data-region-box]').forEach(function (s) { s.hidden = !!r && s.getAttribute('data-region-box') !== r; });
      return;
    }
    t = e.target.closest('[data-mark]');
    if (t) {
      var id = t.getAttribute('data-mark'), m = marks(); m[id] = !m[id]; if (!m[id]) delete m[id]; store.set('marks', m);
      t.classList.toggle('on', !!m[id]); t.textContent = m[id] ? '★ محفوظ في صفحاتي' : '☆ احفظي هذا الفصل';
      if (m[id]) toast('حفظتِ الفصل في صفحتكِ الأولى', 'i_star'); return;
    }
    t = e.target.closest('[data-done]');
    if (t) {
      var did = t.getAttribute('data-done'), d = doneSet(); d[did] = !d[did]; store.set('done', d);
      t.classList.toggle('on', d[did]); t.innerHTML = '<span>' + (d[did] ? '✓' : '') + '</span>' + (d[did] ? 'أنجزتُ هذا الفصل!' : 'أنجزتُ هذا الفصل؟ اضغطي هنا');
      updateProgress(); if (d[did]) { burst(t); toast('رائع! أضفتِ نجمة جديدة إلى دفتركِ', 'i_star'); }
      return;
    }
    t = e.target.closest('[data-owner-save]');
    if (t) { saveOwner(); return; }
    t = e.target.closest('[data-font]');
    if (t) {
      var fs = Math.min(22, Math.max(15, store.get('fs', 17) + (+t.getAttribute('data-font'))));
      store.set('fs', fs); document.documentElement.style.setProperty('--fs', fs + 'px');
    }
  });
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t.matches('[data-save-check]')) {
      store.set(t.getAttribute('data-save-check'), t.checked);
      var l = t.closest('.check, .scard'); if (l) l.classList.toggle('on', t.checked);
      var grid = t.closest('.scards');
      if (t.checked && grid) {
        var all = grid.querySelectorAll('input[type=checkbox]'), n = 0; all.forEach(function (x) { if (x.checked) n++; });
        if (n === all.length) { burst(t); toast('أحسنتِ! أنجزتِ القائمة كلها', 'i_pouch'); }
      }
    }
  });
  var sT = null;
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t.matches('[data-save]')) store.set(t.getAttribute('data-save'), t.value);
    if (t.matches('[data-gloss-q]')) {
      var q = norm(t.value.trim());
      main.querySelectorAll('[data-gloss-list] [data-gterm]').forEach(function (c) { c.style.display = !q || norm(c.getAttribute('data-gterm')).indexOf(q) > -1 ? '' : 'none'; });
    }
    if (t.matches('[data-space-q]')) {
      var sq = norm(t.value.trim().toLowerCase());
      main.querySelectorAll('[data-region-box]').forEach(function (s) {
        var any = false;
        s.querySelectorAll('tbody tr').forEach(function (tr) { var ok = !sq || norm(tr.textContent.toLowerCase()).indexOf(sq) > -1; tr.style.display = ok ? '' : 'none'; if (ok) any = true; });
        s.style.display = any ? '' : 'none';
      });
    }
    if (t.id === 'hsIn') { clearTimeout(sT); sT = setTimeout(function () { runSearch(t.value); }, 120); }
  });
  document.documentElement.style.setProperty('--fs', store.get('fs', 17) + 'px');
  window.addEventListener('hashchange', route);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { sheet(false); if (!document.getElementById('hsPanel').hidden) closeSearch(); if (!document.getElementById('modal').hidden) closeModal(); }
    if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !e.target.closest('input,textarea'))) { e.preventDefault(); openSearch(); }
    if (e.key === 'Enter' && e.target.id === 'hsIn') { e.preventDefault(); var f = document.querySelector('#hsPanel .sres'); if (f) f.click(); }
  });
  /* السحب بين الصفحات على الهاتف */
  var sx = 0, sy = 0, st = 0, ok = false;
  main.addEventListener('touchstart', function (e) {
    var t = e.touches[0]; sx = t.clientX; sy = t.clientY; st = Date.now();
    ok = !e.target.closest('.tw, .chips, input, textarea, .flip, .diagram');
  }, { passive: true });
  main.addEventListener('touchend', function (e) {
    if (!ok || (window.innerWidth > 860 && !(window.innerHeight <= 520 && window.innerWidth > window.innerHeight))) return;
    var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx) * 0.6 || Date.now() - st > 700) return;
    var h = (location.hash || '#home').slice(1).split('/')[0], i = ORDER.indexOf(h); if (i < 0) i = 0;
    var j = dx < 0 ? i + 1 : i - 1;
    if (j < 0 || j >= ORDER.length) return;
    swipeDir = dx < 0 ? 'next' : 'prev'; location.hash = ORDER[j];
  }, { passive: true });
  route();
})();
