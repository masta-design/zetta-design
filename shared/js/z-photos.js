/* ZETTA — общий слой: галерея интерьера [data-z-photos] — крупный кадр, миниатюры, планировка, просмотр на весь экран.
   Разметка — COMPONENTS.md, «Галерея с миниатюрами». Кадры — ссылки на полные фото в [data-z-photos-track] по порядку,
   планировка — последней, с data-z-photos-plan. Миниатюры [data-z-photos-thumb] — в том же порядке.
   Одно фото, десятки фото, нет планировки: лишние стрелки, миниатюры и счётчик скрипт прячет сам.
   Просмотр на весь экран — Fancybox (подключается до этого файла); без него ссылка откроет фото. */
(function () {
	'use strict';

	var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

	function list(root, sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); }

	list(document, '[data-z-photos]').forEach(function (root) {
		var track = root.querySelector('[data-z-photos-track]');
		var items = track ? Array.prototype.slice.call(track.children) : [];
		if (!items.length) return;

		var plan = items.filter(function (a) { return a.hasAttribute('data-z-photos-plan'); })[0];
		var planIndex = plan ? items.indexOf(plan) : -1;
		var photos = items.length - (plan ? 1 : 0);
		var thumbs = list(root, '[data-z-photos-thumb]');
		var thumbList = root.querySelector('[data-z-photos-list]');
		var counter = root.querySelector('[data-z-photos-counter]');
		var arrows = list(root, '[data-z-photos-go]');
		var sw = root.querySelector('[data-z-photos-switch]');
		var current = -1;
		var lastPhoto = 0; // куда вернёт «Фото» с планировки

		if (sw) sw.hidden = !plan || !photos;
		if (thumbList) thumbList.parentNode.hidden = photos < 2;
		arrows.forEach(function (b) { b.hidden = photos < 2; });

		/* состояние кадра i: счётчик, стрелки, миниатюра, переключатель */
		function mark(i) {
			if (i === current) return;
			current = i;
			var isPlan = i === planIndex;
			if (!isPlan) lastPhoto = i;
			items.forEach(function (a, n) {
				a.tabIndex = n === i ? 0 : -1;
				a.classList.toggle('is-current', n === i);
			});
			if (counter) {
				counter.hidden = isPlan || photos < 2;
				counter.textContent = (i + 1) + ' из\u00a0' + photos;
			}
			arrows.forEach(function (b) {
				var to = i + Number(b.getAttribute('data-z-photos-go'));
				b.setAttribute('aria-disabled', to < 0 || to >= items.length ? 'true' : 'false');
			});
			thumbs.forEach(function (t, n) {
				if (n === i) t.setAttribute('aria-current', 'true');
				else t.removeAttribute('aria-current');
			});
			/* активная миниатюра — по центру ленты; планировка закреплена, её не ищем */
			var t = thumbs[i];
			if (thumbList && t && thumbList.contains(t)) {
				thumbList.scrollTo({
					left: t.offsetLeft - (thumbList.clientWidth - t.offsetWidth) / 2,
					behavior: reduce.matches ? 'auto' : 'smooth'
				});
			}
			if (sw) {
				var input = sw.querySelector('input[value="' + (isPlan ? 'plan' : 'photo') + '"]');
				if (input) input.checked = true;
			}
		}

		/* к соседнему кадру — со сдвигом, к дальнему — сразу: иначе пролистаются десятки фото */
		function go(i, instant) {
			if (i < 0 || i >= items.length) return;
			var near = Math.abs(i - current) === 1;
			track.scrollTo({ left: i * track.clientWidth, behavior: instant || !near || reduce.matches ? 'auto' : 'smooth' });
			mark(i);
			target = i;
		}

		/* пока идёт сдвиг к выбранному кадру, промежуточные положения ленты его не меняют */
		var target = -1, timer;
		track.addEventListener('scroll', function () {
			var i = Math.round(track.scrollLeft / (track.clientWidth || 1));
			clearTimeout(timer);
			timer = setTimeout(function () { target = -1; settle(); }, 120);
			if (target < 0) mark(Math.max(0, Math.min(items.length - 1, i)));
		}, { passive: true });
		function settle() {
			mark(Math.max(0, Math.min(items.length - 1, Math.round(track.scrollLeft / (track.clientWidth || 1)))));
		}
		/* палец или колесо перехватили ленту — дальше её ведёт посетитель */
		['pointerdown', 'wheel'].forEach(function (type) {
			track.addEventListener(type, function () { target = -1; }, { passive: true });
		});

		arrows.forEach(function (b) {
			b.addEventListener('click', function () { go(current + Number(b.getAttribute('data-z-photos-go'))); });
		});
		thumbs.forEach(function (t, n) { t.addEventListener('click', function () { go(n); }); });
		if (sw) sw.addEventListener('change', function (e) { go(e.target.value === 'plan' ? planIndex : lastPhoto); });

		track.addEventListener('keydown', function (e) {
			var step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
			if (!step) return;
			e.preventDefault();
			go(current + step, true);
			items[current].focus({ preventScroll: true });
		});

		/* просмотр на весь экран: те же кадры с миниатюрами; после закрытия на странице — кадр, на котором остановились */
		track.addEventListener('click', function (e) {
			var a = e.target.closest('a');
			if (!a || !window.Fancybox || e.ctrlKey || e.metaKey || e.shiftKey) return;
			e.preventDefault();
			window.Fancybox.show(items.map(function (item, n) {
				var img = item.querySelector('img');
				var mini = thumbs[n] && thumbs[n].querySelector('img');
				return { src: item.href, type: 'image', thumbSrc: mini ? mini.src : item.href, alt: img.alt, caption: img.alt };
			}), {
				startIndex: items.indexOf(a),
				Carousel: { transition: 'slide', Thumbs: { type: 'classic' } },
				on: { 'Carousel.change': function (box, carousel, to) { go(to, true); } }
			});
		});

		/* ширина изменилась — остаёмся на том же кадре */
		if (window.ResizeObserver) {
			var width = track.clientWidth;
			new ResizeObserver(function () {
				if (track.clientWidth === width) return;
				width = track.clientWidth;
				track.scrollTo({ left: current * width, behavior: 'auto' });
			}).observe(track);
		}
		settle();
	});
})();
