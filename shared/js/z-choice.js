/* ZETTA shared — выбор ситуации (z-choice): карточки-табы, открыта всегда одна.
 * Корень [data-z-choice] > .z-choice__card > .z-choice__toggle + .z-choice__body.
 * data-z-choice-animate — плавная смена высоты карточек (FLIP) + каскадное появление контента. */
(function () {
	'use strict';

	var EASE = 'cubic-bezier(.32, .72, 0, 1)';
	var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	// высота без учёта сжатия при нажатии (scale .99): иначе FLIP доезжает до сжатой высоты и в конце карточка «доскакивает»
	function height(c) {
		var s = parseFloat(getComputedStyle(c).scale);
		return c.getBoundingClientRect().height / (s > 0 ? s : 1);
	}

	document.querySelectorAll('[data-z-choice]').forEach(function (root) {
		var cards = Array.prototype.slice.call(root.querySelectorAll('.z-choice__card'));
		var animate = root.hasAttribute('data-z-choice-animate') && !reduceMotion && !!Element.prototype.animate;

		cards.forEach(function (card) {
			var toggle = card.querySelector('.z-choice__toggle');
			toggle.addEventListener('click', function () {
				if (card.classList.contains('is-active')) return;

				// First: высоты до переключения
				var before = animate ? cards.map(height) : null;
				// быстрый повторный клик: снимаем прошлую анимацию высоты до замера новой
				if (animate) cards.forEach(function (c) { if (c._zAnim) { c._zAnim.cancel(); c._zAnim = null; c.classList.remove('is-animating'); } });
				var prev = root.querySelector('.z-choice__card.is-active');

				cards.forEach(function (other) {
					var isCurrent = other === card;
					other.classList.toggle('is-active', isCurrent);
					other.querySelector('.z-choice__toggle').setAttribute('aria-expanded', String(isCurrent));
					other.querySelector('.z-choice__body').hidden = !isCurrent;
				});

				if (!animate) return;

				// Last + Invert + Play: анимируем высоту от старой к новой
				cards.forEach(function (c, i) {
					var after = height(c);
					if (Math.abs(after - before[i]) < 1) return;
					c.classList.add('is-animating');
					var anim = c.animate(
						[{ height: before[i] + 'px' }, { height: after + 'px' }],
						{ duration: 350, easing: EASE }
					);
					c._zAnim = anim;
					anim.onfinish = function () { c.classList.remove('is-animating'); };
				});

				// Каскадное появление контента и «Подробнее» у свернувшейся карточки
				card.classList.remove('is-revealing');
				if (prev) prev.classList.remove('is-collapsing');
				void card.offsetWidth; // перезапуск CSS-анимации
				card.classList.add('is-revealing');
				if (prev) prev.classList.add('is-collapsing');
				clearTimeout(root._zTimer);
				root._zTimer = setTimeout(function () {
					card.classList.remove('is-revealing');
					if (prev) prev.classList.remove('is-collapsing');
				}, 500);
			});
		});
	});
})();
