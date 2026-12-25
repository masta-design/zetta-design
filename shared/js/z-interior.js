/* ZETTA — общий слой: первый экран страницы интерьера (z-interior) и страницы товара (.detail-page-container__product).
   Залипает более короткая колонка. Если она выше окна (раскрыта смета), её верх и низ остаются доступны:
   при прокрутке вниз колонка едет со страницей, пока не покажется её низ, при прокрутке вверх — пока не покажется верх.
   Раскрытие сметы положение не меняет: строка, на которую нажали, остаётся на месте. Значение читает CSS: --z-interior-top */
(function () {
	'use strict';

	var GAP = 16; // воздух под колонкой, когда залип её низ
	var cols = Array.prototype.map.call(document.querySelectorAll('.z-interior__media, .z-interior__info, .detail-page-container__product > *'), function (el) {
		return { el: el };
	});
	if (!cols.length || !window.ResizeObserver) return; // без скрипта колонка залипает верхом

	function move(col, by) {
		var top = Math.max(col.min, Math.min(col.max, col.top - by));
		if (top === col.top) return;
		col.top = top;
		col.el.style.setProperty('--z-interior-top', top + 'px');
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
