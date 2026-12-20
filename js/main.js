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
      count.textContent = '今日はクリスマス。今夜でも贈れます';
      label.textContent = '今日はクリスマス';
      return;
    }
    var isNewYear = n < -6;
    var word = isNewYear ? '新年のごあいさつ' : '年末のごあいさつ';
    count.textContent = 'LINEやメールで、今日のうちに';
    label.textContent = word + 'に';
    document.querySelector('[data-greet]').textContent = word + 'も、';
  }

  /* 今見ているカテゴリをメニューに表示 */
  function watchScroll() {
    var groups = [].slice.call(document.querySelectorAll('.gift-group'));
    var links = [].slice.call(document.querySelectorAll('.catnav a, .tag-cats a'));
    var queued = false;
    function update() {
      queued = false;
      var h = window.innerHeight;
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

  /* 両脇だけに降る粉雪。輪郭のやわらかい白い粒を、ゆっくり落とす */
  function startSnow() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var COLUMN = 680;
    var MIN_SIDE = 100;
    var AREA_PER_FLAKE = 9000;
    var canvas = document.getElementById('snow');
    var ctx = canvas.getContext('2d');
    var sprite = makeFlake();
    var flakes = [];
    var w, h, side;
    function makeFlake() {
      var c = document.createElement('canvas');
      c.width = c.height = 64;
      var g = c.getContext('2d');
      var fill = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      fill.addColorStop(0, 'rgba(255,255,255,1)');
      fill.addColorStop(0.45, 'rgba(255,255,255,.85)');
      fill.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = fill;
      g.fillRect(0, 0, 64, 64);
      return c;
    }
    function resize() {
      var ratio = Math.min(window.devicePixelRatio || 1, 2);
      w = document.documentElement.clientWidth;
      h = window.innerHeight;
      side = (w - COLUMN) / 2;
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      var count = side < MIN_SIDE ? 0 : Math.round(side * 2 * h / AREA_PER_FLAKE);
      flakes = Array.from({ length: count }, function (_, i) {
        var depth = Math.pow(Math.random(), 2);
        var left = i % 2 ? 0 : w - side;
        return { x: left + 14 + Math.random() * (side - 28), y: Math.random() * h, r: 2.5 + depth * 3.5, v: 9 + depth * 11, sway: 5 + depth * 5, p: Math.random() * 6.3, a: 0.55 + Math.random() * 0.35 };
      });
    }
    function draw(t) {
      ctx.clearRect(0, 0, w, h);
      flakes.forEach(function (f) {
        var y = (f.y + t / 1000 * f.v) % (h + 12) - 6;
        var x = f.x + Math.sin(t / 4200 + f.p) * f.sway;
        ctx.globalAlpha = f.a * (1 - 0.6 * Math.pow(Math.max(y, 0) / h, 3));
        ctx.drawImage(sprite, x - f.r, y - f.r, f.r * 2, f.r * 2);
      });
      requestAnimationFrame(draw);
    }
    window.addEventListener('resize', resize);
    resize();
    requestAnimationFrame(draw);
  }

  /* 当日の夜に送る会話の例を順に見せる */
  function startChat() {
    var chats = JSON.parse(document.getElementById('chats').textContent);
    var box = document.getElementById('chat');
    var isStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var index = 0;
    function bubble(cls, text) {
      var div = document.createElement('div');
      div.className = 'msg ' + cls;
      if (text) div.textContent = text;
      return div;
    }
    function gift(c) {
      var div = bubble('msg-gift');
      var img = document.createElement('img');
      img.src = c.img;
      img.alt = '';
      var name = document.createElement('p');
      name.textContent = c.label;
      var button = document.createElement('span');
      button.textContent = 'ギフトを受け取る';
      [img, name, button].forEach(function (e) { div.appendChild(e); });
      return div;
    }
    function play() {
      var c = chats[index];
      index = (index + 1) % chats.length;
      document.getElementById('chatName').textContent = c.name;
      document.getElementById('chatTime').textContent = c.time;
      box.textContent = '';
      box.appendChild(bubble('msg-me', c.say));
      if (isStill) {
        box.appendChild(gift(c));
        box.appendChild(bubble('msg-you', c.reply));
        return;
      }
      setTimeout(function () { box.appendChild(gift(c)); }, 900);
      setTimeout(function () { box.appendChild(bubble('msg-you', c.reply)); }, 2400);
      setTimeout(play, 6400);
    }
    play();
  }

  updateCount();
  setInterval(updateCount, 60000);
  watchScroll();
  startChat();
  startSnow();
})();
