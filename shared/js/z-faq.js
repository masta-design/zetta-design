/* ZETTA — общий слой: FAQ-аккордеон [data-z-faq]: плавное раскрытие, открыт один вопрос */
(function () {
	'use strict';
	var EASE = 'cubic-bezier(.32, .72, 0, 1)';
	var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	/* FAQ (v2): плавное раскрытие, открыт только один вопрос.
	   Анимируется высота всей карточки (от высоты вопроса до полной) — без скачка в конце. */
	document.querySelectorAll('[data-z-faq]').forEach(function (list) {
		var items = Array.prototype.slice.call(list.querySelectorAll('details'));
		var canAnimate = !reduceMotion && !!Element.prototype.animate;

		function run(item, from, to, done) {
			if (item._faqAnim) item._faqAnim.cancel();
			var answer = item.querySelector('.z-faq__answer');
			var opening = to > from;
			var a = item.animate([{ height: from + 'px' }, { height: to + 'px' }],
				{ duration: opening ? 480 : 380, easing: EASE });
			answer.animate([{ opacity: opening ? 0 : 1 }, { opacity: opening ? 1 : 0 }],
				{ duration: opening ? 420 : 220, delay: opening ? 80 : 0, easing: 'ease-out', fill: 'backwards' });
			item._faqAnim = a;
			a.onfinish = function () { item._faqAnim = null; if (done) done(); };
		}

		function close(item) {
			if (!item.open || item.classList.contains('is-closing')) return;
			if (!canAnimate) { item.open = false; return; }
			item.classList.add('is-closing'); // иконка сразу возвращается в «+»
			var from = item.getBoundingClientRect().height;
			var to = item.querySelector('summary').getBoundingClientRect().height;
			run(item, from, to, function () {
				item.style.height = to + 'px'; // держим высоту, пока снимаем open, — без мигания
				item.open = false;
				item.classList.remove('is-closing');
				item.style.height = '';
			});
		}

		function open(item) {
			items.forEach(function (other) { if (other !== item) close(other); });
			if (!canAnimate) { item.open = true; return; }
			var from = item.getBoundingClientRect().height;
			item.classList.remove('is-closing');
			item.open = true;
			var to = item.getBoundingClientRect().height;
			run(item, from, to);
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
