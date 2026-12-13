/* ZETTA HOME — Дизайн-студия: интерактив блоков страницы (общие модули — в ../shared/js) */

/* Блоки, которые проявляются при прокрутке (shared/js/z-reveal.js). Первый экран не включать. */
window.Z_REVEAL = {
	selectors: [
		'.std-help__head', '.std-help__card',
		'.z-split-head', '.z-choice__cards',
		// на телефоне видна одна подпись колоды, остальные меняются своей анимацией
		window.matchMedia('(max-width: 767px)').matches ? '.std-result__item[data-g="1"]' : '.std-result__item',
		'.std-plan', '.z-steps',
		'.std-show__media', '.std-show__content',
		'.z-faq__intro', '.z-faq__list', '.z-final__text', '.z-final__actions'
	],
	groups: [],
	media: ['.std-show__media'] // крупное фото — без расфокуса
};

/* «Что вы получаете»: предметы по очереди ложатся на стол, когда он показался на экране (один раз) */
(function () {
	var desk = document.querySelector('[data-std-desk]');
	if (!desk || !('IntersectionObserver' in window)) return;
	if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
	desk.classList.add('is-pending');
	var io = new IntersectionObserver(function (entries) {
		if (!entries[0].isIntersecting) return;
		io.disconnect();
		desk.classList.add('is-laid');
		requestAnimationFrame(function () { desk.classList.remove('is-pending'); });
		// после раскладки возвращаем обычные переходы (при действии пользователя — раньше, см. settle)
		setTimeout(function () { desk.classList.remove('is-laid'); }, 2600);
	}, { threshold: 0.35 });
	io.observe(desk);
})();

/* «Что вы получаете»: наведение на подпись 01–03 поднимает предметы своей группы (компьютер);
   на телефоне стол — колода: одна группа за раз, свайп / касание / точки */
(function () {
	var sec = document.querySelector('.std-result');
	var desk = sec && sec.querySelector('[data-std-desk]');
	if (!desk) return;
	var mobile = window.matchMedia('(max-width: 767px)');
	var hover = window.matchMedia('(hover: hover)');
	// пользователь начал управлять во время раскладки — снимаем задержки: уже летящие предметы долетают сами
	function settle() { desk.classList.remove('is-laid'); }

	var off; // уход с подписи — с паузой: при переходе на соседнюю стол не мигает
	[].forEach.call(sec.querySelectorAll('.std-result__item'), function (cap) {
		cap.addEventListener('mouseenter', function () { if (hover.matches && !mobile.matches) { clearTimeout(off); settle(); sec.dataset.focus = cap.dataset.g; } });
		cap.addEventListener('mouseleave', function () { off = setTimeout(function () { delete sec.dataset.focus; }, 120); });
	});

	var cur = 1;
	var dots = sec.querySelectorAll('.std-result__dot');
	// текущая точка колоды — для чтения экрана
	function mark() { [].forEach.call(dots, function (d) { if (+d.dataset.g === cur) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); }); }
	function show(n, dir) {
		n = (n + 2) % 3 + 1; // 0 → 3, 4 → 1
		if (n === cur) return;
		settle();
		// входящие стоят невидимыми с той стороны, откуда придут; уходящие уезжают в другую
		desk.classList.add('is-instant');
		sec.style.setProperty('--hx', (dir * 48) + 'px');
		void desk.offsetWidth;
		desk.classList.remove('is-instant');
		sec.style.setProperty('--hx', (-dir * 48) + 'px');
		sec.dataset.show = n;
		cur = n;
		mark();
	}
	function sync() {
		if (mobile.matches) { sec.dataset.show = cur; delete sec.dataset.focus; }
		else delete sec.dataset.show;
	}
	sync();
	mark();
	if (mobile.addEventListener) mobile.addEventListener('change', sync);

	[].forEach.call(dots, function (dot) {
		dot.addEventListener('click', function () { var n = +dot.dataset.g; show(n, n > cur ? 1 : -1); });
	});
	sec.querySelector('.std-result__dots').addEventListener('click', function (e) {
		var arrow = e.target.closest('[data-dir]');
		if (!arrow) return;
		var dir = Number(arrow.dataset.dir);
		show(cur + dir, dir);
	});
	var sx = null, sy = 0;
	desk.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
	desk.addEventListener('touchend', function (e) {
		if (sx === null || !mobile.matches) return;
		var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
		sx = null;
		if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) show(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
	});
	desk.addEventListener('click', function () { if (mobile.matches) show(cur + 1, 1); }); // касание — следующая группа
})();

/* «Что вы получаете»: курсор сдвигает листы и фото, и они остаются на новом месте.
   Двигается только верхний предмет под курсором, по ходу движения мыши, понемногу; за край стола не выходит */
(function () {
	var desk = document.querySelector('[data-std-desk]');
	if (!desk || !window.matchMedia('(hover: hover)').matches) return;
	if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
	var K = 0.15, STEP = 4; // доля хода мыши и предел сдвига за одно событие, px
	var px = null, py = null;
	function clampItem(el) {
		var dx = +el.dataset.dx || 0, dy = +el.dataset.dy || 0;
		var minX = -el.offsetLeft, maxX = desk.clientWidth - el.offsetLeft - el.offsetWidth;
		var minY = -el.offsetTop, maxY = desk.clientHeight - el.offsetTop - el.offsetHeight;
		dx = Math.min(Math.max(dx, Math.min(minX, 0)), Math.max(maxX, 0));
		dy = Math.min(Math.max(dy, Math.min(minY, 0)), Math.max(maxY, 0));
		el.dataset.dx = dx; el.dataset.dy = dy;
		el.style.setProperty('--dx', dx.toFixed(1) + 'px');
		el.style.setProperty('--dy', dy.toFixed(1) + 'px');
	}
	desk.addEventListener('pointermove', function (e) {
		if (e.pointerType !== 'mouse') return;
		var mx = px === null ? 0 : e.clientX - px, my = py === null ? 0 : e.clientY - py;
		px = e.clientX; py = e.clientY;
		var el = e.target.closest ? e.target.closest('.std-desk__item') : null;
		if (!el || (!mx && !my) || Math.abs(mx) > 60 || Math.abs(my) > 60) return; // скачок курсора — не толчок
		var sx = Math.max(-STEP, Math.min(STEP, mx * K)), sy = Math.max(-STEP, Math.min(STEP, my * K));
		el.dataset.dx = (+el.dataset.dx || 0) + sx;
		el.dataset.dy = (+el.dataset.dy || 0) + sy;
		clampItem(el);
	});
	desk.addEventListener('pointerleave', function () { px = py = null; });
	window.addEventListener('resize', function () {
		[].forEach.call(desk.querySelectorAll('.std-desk__item'), clampItem);
	});
})();

/* Тарифы: расчёт стоимости по площади и отправной точке (бывшая копия studio-2, утверждена 2026-12-09).
   Стоимость = ставка × площадь, но не ниже минимума заказа. Ставки у карточки: data-std-rate (по идее или проекту),
   data-std-rate-new (дизайн с нуля); минимум — data-std-min.
   Ползунок площади синхронизирован с полем, как калькулятор главной (home.js); заливка дорожки — через --fill. */
(function () {
	'use strict';

	// появление блоков секций plans и terms — дополняем список выше (z-reveal.js подключён позже)
	if (window.Z_REVEAL && window.Z_REVEAL.selectors) {
		window.Z_REVEAL.selectors.push('.std-calc', '.std-plans__notes', '.z-credit', '.z-terms__head', '.z-terms__extra');
	}

	var NBSP = ' ';

	var form = document.querySelector('[data-std-calc]');
	if (!form) return;
	var row = form.querySelector('[data-std-area-row]');
	var field = form.querySelector('[data-std-area]');
	var range = form.querySelector('[data-std-range]');
	var MIN = +field.min;
	var MAX = +field.max;

	// 192000 → «192 000» с неразрывными пробелами
	function money(n) {
		return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
	}

	function clamp(v) { return Math.min(MAX, Math.max(MIN, v)); }

	function paint() {
		row.style.setProperty('--fill', ((range.value - MIN) / (MAX - MIN) * 100).toFixed(1) + '%');
	}

	function update(area) {
		var start = form.querySelector('input[name="std-start"]:checked');
		var isNew = start && start.value === 'new';
		document.querySelectorAll('.std-tier').forEach(function (card) {
			var rate = Number(isNew ? card.dataset.stdRateNew : card.dataset.stdRate);
			var min = Number(card.dataset.stdMin);
			var sum = rate * area;
			card.classList.toggle('is-min', sum < min);
			card.querySelector('[data-std-total]').textContent = money(Math.max(sum, min)) + NBSP + '₽';
			card.querySelector('[data-std-formula]').textContent = money(rate) + NBSP + '₽/м² × ' + area + NBSP + 'м²';
		});
	}

	function current() {
		var v = Math.round(parseFloat(field.value));
		return isNaN(v) ? +range.value : clamp(v);
	}

	form.addEventListener('input', function (e) {
		if (e.target === range) {
			field.value = range.value;
			paint();
			update(+range.value);
		} else if (e.target === field) {
			var v = parseFloat(field.value);
			if (!isNaN(v) && v > 0) {
				range.value = clamp(v);
				paint();
				update(Math.round(clamp(v)));
			}
		} else if (e.target.name === 'std-start') {
			update(current());
		}
	});

	// после ручного ввода — в пределы и целое число
	field.addEventListener('change', function () {
		field.value = current();
		range.value = field.value;
		paint();
		update(+field.value);
	});

	// пока тянут — заливка без перехода (CSS .is-dragging), иначе отстаёт от ручки
	range.addEventListener('pointerdown', function () { row.classList.add('is-dragging'); });
	['pointerup', 'pointercancel', 'change'].forEach(function (ev) {
		range.addEventListener(ev, function () { row.classList.remove('is-dragging'); });
	});

	paint();
	update(current());
})();
