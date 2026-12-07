/* ZETTA — общий слой: кнопка «Избранное» [data-z-fav]; отклик карточки — у предка [data-z-fav-card] */
(function () {
	'use strict';

	/* Избранное: переключение и отклик карточки (добавление — «вздох» фото и волна, снятие — только «вздох»); сердце размер не меняет */
	document.querySelectorAll('[data-z-fav]').forEach(function (btn) {
		var fill = document.createElement('span');
		fill.className = 'z-fav__fill';
		btn.appendChild(fill);
		var card = btn.closest('[data-z-fav-card]');

		function restart(el, cls) {
			el.classList.remove(cls);
			void el.offsetWidth; // перезапуск CSS-анимации при быстрых повторных кликах
			el.classList.add(cls);
		}
		if (card) card.addEventListener('animationend', function (e) {
			if (e.animationName === 'z-fav-glare') card.classList.remove('is-saved');
			if (e.animationName === 'z-fav-sigh' && card.classList.contains('is-unsaved')) card.classList.remove('is-unsaved');
		});

		btn.addEventListener('click', function (e) {
			e.preventDefault();
			e.stopPropagation(); // карточка целиком — ссылка
			var on = btn.getAttribute('aria-pressed') !== 'true';
			btn.setAttribute('aria-pressed', on ? 'true' : 'false');
			btn.setAttribute('aria-label', on ? 'Убрать из избранного' : 'Добавить в избранное');
			if (card) {
				card.classList.remove(on ? 'is-unsaved' : 'is-saved');
				restart(card, on ? 'is-saved' : 'is-unsaved'); // волна — только при добавлении (is-saved)
			}
		});
	});
})();
