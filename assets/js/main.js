(function () {
  var $ = function (s) { return document.querySelector(s); };
  var all = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var burger = $('.burger'), nav = $('#nav');
  burger.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
  });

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
    var body = f.get('msg') + '\n\nName: ' + f.get('name') + '\nPhone: ' + f.get('phone') + '\nGame version: 10.0';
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
