/* ZETTA — общий слой: «Показать ещё» под рядом карточек (z-row--more).
   Кнопка — в .z-row-more сразу за рядом. Нажатие открывает все карточки ряда; сколько видно до него
   и нужна ли кнопка, решает CSS (components.css). Кнопка после нажатия пропадает, фокус — на первой открытой карточке. */
(function () {
	'use strict';

	document.addEventListener('click', function (e) {
		var btn = e.target.closest('.z-row-more button');
		var row = btn && btn.closest('.z-row-more').previousElementSibling;
		if (!row || !row.matches('.z-row--more')) return;
		var first = Array.prototype.filter.call(row.children, function (card) { return !card.offsetParent; })[0];
		row.classList.add('is-open');
		var link = first && first.querySelector('a[href]');
		if (link) link.focus({ preventScroll: true });
	});
})();
