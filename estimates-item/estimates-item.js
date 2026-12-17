/* ZETTA — Интерьер со сметой: интерактив страницы. Галерея, смета, избранное и форма — общий слой (../shared/js/) */

/* Блоки, которые проявляются при прокрутке (shared/js/z-reveal.js). Карточки не анимируем: сюда часто переходят */
window.Z_REVEAL = {
	selectors: ['.z-duo__item'],
	groups: []
};

/* Первый экран: залипает более короткая колонка. Если она выше окна (раскрыта смета), её верх и низ остаются доступны:
   при прокрутке вниз колонка едет со страницей, пока не покажется её низ, при прокрутке вверх — пока не покажется верх.
   Раскрытие сметы положение не меняет: строка, на которую нажали, остаётся на месте. Значение читает CSS: --esi-top */
(function () {
	'use strict';

	var GAP = 16; // воздух под колонкой, когда залип её низ
	var cols = Array.prototype.map.call(document.querySelectorAll('.esi-hero__media, .esi-hero__info'), function (el) {
		return { el: el };
	});
	if (!cols.length || !window.ResizeObserver) return; // без скрипта колонка залипает верхом

	function move(col, by) {
		var top = Math.max(col.min, Math.min(col.max, col.top - by));
		if (top === col.top) return;
		col.top = top;
		col.el.style.setProperty('--esi-top', top + 'px');
	}
	function measure() {
		cols.forEach(function (col) {
			col.max = parseFloat(getComputedStyle(col.el).getPropertyValue('--z-sticky-top')) || 0;
			col.min = Math.min(col.max, window.innerHeight - col.el.offsetHeight - GAP);
			if (col.top === undefined) col.top = col.max;
			move(col, 0);
		});
	}
	measure();

	var last = window.scrollY;
	window.addEventListener('scroll', function () {
		var y = window.scrollY;
		cols.forEach(function (col) { move(col, y - last); });
		last = y;
	}, { passive: true });
	window.addEventListener('resize', measure);
	var observer = new ResizeObserver(measure);
	cols.forEach(function (col) { observer.observe(col.el); });
})();

/* «Мебель и оснащение» в смете: плавно едем к товарам — видно, что они ниже на этой же странице. С клавиатуры и при отключённых анимациях — сразу */
(function () {
	'use strict';

	document.addEventListener('click', function (e) {
		var link = e.target.closest('a.z-estimate__row[href^="#"]');
		var target = link && document.getElementById(link.getAttribute('href').slice(1));
		if (!target || !e.detail || e.ctrlKey || e.metaKey || e.shiftKey ||
			window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		e.preventDefault();
		history.pushState(null, '', link.getAttribute('href'));
		target.scrollIntoView({ behavior: 'smooth' });
	});
})();
