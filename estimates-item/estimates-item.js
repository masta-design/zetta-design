/* ZETTA — Интерьер со сметой: интерактив страницы. Галерея, смета, избранное и форма — общий слой (../shared/js/) */

/* Блоки, которые проявляются при прокрутке (shared/js/z-reveal.js). Карточки не анимируем: сюда часто переходят */
window.Z_REVEAL = {
	selectors: ['.z-duo__item'],
	groups: []
};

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
