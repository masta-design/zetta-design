/* ZETTA HOME — Центр интерьерных решений: интерактив блоков страницы (общие модули — в ../shared/js) */

/* Блоки, которые проявляются при прокрутке (shared/js/z-reveal.js). Хиро не включать — у него своё CSS-интро. */
window.Z_REVEAL = {
	selectors: [
		'.z-split-head', '.z-steps', '.z-plaque',
		'.z-journey__step', '.z-gallery',
		'.ctr-include__card',
		'.ctr-wall', '.ctr-help', '.ctr-place',
		'.ctr-form__intro', '.ctr-form__card'
	],
	groups: [] // карусели, которые проявляются целиком
};

/* Хиро: видео-склейка. Широкий файл — от 768px, квадратный — на телефоне; грузится только нужный, при смене ширины переключается. */
(function () {
	var v = document.querySelector('[data-ctr-hero-video]');
	if (!v) return;
	var mq = window.matchMedia('(max-width: 767px)');
	function pick() {
		var k = mq.matches ? 'square' : 'wide';
		if (v.getAttribute('data-cur') === k) return;
		v.setAttribute('data-cur', k);
		v.poster = v.getAttribute('data-' + k + '-poster');
		v.src = v.getAttribute('data-' + k);
		var p = v.play();
		if (p && p.catch) p.catch(function () {});
	}
	pick();
	if (mq.addEventListener) mq.addEventListener('change', pick);
})();

/* Помощник: в пузыре по очереди «печатаются» фразы — «…» → набор → пауза → стирание → следующая.
   Запускается, когда пузырь виден; при prefers-reduced-motion — первая фраза сразу целиком. */
(function () {
	var bubble = document.querySelector('[data-ctr-type]');
	if (!bubble) return;
	var out = bubble.querySelector('[data-ctr-type-text]');
	var phrases = [
		'Здравствуйте! Расскажите о квартире, и я подскажу, с чего начать.',
		'Ещё не выбрали интерьер? Предложу несколько направлений.',
		'Есть дизайн-проект? Подберём под него мебель и материалы.'
	];
	/* высота пузыря — по самой длинной фразе, чтобы блок не прыгал */
	bubble.querySelector('.ctr-bubble__size').textContent = phrases.reduce(function (a, b) { return b.length > a.length ? b : a; });
	if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { out.textContent = phrases[0]; return; }

	var p = 0, timer = null, running = false;
	function wait(fn, ms) { timer = setTimeout(fn, ms); }
	function think() {
		bubble.classList.add('is-thinking');
		out.textContent = '';
		wait(function () { bubble.classList.remove('is-thinking'); type(0); }, 1100);
	}
	function type(i) {
		var text = phrases[p];
		out.textContent = text.slice(0, i);
		if (i < text.length) wait(function () { type(i + 1); }, 28 + Math.random() * 40);
		else wait(function () { erase(text.length); }, 2600);
	}
	function erase(i) {
		out.textContent = phrases[p].slice(0, i);
		if (i > 0) wait(function () { erase(i - 1); }, 12);
		else { p = (p + 1) % phrases.length; wait(think, 300); }
	}
	new IntersectionObserver(function (entries) {
		var visible = entries[0].isIntersecting;
		if (visible && !running) { running = true; think(); }
		else if (!visible && running) { running = false; clearTimeout(timer); bubble.classList.remove('is-thinking'); out.textContent = phrases[p]; }
	}, { threshold: .5 }).observe(bubble);
})();

/* Загрузка дизайн-проекта: клик или перетаскивание на зону; файлы — карточками под зоной, каждую можно убрать.
   Список держим в массиве и переносим в input через DataTransfer (демо, ничего не отправляется). */
(function () {
	var zone = document.querySelector('[data-ctr-drop]');
	if (!zone) return;
	var input = zone.querySelector('input[type="file"]');
	var title = zone.querySelector('[data-ctr-drop-title]');
	var list = document.querySelector('[data-ctr-files]');
	var titleText = title.textContent;
	var files = [];
	var depth = 0;
	var LIMIT = 50 * 1048576; /* лимит файла — заглушка, уточнить у программистов; совпадает с подсказкой под зоной */

	function size(b) {
		if (b < 1024) return b + ' Б';
		if (b < 1048576) return Math.round(b / 1024) + ' КБ';
		return (b / 1048576).toFixed(1).replace('.', ',') + ' МБ';
	}
	function ext(name) {
		var m = /\.([a-z0-9]{1,4})$/i.exec(name);
		return m ? m[1] : 'файл';
	}
	function sync() {
		try {
			var dt = new DataTransfer();
			files.forEach(function (f) { if (f.size <= LIMIT) dt.items.add(f); });
			input.files = dt.files;
		} catch (e) { /* старые браузеры: список только визуальный */ }
	}
	function render() {
		list.innerHTML = '';
		files.forEach(function (f, i) {
			var li = document.createElement('li');
			var big = f.size > LIMIT;
			li.className = 'ctr-file' + (big ? ' is-too-big' : '');
			li.innerHTML = '<span class="ctr-file__icon" aria-hidden="true"></span>' +
				'<span class="ctr-file__body"><span class="ctr-file__name"></span><span class="ctr-file__size"></span></span>' +
				'<button type="button" class="ctr-file__remove"></button>';
			li.querySelector('.ctr-file__icon').textContent = ext(f.name);
			li.querySelector('.ctr-file__name').textContent = f.name;
			li.querySelector('.ctr-file__size').textContent = big
				? size(f.size) + ' — больше 50 МБ, не отправится. Уберите файл или сожмите в архив'
				: size(f.size);
			var btn = li.querySelector('.ctr-file__remove');
			btn.setAttribute('aria-label', 'Убрать файл ' + f.name);
			btn.addEventListener('click', function () { files.splice(i, 1); sync(); render(); });
			list.appendChild(li);
		});
		list.hidden = !files.length;
		title.textContent = files.length ? 'Добавить ещё файлы' : titleText;
	}
	function add(newFiles) {
		Array.prototype.forEach.call(newFiles, function (f) {
			var dup = files.some(function (x) { return x.name === f.name && x.size === f.size; });
			if (!dup) files.push(f);
		});
		sync();
		render();
	}

	zone.addEventListener('dragenter', function (e) { e.preventDefault(); depth++; zone.classList.add('is-drag'); });
	zone.addEventListener('dragover', function (e) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; });
	zone.addEventListener('dragleave', function () { if (--depth <= 0) { depth = 0; zone.classList.remove('is-drag'); } });
	zone.addEventListener('drop', function (e) {
		e.preventDefault();
		depth = 0;
		zone.classList.remove('is-drag');
		if (e.dataTransfer.files.length) add(e.dataTransfer.files);
	});
	if (input.form) input.form.addEventListener('reset', function () { files = []; render(); });
	/* выбор через диалог: input.files заменяется — берём новые и добавляем к списку */
	input.addEventListener('change', function () {
		var picked = Array.prototype.slice.call(input.files);
		add(picked.filter(function (f) { return files.indexOf(f) < 0; }));
	});
})();

/* Форма записи (демо): маска телефона, проверка обязательных полей, экран «Заявка отправлена».
   Ничего не отправляется — рабочую отправку и проверку настроят программисты. */
(function () {
	var form = document.querySelector('[data-ctr-form]');
	if (!form) return;
	var done = document.querySelector('[data-ctr-done]');
	var phone = form.querySelector('[data-ctr-phone]');

	/* маска: +7 (XXX) XXX-XX-XX; 8 и 7 в начале считаем кодом страны */
	function digits(v) {
		var d = v.replace(/\D/g, '');
		if (d[0] === '7' || d[0] === '8') d = d.slice(1);
		return d.slice(0, 10);
	}
	function format(d) {
		if (!d) return '';
		var out = '+7 (' + d.slice(0, 3);
		if (d.length >= 3) out += ') ' + d.slice(3, 6);
		if (d.length >= 6) out += '-' + d.slice(6, 8);
		if (d.length >= 8) out += '-' + d.slice(8, 10);
		return out;
	}
	phone.addEventListener('input', function () { phone.value = format(digits(phone.value)); });
	phone.addEventListener('focus', function () { if (!phone.value) phone.value = '+7 ('; });
	phone.addEventListener('blur', function () { if (!digits(phone.value)) phone.value = ''; });

	function field(el) { return el.closest('.ctr-field, .ctr-check'); }
	function check(el) {
		var ok = el.type === 'checkbox' ? el.checked
			: el === phone ? digits(el.value).length === 10
			: el.value.trim() !== '';
		field(el).classList.toggle('is-error', !ok);
		return ok;
	}
	var required = Array.prototype.slice.call(form.querySelectorAll('[required]'));
	/* после первой попытки отправки ошибки снимаются по мере исправления */
	required.forEach(function (el) {
		el.addEventListener(el.type === 'checkbox' ? 'change' : 'input', function () {
			if (field(el).classList.contains('is-error')) check(el);
		});
	});

	form.addEventListener('submit', function (e) {
		e.preventDefault();
		var bad = required.filter(function (el) { return !check(el); });
		if (bad.length) { bad[0].focus(); return; }
		form.hidden = true;
		done.hidden = false;
		done.focus();
	});
	document.querySelector('[data-ctr-again]').addEventListener('click', function () {
		form.reset();
		done.hidden = true;
		form.hidden = false;
	});
})();

/* Переключатель «Избранное / Дизайн-проект»: показывает нужную панель под ним */
(function () {
	var seg = document.querySelector('[data-ctr-seg]');
	if (!seg) return;
	var panels = document.querySelectorAll('[data-ctr-panel]');
	function show() {
		var v = seg.querySelector('input:checked').value;
		Array.prototype.forEach.call(panels, function (p) { p.hidden = p.getAttribute('data-ctr-panel') !== v; });
	}
	seg.addEventListener('change', show);
	var form = seg.closest('form');
	if (form) form.addEventListener('reset', function () { setTimeout(show); });
	show();
})();
