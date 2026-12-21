/* ZETTA — Квартиры со сметой: интерактив страницы. Фильтры и «Показать ещё» — ../shared/js/z-filters.js */

/* Блоки, которые проявляются при прокрутке (shared/js/z-reveal.js). Карточки каталога не анимируем: сюда часто переходят. */
window.Z_REVEAL = {
	selectors: ['.z-duo__item'],
	groups: []
};

/* Квартира с несколькими планировками: data-flt-plans="код:площадь:цена|…", первая — основная. Выбрана площадь — карточка показывает
   подходящую планировку и ведёт сразу на неё. На сайте такую карточку отдаёт сервер */
(function () {
	'use strict';

	var filters = document.querySelector('[data-z-filters]');
	if (!filters) return;

	filters.addEventListener('z-filters-change', function (e) {
		var range = e.detail.area || [];
		document.querySelectorAll('[data-flt-plans]').forEach(function (card) {
			var plans = card.getAttribute('data-flt-plans').split('|').map(function (s) {
				var part = s.split(':');
				return { id: part[0], area: parseFloat(part[1]), price: part[2] };
			});
			var plan = plans.filter(function (p) { return !range.length || (p.area >= range[0] && p.area <= range[1]); })[0] || plans[0];
			var link = card.querySelector('.z-concept__title a');
			var title = link.textContent.replace(/[\d,]+(?=\u00a0м²)/, String(plan.area).replace('.', ','));
			link.textContent = title;
			link.setAttribute('href', '../flats-item/' + (plan === plans[0] ? '' : '?plan=' + plan.id));
			card.querySelector('.z-concept__img').alt = title;
			card.querySelector('.z-concept__price b').textContent = plan.price.replace(/\B(?=(\d{3})+$)/g, '\u00a0') + '\u00a0₽';
			card.dispatchEvent(new CustomEvent('z-fav-refresh'));
		});
	});
})();
