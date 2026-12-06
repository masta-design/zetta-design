/* ZETTA — общий слой: кнопка «Избранное» [data-z-fav]; отклик карточки — у предка [data-z-fav-card] */
(function () {
	'use strict';

	/* Избранное (v2): переключение, пульс сердца с кольцом и отклик карточки */
	document.querySelectorAll('[data-z-fav]').forEach(function (btn) {
		var fill = document.createElement('span');
		fill.className = 'z-fav__fill';
		var ring = document.createElement('span');
		ring.className = 'z-fav__ring';
		btn.appendChild(fill);
		btn.appendChild(ring);
		var card = btn.closest('[data-z-fav-card]');

		function restart(el, cls) {
			el.classList.remove(cls);
			void el.offsetWidth; // перезапуск CSS-анимации при быстрых повторных кликах
			el.classList.add(cls);
		}
		btn.addEventListener('animationend', function (e) { if (e.target === btn) btn.classList.remove('is-pop'); });
		if (card) card.addEventListener('animationend', function (e) {
			if (e.animationName === 'z-fav-glare') card.classList.remove('is-saved');
		});

		btn.addEventListener('click', function (e) {
			e.preventDefault();
			e.stopPropagation(); // карточка целиком — ссылка
			var on = btn.getAttribute('aria-pressed') !== 'true';
			btn.setAttribute('aria-pressed', on ? 'true' : 'false');
			btn.setAttribute('aria-label', on ? 'Убрать из избранного' : 'Добавить в избранное');
			if (!on) return; // снятие — без эффектов, сердце просто гаснет
			restart(btn, 'is-pop');
			if (card) restart(card, 'is-saved');
		});
	});
})();
