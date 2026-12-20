(function () {
  'use strict';
  var DAY = 86400000;
  var CHRISTMAS = Date.UTC(2026, 11, 25);

  /* クリスマスまでの日数（日本時間で数える）。26日以降は年末年始の文言に替わる */
  function daysLeft() {
    var jst = new Date(Date.now() + 9 * 3600000);
    return Math.round((CHRISTMAS - Date.UTC(jst.getUTCFullYear(), jst.getUTCMonth(), jst.getUTCDate())) / DAY);
  }

  function updateCount() {
    var n = daysLeft();
    var count = document.querySelector('[data-count]');
    var label = document.querySelector('[data-side-label]');
    var side = document.querySelector('[data-side-count]');
    if (n > 0) {
      count.innerHTML = 'クリスマスまで、あと<b>' + n + '</b>日';
      label.textContent = 'クリスマスまで';
      side.innerHTML = 'あと<b>' + n + '</b>日';
      return;
    }
    side.textContent = '';
    if (n === 0) {
      count.textContent = '今日はクリスマス。今夜まで、まだ贈れます';
      label.textContent = '今日はクリスマス';
      return;
    }
    count.textContent = '年末年始のごあいさつにも';
    label.textContent = '年末年始のごあいさつに';
    document.querySelector('[data-greet]').textContent = '「ありがとう」に、';
    document.querySelector('.hero-kicker').textContent = 'ソムリエ＠ギフトのソーシャルギフト';
  }

  /* 両脇の札の出し入れと、今見ているカテゴリの表示 */
  function watchScroll() {
    var stage = document.querySelector('.stage');
    var closing = document.querySelector('.closing');
    var groups = [].slice.call(document.querySelectorAll('.gift-group'));
    var links = [].slice.call(document.querySelectorAll('.catnav a, .tag-cats a'));
    var queued = false;
    function update() {
      queued = false;
      var h = window.innerHeight;
      document.body.classList.toggle('in-body', stage.getBoundingClientRect().top < 90);
      document.body.classList.toggle('at-end', closing.getBoundingClientRect().top < h * 0.85);
      var current = groups.filter(function (g) {
        var r = g.getBoundingClientRect();
        return r.top < h * 0.4 && r.bottom > h * 0.4;
      })[0];
      links.forEach(function (a) {
        a.classList.toggle('is-on', !!current && a.getAttribute('href') === '#' + current.id);
      });
    }
    function queue() {
      if (queued) return;
      queued = true;
      requestAnimationFrame(update);
    }
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    update();
  }

  /* 粉雪。白い粒に少しだけ金を混ぜ、ゆっくり舞わせる */
  function startSnow() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var canvas = document.getElementById('snow');
    var ctx = canvas.getContext('2d');
    var flakes = [];
    var w, h;
    function resize() {
      var ratio = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      flakes = Array.from({ length: Math.min(110, Math.round(w / 11)) }, function () {
        var size = 0.8 + Math.random() * 2.2;
        return { x: Math.random() * w, y: Math.random() * h, r: size, v: 10 + size * 9, p: Math.random() * 6.3, gold: Math.random() < 0.2, a: 0.3 + Math.random() * 0.55 };
      });
    }
    function draw(t) {
      ctx.clearRect(0, 0, w, h);
      flakes.forEach(function (f) {
        var y = (f.y + t / 1000 * f.v) % (h + 10) - 5;
        var x = f.x + Math.sin(t / 2600 + f.p) * 16;
        ctx.globalAlpha = f.a;
        ctx.fillStyle = f.gold ? '#f0d59b' : '#fff';
        ctx.beginPath();
        ctx.arc(x, y, f.r, 0, 6.3);
        ctx.fill();
      });
      requestAnimationFrame(draw);
    }
    window.addEventListener('resize', resize);
    resize();
    requestAnimationFrame(draw);
  }

  updateCount();
  setInterval(updateCount, 60000);
  watchScroll();
  startSnow();
})();
