/* ZETTA — Квартира со сметой: интерактив страницы. Галерея, избранное и форма — общий слой (../shared/js/) */

/* Блоки, которые проявляются при прокрутке (shared/js/z-reveal.js). Карточки не анимируем: сюда часто переходят */
window.Z_REVEAL = {
	selectors: ['.z-calc__main', '.z-calc__result', '.z-duo__item'],
	groups: []
};

(function () {
	'use strict';

	/* Сегмент меняет все суммы страницы: строки и итог, цены комнат. Три значения каждой суммы
	   (data-base, data-optimal, data-comfort) приходят с сервера вместе со страницей */
	var segment = document.querySelector('[data-z-segment]');
	var flat = document.querySelector('[data-z-interior]');
	var total = document.querySelector('.z-calc__total [data-fli-sum]');

	function apply() {
		var input = segment.querySelector('input:checked');
		if (!input) return;
		document.querySelectorAll('[data-fli-sum]').forEach(function (el) {
			el.textContent = el.getAttribute('data-' + input.value);
		});
		flat.setAttribute('data-price', total.textContent); // уходит в заявку «Обсудить эту квартиру»
	}
	if (segment && flat && total) {
		segment.addEventListener('change', apply);
		apply(); // браузер мог восстановить другой сегмент после «Назад»
	}
})();
