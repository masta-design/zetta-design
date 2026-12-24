/* ZETTA — Квартира со сметой: интерактив страницы. Галерея, избранное и форма — общий слой (../shared/js/) */

/* Блоки, которые проявляются при прокрутке (shared/js/z-reveal.js). Карточки не анимируем: сюда часто переходят */
window.Z_REVEAL = {
	selectors: ['.z-calc__main', '.z-calc__result', '.z-duo__item'],
	groups: []
};

/* Смета по комнатам: снятая галочка убирает комнату из итога и групп, сама строка остаётся */
(function () {
	'use strict';
	var rooms = Array.prototype.slice.call(document.querySelectorAll('[data-fli-room]'));
	if (!rooms.length) return;
	var groups = document.querySelectorAll('[data-fli-groups] dd');
	var totals = document.querySelectorAll('[data-fli-total]');
	var bar = document.querySelector('[data-fli-bar]');
	var count = document.querySelector('[data-fli-count]');
	var result = document.querySelector('[data-fli-result]');
	var partial = false;
	var totalSeen = false; // до суммы в карточке с итогом уже долистали — плашка не нужна

	function money(n) { return String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0') + '\u00a0₽'; }

	function update() {
		var sums = [0, 0, 0, 0];
		var on = 0;
		rooms.forEach(function (room) {
			var checked = room.querySelector('input').checked;
			room.classList.toggle('is-off', !checked);
			if (!checked) return;
			on++;
			room.getAttribute('data-fli-room').split('|').forEach(function (v, i) { sums[i] += +v; });
		});
		groups.forEach(function (dd, i) { dd.textContent = money(sums[i]); });
		var total = money(sums.reduce(function (a, b) { return a + b; }));
		totals.forEach(function (el) { el.textContent = total; });
		count.textContent = 'Выбрано ' + on + ' из ' + rooms.length;
		partial = on < rooms.length;
		showBar();
	}

	function showBar() { bar.hidden = !partial || totalSeen; }

	rooms.forEach(function (room) { room.querySelector('input').addEventListener('change', update); });
	result.style.setProperty('--fli-rooms', rooms.length);
	if (window.IntersectionObserver) {
		new IntersectionObserver(function (entries) {
			totalSeen = entries[entries.length - 1].isIntersecting;
			showBar();
		}, { rootMargin: '100000px 0px 0px' }).observe(result.querySelector('[data-fli-total]')); // запас сверху: сумма выше экрана — тоже «долистали»
	}
	update();
})();
