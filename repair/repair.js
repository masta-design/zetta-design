/* ZETTA — Ремонт: интерактив блоков страницы (общие модули — в ../shared/js) */

/* Блоки, которые проявляются при прокрутке (shared/js/z-reveal.js). Первый экран не включать. */
window.Z_REVEAL = {
	selectors: [
		'.z-split-head', '.z-steps', '.z-plaque', '.rep-proj__folder', '.z-journey__step',
		'.rep-prep__head', '.rep-prep__media', '.z-roles__head', '.z-role', '.z-showcase__text', '.z-showcase__media',
		'.rep-budget', '.z-credit', '.z-auction__media', '.z-auction__offers', '.z-story__media', '.z-story__content',
		'.z-terms__head', '.z-terms__extra', '.z-vs', '.rep-cab__device', '.rep-cab__cards',
		'.z-faq__intro', '.z-faq__list', '.z-form__intro', '.z-form__card'
	],
	groups: [], // карусели, которые проявляются целиком
	media: ['.z-showcase__media', '.z-auction__media'] // крупные фото — без расфокуса
};

/* Иллюстрации «Один проект» оживают при наведении только с 1024 и с мышью;
   на узких экранах и сенсорных устройствах, включая гибридные, — статичные рисунки. */
(function () {
	const steps = document.querySelector('.rep-proj__steps');
	if (!steps) return;
	const motion = matchMedia('(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
	const touch = matchMedia('(any-pointer: coarse)');
	function reset() {
		steps.querySelectorAll('.is-live').forEach(step => step.classList.remove('is-live'));
	}
	steps.addEventListener('pointerover', event => {
		if (event.pointerType !== 'mouse' || !motion.matches || touch.matches) return;
		const step = event.target.closest('.rep-proj__step');
		if (step) step.classList.add('is-live');
	});
	steps.addEventListener('pointerout', event => {
		const step = event.target.closest('.rep-proj__step');
		if (step && !step.contains(event.relatedTarget)) step.classList.remove('is-live');
	});
	motion.addEventListener('change', reset);
	touch.addEventListener('change', reset);
})();

/* Стоимость ЦПР (секция budget): площадь меняет обе суммы.
   Стоимость = ставка × площадь, но не ниже минимума заказа; ставка — data-rep-rate, минимум — data-rep-min у карточки.
   Ползунок синхронизирован с полем, как расчёт Студии (studio.js); заливка дорожки — через --fill. */
(function () {
	'use strict';

	var NBSP = '\u00a0';

	var form = document.querySelector('[data-rep-budget]');
	if (!form) return;
	var row = form.querySelector('[data-rep-area-row]');
	var field = form.querySelector('[data-rep-area]');
	var range = form.querySelector('[data-rep-range]');
	var plans = form.querySelectorAll('[data-rep-rate]');
	var MIN = +field.min;
	var MAX = +field.max;

	// 192500 → «192 500» с неразрывными пробелами
	function money(n) {
		return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
	}

	function clamp(v) { return Math.min(MAX, Math.max(MIN, v)); }

	function paint() {
		row.style.setProperty('--fill', ((range.value - MIN) / (MAX - MIN) * 100).toFixed(1) + '%');
	}

	function update(area) {
		plans.forEach(function (card) {
			var rate = Number(card.dataset.repRate);
			var min = Number(card.dataset.repMin);
			var sum = rate * area;
			card.classList.toggle('is-min', sum < min);
			card.querySelector('[data-rep-total]').textContent = money(Math.max(sum, min)) + NBSP + '₽';
			card.querySelector('[data-rep-formula]').textContent = money(rate) + NBSP + '₽/м² × ' + area + NBSP + 'м²';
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

/* Личный кабинет (секция cabinet): выбранный пункт z-choice меняет экран телефона.
   z-choice.js переключает карточку обработчиком на кнопке, этот — делегированием на document, то есть позже:
   берём уже активную карточку и показываем экран из её data-rep-screen-to. */
(function () {
	'use strict';

	var cards = document.querySelector('[data-rep-cab]');
	var phone = document.querySelector('[data-rep-phone]');
	if (!cards || !phone) return;

	function show(n) {
		phone.querySelectorAll('[data-rep-screen]').forEach(function (s) {
			s.classList.toggle('is-active', s.dataset.repScreen === n);
		});
		// вкладка нижней навигации: у одной вкладки может быть несколько экранов
		phone.querySelectorAll('[data-rep-tab]').forEach(function (t) {
			t.classList.toggle('is-active', t.dataset.repTab.split(' ').indexOf(n) !== -1);
		});
	}

	document.addEventListener('click', function (e) {
		if (!e.target.closest('[data-rep-cab] .z-choice__toggle')) return;
		var active = cards.querySelector('.z-choice__card.is-active');
		if (active) show(active.dataset.repScreenTo);
	});

	var first = cards.querySelector('.z-choice__card.is-active');
	show(first ? first.dataset.repScreenTo : '1');

	/* На телефоне и маленьком планшете телефона-мокапа нет (repair.css): все пункты раскрыты сразу.
	   Все карточки — is-active, поэтому z-choice.js на клик не реагирует, а кнопки помечены как неактивные.
	   Шире — снова открыт один пункт. */
	var narrow = matchMedia('(max-width: 767px)');
	var list = cards.querySelectorAll('.z-choice__card');
	var kept = first;
	function setCard(card, open) {
		var toggle = card.querySelector('.z-choice__toggle');
		card.classList.toggle('is-active', open);
		toggle.setAttribute('aria-expanded', String(open));
		card.querySelector('.z-choice__body').hidden = !open;
	}
	function apply() {
		list.forEach(function (card) {
			var toggle = card.querySelector('.z-choice__toggle');
			if (narrow.matches) {
				toggle.setAttribute('tabindex', '-1');
				toggle.setAttribute('aria-disabled', 'true');
			} else {
				toggle.removeAttribute('tabindex');
				toggle.removeAttribute('aria-disabled');
			}
		});
		if (narrow.matches) {
			kept = cards.querySelector('.z-choice__card.is-active') || kept;
			list.forEach(function (card) {
				setCard(card, true);
				card.querySelector('.z-choice__toggle').removeAttribute('aria-expanded'); // сворачивать нечего
			});
		} else {
			list.forEach(function (card) { setCard(card, card === kept); });
			if (kept) show(kept.dataset.repScreenTo);
		}
	}
	narrow.addEventListener('change', apply);
	apply();
})();
