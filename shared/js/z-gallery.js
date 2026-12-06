/* ZETTA — общий слой: галерея [data-z-gallery] — в мобильной ленте счётчик «N / всего» следует за прокруткой */
(function () {
	'use strict';
	document.querySelectorAll('[data-z-gallery]').forEach(function (gallery) {
		var track = gallery.querySelector('.z-gallery__track');
		var current = gallery.querySelector('[data-z-gallery-current]');
		if (!track || !current) return;
		var items = track.children;
		var ticking = false;
		function update() {
			ticking = false;
			var first = items[0];
			if (!first) return;
			var step = first.getBoundingClientRect().width + 8; // ширина фото + зазор
			var index = Math.round(track.scrollLeft / step);
			current.textContent = String(Math.min(index, items.length - 1) + 1);
		}
		track.addEventListener('scroll', function () {
			if (!ticking) { ticking = true; requestAnimationFrame(update); }
		}, { passive: true });
	});
})();
