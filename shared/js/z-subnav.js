/* ZETTA — общий слой: разделы-кнопки .z-subnav. На телефоне ряд прокручивается вбок —
   при загрузке подводим текущий раздел (a[aria-current]) в видимую часть ряда, без прокрутки страницы. */
(function () {
	'use strict';
	document.querySelectorAll('.z-subnav').forEach(function (nav) {
		var cur = nav.querySelector('a[aria-current]');
		if (!cur || nav.scrollWidth <= nav.clientWidth) return;
		var li = cur.closest('li') || cur;
		// текущий — по центру ряда, но не дальше краёв прокрутки
		var r = li.getBoundingClientRect(), n = nav.getBoundingClientRect();
		var x = nav.scrollLeft + (r.left - n.left) - (nav.clientWidth - r.width) / 2;
		nav.scrollLeft = Math.max(0, Math.min(x, nav.scrollWidth - nav.clientWidth));
	});
})();
