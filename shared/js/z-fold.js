/* ZETTA — общий слой: сворачиваемый текст [data-z-fold].
   Внутри — .z-fold__body и кнопка [data-z-fold-btn]; подпись раскрытой кнопки — в data-z-fold-btn («Свернуть»).
   Текст помещается целиком — кнопки нет. Высота свёрнутого блока — переменная --z-fold-h в CSS. */
(function () {
	'use strict';

	var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

	Array.prototype.forEach.call(document.querySelectorAll('[data-z-fold]'), function (root) {
		var body = root.querySelector('.z-fold__body');
		var btn = root.querySelector('[data-z-fold-btn]');
		if (!body || !btn) return;
		var more = btn.textContent;
		var less = btn.getAttribute('data-z-fold-btn');
		var anim;

		function set(open) {
			var from = body.getBoundingClientRect().height;
			if (anim) anim.cancel();
			root.classList.toggle('is-open', open);
			btn.setAttribute('aria-expanded', String(open));
			btn.textContent = open ? less : more;
			if (reduce.matches || !body.animate) return;
			var to = body.getBoundingClientRect().height;
			anim = body.animate([{ height: from + 'px', maxHeight: 'none' }, { height: to + 'px', maxHeight: 'none' }],
				{ duration: open ? 300 : 250, easing: 'cubic-bezier(.32, .72, 0, 1)' });
			anim.onfinish = function () { anim = null; };
		}
		btn.addEventListener('click', function () {
			var open = !root.classList.contains('is-open');
			set(open);
			/* свернули длинный текст, прокрутив его, — возвращаем начало блока на экран */
			if (!open && root.getBoundingClientRect().top < 0) root.scrollIntoView({ block: 'center', behavior: 'auto' });
		});

		/* короткий текст: прятать нечего */
		function fit() {
			if (root.classList.contains('is-open')) return;
			root.classList.remove('is-short');
			root.classList.toggle('is-short', body.scrollHeight <= body.clientHeight + 1);
		}
		if (window.ResizeObserver) {
			var width = 0;
			new ResizeObserver(function () {
				if (root.clientWidth === width) return;
				width = root.clientWidth;
				fit();
			}).observe(root);
		} else fit();
	});
})();
