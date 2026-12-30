// 로우고 홈페이지의 움직임. 움직임 줄이기를 켠 사람에게는 자동 재생과 등장 효과를 하지 않는다.
(function () {
  var root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, stopped = calm;
  try { stopped = localStorage.getItem('stop') === '1' || calm } catch (e) {}
  root.classList.toggle('stop', stopped);

  // 화면에 들어온 것만 나타나고, 보이는 영상만 재생한다
  var show = new IntersectionObserver(function (list) { list.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); show.unobserve(e.target) } }) }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.rv,.hist').forEach(function (n) { show.observe(n) });

  var films = [].slice.call(document.querySelectorAll('video[data-src]'));
  function load(v) { if (!v.src) { v.src = v.dataset.src; v.muted = true } }
  function run(v) { if (v.seen && !stopped) { load(v); v.playbackRate = +v.dataset.rate || 1; var p = v.play(); p && p.catch(function () {}) } else v.pause() }
  var watch = new IntersectionObserver(function (list) { list.forEach(function (e) { e.target.seen = e.isIntersecting; run(e.target) }) }, { rootMargin: '120px 0px' });
  films.forEach(function (v) { if (!v.closest('[data-cams]')) watch.observe(v) });

  // 세 카메라: 한 막대로 같은 순간을 맞춘다
  var cams = [].slice.call(document.querySelectorAll('[data-cams]')).map(function (box) {
    var v = [].slice.call(box.querySelectorAll('video')), bar = box.querySelector('input'), btn = box.querySelector('button'), on = false, seen = false, by = false;
    function end() { return Math.min.apply(0, v.map(function (x) { return x.duration || 1.6 })) - .04 }
    function put(t) { v.forEach(function (x) { x.currentTime = t }) }
    function set(x) { on = x; btn.setAttribute('aria-label', x ? '멈추기' : '재생'); btn.classList.toggle('play', x); v.forEach(function (f) { if (x) { f.playbackRate = .5; var p = f.play(); p && p.catch(function () {}) } else f.pause() }); if (x) requestAnimationFrame(tick) }
    function tick() { if (!on) return; var t = v[0].currentTime; if (t >= end() || v[0].ended) { put(0); v.forEach(function (f) { f.play().catch(function () {}) }) } else v.slice(1).forEach(function (f) { if (Math.abs(f.currentTime - t) > .07) f.currentTime = t }); bar.value = 1000 * v[0].currentTime / end(); requestAnimationFrame(tick) }
    bar.addEventListener('input', function () { by = true; v.forEach(load); if (on) set(false); put(bar.value / 1000 * end()) });
    btn.addEventListener('click', function () { by = true; v.forEach(load); set(!on) });
    new IntersectionObserver(function (l) { seen = l[0].isIntersecting; if (seen) v.forEach(load); if (!seen && on) set(false); else if (seen && !on && !by && !stopped) set(true) }, { threshold: .25 }).observe(box);
    return { stop: function () { if (on) set(false) }, go: function () { by = false; if (seen) set(true) } };
  });

  var b = document.querySelector('.motion');
  function name() { b.textContent = stopped ? '움직임 다시 켜기' : '움직임 멈추기' }
  if (b) { name(); b.addEventListener('click', function () { stopped = !stopped; try { localStorage.setItem('stop', stopped ? '1' : '0') } catch (e) {} root.classList.toggle('stop', stopped); films.forEach(function (v) { if (!v.closest('[data-cams]')) run(v) }); cams.forEach(function (c) { stopped ? c.stop() : c.go() }); name() }) }
})();
