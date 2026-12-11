/* ZETTA — общий слой: галерея в лайтбоксе (Fancybox, fancyapps.com).
   Разметка: ссылка с data-z-gallery="картинка1 | подпись; картинка2 | подпись; …" (подпись необязательна) —
   по клику лайтбокс со всеми картинками по порядку, листание со сдвигом, подпись под картинкой. href ссылки — первая картинка (без JS она откроется сама).
   Подключение на странице: fancybox.css и fancybox.umd.js (CDN @fancyapps/ui@6), затем этот файл. */
(function () {
	'use strict';

	document.addEventListener('click', function (e) {
		var link = e.target.closest('[data-z-gallery]');
		if (!link || !window.Fancybox) return; // без библиотеки остаётся обычный переход по href
		e.preventDefault();
		var items = link.getAttribute('data-z-gallery').split(';').map(function (item) {
			var part = item.split('|');
			return { src: part[0].trim(), type: 'image', caption: (part[1] || '').trim() };
		});
		window.Fancybox.show(items, { Carousel: { transition: 'slide' } });
	});
})();
