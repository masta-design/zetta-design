/* ZETTA — О ZETTA HOME: интерактив блоков страницы (общие модули — в ../shared/js) */

/* Блоки, которые проявляются при прокрутке (shared/js/z-reveal.js). Первый экран не включать. */
window.Z_REVEAL = {
	selectors: [
		'.z-story__content', '.z-story__media',
		'.abt-srows__head', '.abt-srow', '.z-plaque',
		'.abt-team__head', '.abt-expert', '.z-roles__head', '.z-role',
		'.z-form__intro', '.z-form__card'
	],
	groups: ['.abt-team__list'], // лента экспертов проявляется целиком
	media: ['.abt-srow', '.abt-team__list'] // крупные фото — без расфокуса
};

/* «Как устроена система»: иллюстрация строки оживает — класс .is-live на .abt-srow (состояния — в about.css).
   Мышь — после короткой паузы курсора на строке, чтобы пролёт через строки не раскрывал всё подряд; уход — сразу.
   Клавиатура — при фокусе с клавиатуры. Тач (нет наведения) — один раз, когда строка показалась на экране.
   До 1023 px иллюстрации не оживают. */
(function () {
	'use strict';
	var list = document.querySelector('.abt-srows__list');
	if (!list) return;
	var INTENT_MS = 70;      // пауза курсора на строке до оживления
	var TOUCH_DELAY_MS = 600; // на таче — после появления блока (z-reveal), чтобы анимации не наложились
	var timer = null;
	var still = window.matchMedia('(max-width: 1023px)');
	// сузили окно — ожившие строки возвращаются в покой
	still.addEventListener('change', function () {
		if (!still.matches) return;
		clearTimeout(timer);
		list.querySelectorAll('.is-live').forEach(function (row) { row.classList.remove('is-live'); });
	});

	function rowOf(node) { return node && node.closest ? node.closest('.abt-srow') : null; }

	// мышь: pointerover/pointerout всплывают — один обработчик на список
	list.addEventListener('pointerover', function (e) {
		if (e.pointerType !== 'mouse' || still.matches) return;
		var row = rowOf(e.target);
		if (!row || row.contains(e.relatedTarget)) return;
		clearTimeout(timer);
		timer = setTimeout(function () { row.classList.add('is-live'); }, INTENT_MS);
	});
	list.addEventListener('pointerout', function (e) {
		if (e.pointerType !== 'mouse') return;
		var row = rowOf(e.target);
		if (!row || row.contains(e.relatedTarget)) return;
		clearTimeout(timer);
		row.classList.remove('is-live');
	});

	// клавиатура
	list.addEventListener('focusin', function (e) {
		if (still.matches) return;
		var row = rowOf(e.target);
		if (row && row.matches(':focus-visible')) row.classList.add('is-live');
	});
	list.addEventListener('focusout', function (e) {
		var row = rowOf(e.target);
		if (row && !row.matches(':hover')) row.classList.remove('is-live');
	});

	// тач: показать «живое» состояние один раз, без возврата
	var canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
	if (canHover || !('IntersectionObserver' in window)) return;
	var io = new IntersectionObserver(function (entries) {
		entries.forEach(function (entry) {
			if (!entry.isIntersecting || still.matches) return;
			io.unobserve(entry.target);
			setTimeout(function () { if (!still.matches) entry.target.classList.add('is-live'); }, TOUCH_DELAY_MS);
		});
	}, { threshold: 0.6 });
	list.querySelectorAll('.abt-srow').forEach(function (row) { io.observe(row); });
})();

/* Лента экспертов: стрелки листают на одну карточку; на краях и когда всё видно — неактивны. */
(function () {
	'use strict';
	var list = document.querySelector('[data-abt-team]');
	if (!list) return;
	var prev = document.querySelector('[data-abt-team-prev]');
	var next = document.querySelector('[data-abt-team-next]');

	function step() {
		var card = list.firstElementChild;
		return card ? card.getBoundingClientRect().width + parseFloat(getComputedStyle(list).columnGap || 0) : 0;
	}
	function update() {
		var max = list.scrollWidth - list.clientWidth - 1;
		prev.disabled = list.scrollLeft <= 0;
		next.disabled = list.scrollLeft >= max;
	}
	prev.addEventListener('click', function () { list.scrollBy({ left: -step() }); });
	next.addEventListener('click', function () { list.scrollBy({ left: step() }); });
	list.addEventListener('scroll', update, { passive: true });
	window.addEventListener('resize', update);
	update();
})();
