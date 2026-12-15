/* ZETTA HOME — главная: интерактив блоков страницы (общие модули — в shared/js) */
/* Блоки главной, которые проявляются при прокрутке (shared/js/z-reveal.js) */
window.Z_REVEAL = {
	selectors: [
		// хиро анимируется отдельно — CSS-интро .home-hero--intro
		'.z-choice__head', '.z-choice__cards',
		'.home-how__heading', '.home-how__lead', '.home-how__media', '.home-how__steps',
		'.home-ideas__intro', '.home-ideas__main', '.home-concepts__title', '.home-concepts .z-concept', '.home-concepts__more',
		'.z-plaque',
		'.z-split-head',
		'.home-picks__scene', '.home-picks__product', '.home-picks__list', '.home-picks__auto-title', '.home-picks__auto-text',
		'.home-furnish__intro', '.home-furnish .z-category',
		'.z-gallery', '.z-journey__step',
		'.home-calc__params', '.home-calc__result', // калькулятор — два острова, появляются каскадом
		'.z-auction__media', '.z-auction__offers', '.z-vs',
		'.z-showcase__text', '.z-showcase__media',
		'.home-about2__media', '.home-about2__content',
		'.z-faq__intro', '.z-faq__list', '.z-form__intro', '.z-form__card'
	],
	groups: ['.home-furnish__list'], // мобильная лента категорий — целиком
	// крупные фото — без расфокуса (блоки с видео и холстом определяются сами)
	media: ['.home-picks__scene', '.z-gallery', '.z-concept', '.z-category', '.home-furnish__list', '.z-showcase__media']
};

(function () {
	'use strict';

	var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	var EASE = 'cubic-bezier(.32, .72, 0, 1)';

	/* Хиро: параллакс от курсора. Фото (задний план) смещается против курсора,
	   карточки и CTA (передний план) — за ним. Значения --px/--py от −1 до 1, плавно догоняют курсор. */
	document.querySelectorAll('[data-home-parallax]').forEach(function (media) {
		if (reduceMotion) return;
		var mq = window.matchMedia('(hover: hover) and (min-width: 1024px)');
		// Плавность: «пружина» с затуханием, не зависящая от частоты кадров.
		// Цель сначала мягко догоняется (aim), а уже за ней — само смещение (cur): двойное сглаживание
		// убирает рывки при резком входе курсора и на быстрых движениях.
		var TAU_AIM = .18, TAU = .45; // секунды
		var target = { x: 0, y: 0 }, aim = { x: 0, y: 0 }, cur = { x: 0, y: 0 }, raf = null, last = 0;
		function tick(now) {
			var dt = last ? Math.min((now - last) / 1000, .05) : 1 / 60;
			last = now;
			var ka = 1 - Math.exp(-dt / TAU_AIM), k = 1 - Math.exp(-dt / TAU);
			aim.x += (target.x - aim.x) * ka;
			aim.y += (target.y - aim.y) * ka;
			cur.x += (aim.x - cur.x) * k;
			cur.y += (aim.y - cur.y) * k;
			media.style.setProperty('--px', cur.x.toFixed(4));
			media.style.setProperty('--py', cur.y.toFixed(4));
			var moving = Math.abs(target.x - cur.x) + Math.abs(target.y - cur.y) > .0008;
			if (moving) raf = requestAnimationFrame(tick); else { raf = null; last = 0; }
		}
		function go() { if (!raf) raf = requestAnimationFrame(tick); }
		media.addEventListener('pointermove', function (e) {
			if (!mq.matches || e.pointerType === 'touch') return;
			var r = media.getBoundingClientRect();
			target.x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - .5) * 2));
			target.y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - .5) * 2));
			go();
		});
		media.addEventListener('pointerleave', function () { target.x = 0; target.y = 0; go(); });
		mq.addEventListener && mq.addEventListener('change', function () { target.x = target.y = 0; go(); });
	});

	/* Калькулятор: ползунок площади синхронизирован с полем; заливка дорожки — через --fill */
	document.querySelectorAll('[data-home-area]').forEach(function (row) {
		var field = row.querySelector('input[type="number"]');
		var range = row.querySelector('input[type="range"]');
		if (!field || !range) return;
		function paint() {
			var min = +range.min, max = +range.max;
			row.style.setProperty('--fill', ((range.value - min) / (max - min) * 100).toFixed(1) + '%'); // на контейнере — для заливки и ручки
		}
		range.addEventListener('input', function () { field.value = range.value; paint(); });
		// пока тянут — заливка без перехода (CSS .is-dragging), иначе отстаёт от ручки
		range.addEventListener('pointerdown', function () { row.classList.add('is-dragging'); });
		['pointerup', 'pointercancel', 'change'].forEach(function (ev) {
			range.addEventListener(ev, function () { row.classList.remove('is-dragging'); });
		});
		field.addEventListener('input', function () {
			var v = parseFloat(field.value);
			if (!isNaN(v)) { range.value = v; paint(); }
		});
		// после ручного ввода — в пределы 10–400 и целое число
		field.addEventListener('change', function () {
			var min = +field.min, max = +field.max, v = Math.round(parseFloat(field.value));
			if (isNaN(v)) v = +range.value;
			field.value = Math.min(max, Math.max(min, v));
			range.value = field.value;
			paint();
		});
		paint();
	});

	/* Макет личного кабинета: вкладки «Ход проекта / Документы / Заказы» */
	document.querySelectorAll('[data-home-lk]').forEach(function (lk) {
		var tabs = Array.prototype.slice.call(lk.querySelectorAll('[role="tab"]'));
		var box = lk.querySelector('.home-lk__panels');
		var canAnimate = !reduceMotion && !!Element.prototype.animate;

		function activate(tab, focus) {
			if (tab.classList.contains('is-active')) return;
			var h0 = box.getBoundingClientRect().height;
			var next = null;
			tabs.forEach(function (t) {
				var on = t === tab;
				t.classList.toggle('is-active', on);
				t.setAttribute('aria-selected', String(on));
				t.tabIndex = on ? 0 : -1;
				var panel = document.getElementById(t.getAttribute('aria-controls'));
				panel.hidden = !on;
				if (on) next = panel;
			});
			if (focus) tab.focus();
			if (!canAnimate || focus) return; // переключение стрелками — без анимации
			// высота блока — плавно, содержимое — каскадом снизу
			var h1 = box.getBoundingClientRect().height;
			if (Math.abs(h1 - h0) > 1) {
				box.style.overflow = 'hidden';
				var a = box.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: 280, easing: EASE });
				a.onfinish = a.oncancel = function () { box.style.overflow = ''; };
			}
			Array.prototype.slice.call(next.children).forEach(function (child, i) {
				child.animate(
					[{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }],
					{ duration: 260, delay: 30 + Math.min(i, 5) * 35, easing: EASE, fill: 'backwards' }
				);
			});
			// строки списков — лёгким каскадом
			Array.prototype.slice.call(next.querySelectorAll('.home-lk__list > li')).forEach(function (li, i) {
				li.animate(
					[{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }],
					{ duration: 240, delay: 40 + Math.min(i, 6) * 30, easing: EASE, fill: 'backwards' }
				);
			});
		}

		tabs.forEach(function (tab, i) {
			tab.addEventListener('click', function () { activate(tab); });
			tab.addEventListener('keydown', function (e) {
				var dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
				if (!dir) return;
				e.preventDefault();
				activate(tabs[(i + dir + tabs.length) % tabs.length], true);
			});
		});
	});

	/* «Подборка к интерьеру» — точки на фото переключают карточку товара */
	document.querySelectorAll('[data-home-picks]').forEach(function (scene) {
		var section = scene.closest('section');
		var product = section && section.querySelector('[data-home-picks-product]');
		if (!product) return;

		var fields = {
			img: product.querySelector('[data-field="img"]'),
			price: product.querySelector('[data-field="price"]'),
			name: product.querySelector('[data-field="name"]')
		};
		var spots = Array.prototype.slice.call(scene.querySelectorAll('.home-hotspot'));
		// товары в списке под фото — кнопки с тем же data-key, что у точек
		var items = Array.prototype.slice.call(section.querySelectorAll('.home-picks__list .home-mini[data-key]'));
		var animate = scene.hasAttribute('data-home-picks-animate') && !reduceMotion && !!Element.prototype.animate;
		var animTargets = [product.querySelector('.home-picks__product-img'), fields.price, fields.name].filter(Boolean);
		var swapping = null;

		// точки «пингуют» один раз, когда фото впервые на экране — подсказка, что они нажимаются
		if (!reduceMotion && 'IntersectionObserver' in window) {
			spots.forEach(function (s, i) { s.style.setProperty('--d', (.25 + i * .06).toFixed(2) + 's'); });
			var hio = new IntersectionObserver(function (en) {
				if (!en[0].isIntersecting) return;
				hio.disconnect();
				scene.classList.add('is-hinting');
				setTimeout(function () { scene.classList.remove('is-hinting'); }, 3000);
			}, { threshold: .5 });
			hio.observe(scene);
			scene.addEventListener('click', function () { scene.classList.remove('is-hinting'); }); // пользователь уже нажал на точку — подсказка не нужна
		}

		function fill(spot) {
			fields.img.src = spot.dataset.img;
			fields.price.textContent = spot.dataset.price.replace(/ /g, '\u00a0');
			fields.name.textContent = spot.dataset.name;
		}

		// Смена карточки: старый товар уходит вниз в расфокус, новый проявляется (каскадом)
		function swap(spot) {
			if (!animate) { fill(spot); return; }
			if (swapping) swapping.forEach(function (a) { a.cancel(); });
			var out = animTargets.map(function (el, i) {
				return el.animate(
					[{ opacity: 1, transform: 'none' },
					 { opacity: 0, transform: 'translateY(4px)' }],
					{ duration: 100, delay: i * 15, easing: 'cubic-bezier(.23, 1, .32, 1)', fill: 'forwards' }
				);
			});
			swapping = out;
			out[out.length - 1].onfinish = function () {
				// высота названия меняется (1 ↔ 2 строки) — анимируем её, чтобы кнопки ниже съезжали плавно
				var nameEl = fields.name;
				var h0 = nameEl.getBoundingClientRect().height;
				fill(spot);
				var h1 = nameEl.getBoundingClientRect().height;
				if (Math.abs(h1 - h0) > 1) {
					nameEl.style.overflow = 'hidden';
					var grow = nameEl.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: 220, easing: EASE });
					grow.onfinish = grow.oncancel = function () { nameEl.style.overflow = ''; };
				}
				var inn = animTargets.map(function (el, i) {
					return el.animate(
						[{ opacity: 0, transform: 'translateY(-4px)', filter: 'blur(2px)' },
						 { opacity: 1, transform: 'none', filter: 'blur(0)' }],
						{ duration: 200, delay: i * 25, easing: 'cubic-bezier(.23, 1, .32, 1)', fill: 'backwards' }
					);
				});
				out.forEach(function (a) { a.cancel(); });
				swapping = inn;
			};
		}

		function select(key, source) {
			var spot = spots.filter(function (s) { return s.dataset.key === key; })[0];
			if (!spot || spot.classList.contains('is-active')) return;
			spots.forEach(function (s) {
				var isCurrent = s === spot;
				s.classList.toggle('is-active', isCurrent);
				s.setAttribute('aria-pressed', String(isCurrent));
			});
			items.forEach(function (it) {
				var isCurrent = it.dataset.key === key;
				it.classList.toggle('is-active', isCurrent);
				it.setAttribute('aria-pressed', String(isCurrent));
			});
			swap(spot);
			// клик в списке: на мобильном карточка товара выше списка — подкручиваем к ней, если она не видна
			if (source === 'list') {
				var r = product.getBoundingClientRect();
				if (r.top < 0 || r.top > window.innerHeight - 120) {
					product.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
				}
			}
		}

		spots.forEach(function (spot, i) {
			if (!spot.dataset.key) spot.dataset.key = 'spot-' + i; // точка без data-key: даём ключ, чтобы она работала и без пары в списке
			spot.addEventListener('click', function () { select(spot.dataset.key, 'spot'); });
		});
		items.forEach(function (it) {
			it.addEventListener('click', function () { select(it.dataset.key, 'list'); });
		});
	});
})();
