/*
 * ZETTA — общий слой: появление крупных блоков при прокрутке.
 * Мягкий подъём, проявление и уход расфокуса. Один раз за загрузку страницы.
 * Список блоков задаёт страница до подключения этого файла:
 *   window.Z_REVEAL = { selectors: ['.page-block', …], groups: ['.page-carousel'], media: ['.page-photo'] };
 * groups — карусели, которые анимируются целиком (если не display: contents).
 * media — крупные фото-блоки: появляются без расфокуса (блоки с video/canvas определяются сами).
 * В <head> страницы — инлайн-скрипт, ставящий html.z-reveal-pending (см. README.md, «Как подключить»).
 */
(function () {
	'use strict';

	var html = document.documentElement;
	function unpend() { html.classList.remove('z-reveal-pending'); }

	if (!('IntersectionObserver' in window)) return unpend();
	if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return unpend();

	// Крупные блоки страницы
	var cfg = window.Z_REVEAL || {};
	var SELECTORS = cfg.selectors || [];
	var GROUPS = cfg.groups || [];
	var MEDIA = cfg.media || [];
	function isMedia(el) {
		if (el.matches('video, canvas, img') || el.querySelector('video, canvas')) return true;
		for (var i = 0; i < MEDIA.length; i++) if (el.matches(MEDIA[i])) return true;
		return false;
	}

	// задержки блоков, появившихся одновременно: шаг затухает (90 → 70 → 50 → 40 мс) — каскад без ровной «механики»;
	// дальше пятого блока задержка не растёт
	var STAGGER = [0, 90, 160, 210, 250];

	var root = document.querySelector('.z-page:not(dialog)');
	if (!root || !SELECTORS.length) return unpend();

	// Элементы внутри горизонтальной карусели (мобильная лента категорий) анимируем целиком — лентой
	function resolveTarget(el) {
		for (var i = 0; i < GROUPS.length; i++) {
			var list = el.closest(GROUPS[i]);
			if (list && getComputedStyle(list).display !== 'contents') return list;
		}
		return el;
	}

	var targets = [];
	root.querySelectorAll(SELECTORS.join(',')).forEach(function (el) {
		var t = resolveTarget(el);
		if (targets.indexOf(t) === -1) targets.push(t);
	});

	function finish(el) {
		// снимаем служебные классы — элемент возвращается к обычным стилям (ховеры, transform и т. п.)
		el.classList.remove('z-reveal', 'z-reveal--media', 'is-revealed');
		el.style.removeProperty('transition-delay');
	}

	function reveal(el, delay) {
		if (delay) el.style.transitionDelay = delay + 'ms';
		el.classList.add('is-revealed');
		var done = false;
		function end(e) {
			// ждём именно подъём (transform, 0.7 с) — он длиннее прозрачности и расфокуса (0.6 с), иначе в конце виден рывок
			if (done || (e && (e.target !== el || e.propertyName !== 'transform'))) return;
			done = true;
			el.removeEventListener('transitionend', end);
			finish(el);
		}
		el.addEventListener('transitionend', end);
		setTimeout(end, 1000 + (delay || 0)); // страховка, если transitionend не придёт
	}

	var io = new IntersectionObserver(function (entries) {
		var visible = entries.filter(function (e) { return e.isIntersecting; });
		// порядок каскада — сверху вниз, слева направо
		visible.sort(function (a, b) {
			return (a.boundingClientRect.top - b.boundingClientRect.top) || (a.boundingClientRect.left - b.boundingClientRect.left);
		});
		visible.forEach(function (entry, i) {
			io.unobserve(entry.target);
			reveal(entry.target, STAGGER[Math.min(i, STAGGER.length - 1)]);
		});
	}, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

	targets.forEach(function (el) {
		// блоки, уже оставшиеся выше экрана (восстановленная прокрутка), показываем сразу
		if (el.getBoundingClientRect().bottom < 0) return;
		el.classList.add('z-reveal');
		if (isMedia(el)) el.classList.add('z-reveal--media');
		io.observe(el);
	});
	unpend(); // теперь блоки скрыты классом z-reveal
})();
