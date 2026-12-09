/* ZETTA — О ZETTA HOME: интерактив блоков страницы (общие модули — в ../shared/js) */

/* Блоки, которые проявляются при прокрутке (shared/js/z-reveal.js). Первый экран не включать. */
window.Z_REVEAL = {
	selectors: [
		'.abt-benefits__head', '.abt-benefits__list',
		'.abt-why__content', '.abt-why__media',
		'.z-split-head', '.abt-srows__head', '.abt-srow', '.z-plaque',
		'.abt-team__head', '.abt-roles__head', '.abt-role',
		'.z-form__intro', '.z-form__card'
	],
	groups: ['.abt-team__list'], // лента экспертов проявляется целиком
	media: ['.abt-srow', '.abt-team__list'] // крупные фото — без расфокуса
};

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
