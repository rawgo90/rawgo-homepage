// 로우고 홈페이지의 움직임. 움직임 줄이기를 켠 사람에게는 자동으로 움직이지 않는다.
(function () {
  var root = document.documentElement, stopped = matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.toggle('stop', stopped);
  var show = new IntersectionObserver(function (l) { l.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); show.unobserve(e.target) } }) }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.rv,.mark').forEach(function (n) { show.observe(n) });

  // 첫 화면: 디자인, 업텐, 치즈보드가 차례로 넘어간다. 아래 막대가 다 차면 다음으로 간다
  var view = document.querySelector('.view'), slides = [].slice.call(view.children), picks = [].slice.call(document.querySelectorAll('.pick button')), at = 0, shown = true;
  function film(i) { return slides[i].querySelector('video') }
  function ready(v) { if (v && !v.src) { v.src = v.dataset.show; v.muted = true; v.preload = 'auto' } }
  function reel() { slides.forEach(function (s, i) { var v = film(i); if (!v) return; if (i === at && shown && !stopped) { ready(v); var p = v.play(); p && p.catch(function () {}) } else v.pause() }) }
  function turn(i) {
    if (i === at) return;
    slides.forEach(function (s, k) { s.classList.toggle('was', k === at); s.classList.toggle('on', k === i); s.setAttribute('aria-hidden', k !== i) });
    picks.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i) });
    view.classList.add('run'); at = i; if (film(i)) { ready(film(i)); film(i).currentTime = 0 } reel();
  }
  picks.forEach(function (b, i) { b.addEventListener('click', function () { turn(i) }); b.addEventListener('animationend', function (e) { if (e.animationName !== 'fill' || i !== at) return; if (shown) turn((at + 1) % slides.length); else b.wait = true }) });
  new IntersectionObserver(function (l) { shown = l[0].isIntersecting; reel(); if (shown && picks[at].wait) { picks[at].wait = false; turn((at + 1) % slides.length) } }).observe(view);
  if (!stopped) addEventListener('load', function () { setTimeout(function () { ready(film(1)) }, 1200) });

  var films = [].slice.call(document.querySelectorAll('video[data-src]'));
  function play(v) { if (v.seen && !stopped) { if (!v.src) { v.src = v.dataset.src; v.muted = true } v.playbackRate = +v.dataset.rate || 1; var p = v.play(); p && p.catch(function () {}) } else v.pause() }
  var watch = new IntersectionObserver(function (l) { l.forEach(function (e) { e.target.seen = e.isIntersecting; play(e.target) }) }, { rootMargin: '120px 0px' });
  films.forEach(function (v) { watch.observe(v) });
})();
