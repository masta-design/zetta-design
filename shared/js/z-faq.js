/* ZETTA — общий слой: FAQ-аккордеон [data-z-faq]: плавное раскрытие, можно открыть сразу несколько вопросов.
   Подходит любому списку из <details>: раскрываемая часть — .z-faq__answer или [data-z-faq-body] (смета z-estimate) */
(function () {
	'use strict';
	var EASE = 'cubic-bezier(.32, .72, 0, 1)';
	var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	/* FAQ: плавное раскрытие, каждый вопрос открывается и закрывается сам по себе.
	   Анимируется высота всей карточки (от высоты вопроса до полной) — без скачка в конце. */
	document.querySelectorAll('[data-z-faq]').forEach(function (list) {
		var items = Array.prototype.slice.call(list.querySelectorAll('details'));
		var canAnimate = !reduceMotion && !!Element.prototype.animate;

		function run(item, from, to, opening, done) {
			if (item._faqAnim) item._faqAnim.cancel();
			var answer = item.querySelector('.z-faq__answer, [data-z-faq-body]');
			// прерванная анимация: прозрачность ответа продолжаем с текущей
			var running = answer.getAnimations ? answer.getAnimations() : [];
			var alpha = running.length ? +getComputedStyle(answer).opacity : (opening ? 0 : 1);
			running.forEach(function (r) { r.cancel(); });
			var a = item.animate([{ height: from + 'px' }, { height: to + 'px' }],
				{ duration: opening ? 300 : 250, easing: EASE });
			answer.animate([{ opacity: alpha }, { opacity: opening ? 1 : 0 }],
				{ duration: opening ? 250 : 150, delay: opening ? 50 : 0, easing: 'ease-out', fill: 'backwards' });
			item._faqAnim = a;
			a.onfinish = function () { item._faqAnim = null; if (done) done(); };
		}

		function close(item) {
			if (!item.open || item.classList.contains('is-closing')) return;
			if (!canAnimate) { item.open = false; return; }
			item.classList.add('is-closing'); // иконка сразу возвращается в «+»
			var from = item.getBoundingClientRect().height;
			var to = item.querySelector('summary').getBoundingClientRect().height;
			run(item, from, to, false, function () {
				item.style.height = to + 'px'; // держим высоту, пока снимаем open, — без мигания
				item.open = false;
				item.classList.remove('is-closing');
				item.style.height = '';
			});
		}

		function open(item) {
			if (!canAnimate) { item.open = true; return; }
			var from = item.getBoundingClientRect().height;
			// прошлую анимацию снимаем до замера полной высоты, иначе замерим её промежуточный кадр
			if (item._faqAnim) { item._faqAnim.cancel(); item._faqAnim = null; }
			item.classList.remove('is-closing');
			item.open = true;
			var to = item.getBoundingClientRect().height;
			run(item, from, to, true); // направление задаём явно: при мгновенном повторном клике from === to
		}

		items.forEach(function (item) {
			item.querySelector('summary').addEventListener('click', function (e) {
				e.preventDefault();
				if (item.open && !item.classList.contains('is-closing')) close(item);
				else open(item);
			});
		});
	});
})();
