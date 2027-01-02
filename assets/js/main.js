(function () {
  var $ = function (s) { return document.querySelector(s); };
  var all = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var burger = $('.burger'), nav = $('#nav');
  // Menu rows: an icon, a name and a short line. On a wide screen only the name shows.
  var info = {
    'index.html': ['Start here', '<path d="M3 11.5 12 4l9 7.5M5.5 10v10h13V10M10 20v-5h4v5"/>'],
    'features.html': ['What the game can do', '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>'],
    'customize.html': ['Attachments and skins', '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2.5"/><circle cx="8" cy="17" r="2.5"/>'],
    'blasters.html': ['All 33, with stats', '<circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>'],
    'how-to-play.html': ['Setup guide and FAQ', '<circle cx="12" cy="12" r="9"/><path d="m10 8.5 6 3.5-6 3.5z"/>'],
    'about.html': ['The idea behind it', '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>'],
    'founder.html': ['Meet Zishan', '<circle cx="12" cy="8" r="4"/><path d="M4.5 20c1-4 4-6 7.5-6s6.5 2 7.5 6"/>'],
    'support.html': ['Help and bug reports', '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>']
  };
  var rows = all('#nav a:not(.store)');
  rows.forEach(function (a) {
    var d = info[a.getAttribute('href')];
    if (!d) return;
    a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'
      + d[1] + '</svg><span><b>' + a.textContent + '</b><small>' + d[0] + '</small></span><em aria-hidden="true"></em>';
  });
  if (rows.length) rows[rows.length - 1].classList.add('lastlink');
  var legal = document.createElement('p');
  legal.className = 'navlegal';
  legal.innerHTML = '<a href="privacy.html">Privacy Policy</a><a href="terms.html">Terms of Service</a>';
  nav.appendChild(legal);

  function menu(open) {
    nav.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
  }
  burger.addEventListener('click', function () { menu(!nav.classList.contains('open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') menu(false); });
  window.addEventListener('resize', function () { if (window.innerWidth > 1020) menu(false); });

  // Sections fade in as they are reached.
  if ('IntersectionObserver' in window && !calm) {
    document.documentElement.classList.add('js');
    var seen = new IntersectionObserver(function (list) {
      list.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } });
    }, { threshold: 0.08 });
    all('.reveal').forEach(function (el) { seen.observe(el); });
  }

  // Screenshot viewer.
  all('.shot').forEach(function (b) {
    b.addEventListener('click', function () {
      var box = document.createElement('div');
      box.className = 'lightbox';
      box.setAttribute('role', 'dialog');
      box.innerHTML = '<button aria-label="Close">&times;</button><img alt="">';
      box.querySelector('img').src = b.dataset.full;
      function close() { box.remove(); document.removeEventListener('keydown', key); b.focus(); }
      function key(e) { if (e.key === 'Escape') close(); }
      box.addEventListener('click', close);
      document.addEventListener('keydown', key);
      document.body.appendChild(box);
      box.querySelector('button').focus();
    });
  });

  // Blaster catalogue: filter, search, sort.
  var grid = $('#all');
  if (grid) {
    var cat = 'ALL', cards = all('#all .gun');
    var show = function () {
      var q = $('#q').value.trim().toLowerCase(), sort = $('#sort').value;
      var key = sort.replace('-', ''), dir = sort.charAt(0) === '-' ? -1 : 1, count = 0;
      cards.sort(function (a, b) { return dir * (a.dataset[key] - b.dataset[key]); });
      cards.forEach(function (c) {
        var ok = (cat === 'ALL' || c.dataset.cat === cat) && c.dataset.name.indexOf(q) >= 0;
        c.hidden = !ok;
        if (ok) count++;
        grid.appendChild(c);
      });
      $('#none').hidden = count > 0;
    };
    all('.chips button').forEach(function (b) {
      b.addEventListener('click', function () {
        cat = b.dataset.cat;
        all('.chips button').forEach(function (o) { o.setAttribute('aria-pressed', o === b); });
        show();
      });
    });
    $('#q').addEventListener('input', show);
    $('#sort').addEventListener('change', show);
  }

  // Support form: builds an email, nothing is sent to the website.
  var form = $('#mail');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = new FormData(form);
    var body = f.get('msg') + '\n\nName: ' + f.get('name') + '\nPhone: ' + f.get('phone') + '\nGame version: 12.0';
    location.href = 'mailto:' + form.dataset.to + '?subject=' + encodeURIComponent('Zishu Strike AR: ' + f.get('topic'))
      + '&body=' + encodeURIComponent(body);
  });

  // Moving points of light behind the hero.
  var cv = $('#fx');
  if (cv && !calm) {
    var g = cv.getContext('2d'), dots = [], w, h;
    var size = function () { w = cv.width = cv.offsetWidth; h = cv.height = cv.offsetHeight; };
    size();
    window.addEventListener('resize', size);
    for (var i = 0; i < 60; i++) dots.push([Math.random(), Math.random(), 0.2 + Math.random(), i % 2]);
    (function frame() {
      g.clearRect(0, 0, w, h);
      dots.forEach(function (d) {
        d[1] -= d[2] * 0.0007;
        if (d[1] < 0) d[1] = 1;
        g.fillStyle = d[3] ? 'rgba(0,229,255,.55)' : 'rgba(168,85,247,.55)';
        g.fillRect(d[0] * w, d[1] * h, d[2] * 2.4, d[2] * 2.4);
      });
      requestAnimationFrame(frame);
    })();
  }
})();
