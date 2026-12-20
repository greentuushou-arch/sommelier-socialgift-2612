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
    document.querySelector('.merry').hidden = true;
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
