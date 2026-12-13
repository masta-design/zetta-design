/* ZETTA HOME — Центр интерьерных решений: интерактив блоков страницы (общие модули — в ../shared/js) */

/* Блоки, которые проявляются при прокрутке (shared/js/z-reveal.js). Хиро не включать — у него своё CSS-интро. */
window.Z_REVEAL = {
	selectors: [
		'.z-split-head', '.z-steps', '.z-plaque',
		'.z-journey__step', '.z-gallery',
		'.ctr-include__card',
		'.ctr-wall', '.ctr-help', '.ctr-place',
		'.z-form__intro', '.z-form__card'
	],
	groups: [], // карусели, которые проявляются целиком
	media: ['.z-gallery', '.ctr-wall'] // крупные фото — без расфокуса
};

/* prefers-reduced-motion: оба видео стоят на постере; включить можно кнопкой z-loop.js, он читает ту же пометку zLoopPaused */
(function () {
	if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
	document.querySelectorAll('.ctr video[autoplay][loop]').forEach(function (v) {
		v.dataset.zLoopPaused = '';
		v.pause();
	});
})();

/* Хиро: видео-склейка. Широкий файл — от 768px, квадратный — на телефоне; грузится только нужный, при смене ширины переключается. */
(function () {
	var v = document.querySelector('[data-ctr-hero-video]');
	if (!v) return;
	var mq = window.matchMedia('(max-width: 767px)');
	function pick() {
		var k = mq.matches ? 'square' : 'wide';
		if (v.getAttribute('data-cur') === k) return;
		v.setAttribute('data-cur', k);
		v.poster = v.getAttribute('data-' + k + '-poster');
		v.src = v.getAttribute('data-' + k);
		if ('zLoopPaused' in v.dataset) v.pause(); // остановлено: новый файл сам не запускается
		else {
			var p = v.play();
			if (p && p.catch) p.catch(function () {});
		}
	}
	pick();
	if (mq.addEventListener) mq.addEventListener('change', pick);
})();

/* Помощник: в пузыре по очереди «печатаются» фразы — «…» → набор → пауза → стирание → следующая.
   Запускается, когда пузырь виден; при prefers-reduced-motion — первая фраза сразу целиком. */
(function () {
	var bubble = document.querySelector('[data-ctr-type]');
	if (!bubble) return;
	var out = bubble.querySelector('[data-ctr-type-text]');
	var phrases = [
		'Здравствуйте! Расскажите о квартире, и я подскажу, с чего начать.',
		'Ещё не выбрали интерьер? Предложу несколько направлений.',
		'Есть дизайн-проект? Подберём под него мебель и материалы.'
	];
	/* высота пузыря — по самой длинной фразе, чтобы блок не прыгал */
	bubble.querySelector('.ctr-bubble__size').textContent = phrases.reduce(function (a, b) { return b.length > a.length ? b : a; });
	if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { out.textContent = phrases[0]; return; }

	// один проход по всем фразам, затем первая остаётся насовсем (без бесконечного цикла)
	var p = 0, timer = null, running = false, shown = 0, done = false;
	function wait(fn, ms) { timer = setTimeout(fn, ms); }
	function think() {
		bubble.classList.add('is-thinking');
		out.textContent = '';
		wait(function () { bubble.classList.remove('is-thinking'); type(0); }, 1100);
	}
	function type(i) {
		var text = phrases[p];
		out.textContent = text.slice(0, i);
		if (i < text.length) wait(function () { type(i + 1); }, 28 + Math.random() * 40);
		else if (++shown > phrases.length) { done = true; bubble.classList.add('is-done'); }
		else wait(function () { erase(text.length); }, 2600);
	}
	function erase(i) {
		out.textContent = phrases[p].slice(0, i);
		if (i > 0) wait(function () { erase(i - 1); }, 12);
		else { p = (p + 1) % phrases.length; wait(think, 300); }
	}
	new IntersectionObserver(function (entries) {
		var visible = entries[0].isIntersecting;
		if (done) return;
		if (visible && !running) { running = true; think(); }
		else if (!visible && running) { running = false; clearTimeout(timer); bubble.classList.remove('is-thinking'); out.textContent = phrases[p]; }
	}, { threshold: .5 }).observe(bubble);
})();
