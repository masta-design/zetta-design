/* ZETTA — общий слой: «Показать ещё» для готового списка карточек без фильтров.
   Обёртка [data-z-more="#список"]: кнопка открывает скрытые (hidden) карточки списка, по data-z-more-step за раз (по умолчанию 6);
   карточки кончились — вместо кнопки появляется ссылка на раздел. Каталог с фильтрами листает js/z-filters.js */
(function () {
	'use strict';

	Array.prototype.forEach.call(document.querySelectorAll('[data-z-more]'), function (root) {
		var list = document.querySelector(root.getAttribute('data-z-more'));
		var btn = root.querySelector('button');
		var link = root.querySelector('a');
		if (!list || !btn) return;
		var step = parseInt(root.getAttribute('data-z-more-step'), 10) || 6;

		function rest() {
			return Array.prototype.filter.call(list.children, function (el) { return el.hidden; });
		}
		function sync() {
			var done = !rest().length;
			btn.hidden = done;
			if (link) link.hidden = !done;
		}
		btn.addEventListener('click', function () {
			var next = rest().slice(0, step);
			next.forEach(function (el) { el.hidden = false; });
			sync();
			/* фокус — на первую открытую карточку: кнопка могла скрыться */
			var first = next[0] && next[0].querySelector('a[href]');
			if (first) first.focus({ preventScroll: true });
		});
		sync();
	});
})();
