/* ZETTA — форма записи z-form (демо): загрузка файлов, маска телефона, проверка полей, экран «Заявка отправлена»,
   переключатель «Избранное / Дизайн-проект». Ничего не отправляет: рабочую отправку настроят программисты. */

/* Загрузка дизайн-проекта: клик или перетаскивание на зону; файлы — карточками под зоной, каждую можно убрать.
   Список держим в массиве и переносим в input через DataTransfer (демо, ничего не отправляется). */
(function () {
	var zone = document.querySelector('[data-z-form-drop]');
	if (!zone) return;
	var input = zone.querySelector('input[type="file"]');
	var title = zone.querySelector('[data-z-form-drop-title]');
	var list = document.querySelector('[data-z-form-files]');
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
	var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	function render(fresh) {
		list.innerHTML = '';
		files.forEach(function (f, i) {
			var li = document.createElement('li');
			var big = f.size > LIMIT;
			li.className = 'z-file' + (big ? ' is-too-big' : '');
			if (!fresh || fresh.indexOf(f) < 0) li.style.animation = 'none'; // появляются только новые
			li.innerHTML = '<span class="z-file__icon" aria-hidden="true"></span>' +
				'<span class="z-file__body"><span class="z-file__name"></span><span class="z-file__size"></span></span>' +
				'<button type="button" class="z-file__remove"></button>';
			li.querySelector('.z-file__icon').textContent = ext(f.name);
			li.querySelector('.z-file__name').textContent = f.name;
			li.querySelector('.z-file__size').textContent = big
				? size(f.size) + ' — больше 50 МБ, не отправится. Уберите файл или сожмите в архив'
				: size(f.size);
			var btn = li.querySelector('.z-file__remove');
			btn.setAttribute('aria-label', 'Убрать файл ' + f.name);
			btn.addEventListener('click', function () {
				function drop() { files.splice(files.indexOf(f), 1); sync(); render(); }
				if (reduce || !li.animate) return drop();
				// уход быстрее появления: гаснет и схлопывается, соседи подтягиваются (−8px — зазор списка)
				var h = li.getBoundingClientRect().height;
				li.style.overflow = 'hidden';
				li.style.pointerEvents = 'none';
				li.animate([
					{ height: h + 'px', opacity: 1, marginBottom: '0px' },
					{ height: '0px', opacity: 0, paddingTop: '0px', paddingBottom: '0px', borderTopWidth: '0px', borderBottomWidth: '0px', marginBottom: '-8px' }
				], { duration: 160, easing: 'cubic-bezier(.23, 1, .32, 1)', fill: 'forwards' }).onfinish = drop;
			});
			list.appendChild(li);
		});
		list.hidden = !files.length;
		title.textContent = files.length ? 'Добавить ещё файлы' : titleText;
	}
	function add(newFiles) {
		var fresh = [];
		Array.prototype.forEach.call(newFiles, function (f) {
			var dup = files.some(function (x) { return x.name === f.name && x.size === f.size; });
			if (!dup) { files.push(f); fresh.push(f); }
		});
		sync();
		render(fresh);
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
	var form = document.querySelector('[data-z-form]');
	if (!form) return;
	var done = document.querySelector('[data-z-form-done]');
	var phone = form.querySelector('[data-z-form-phone]');

	/* маска: +7 (XXX) XXX-XX-XX; 8 и 7 в начале считаем кодом страны */
	function digits(v) {
		var d = v.replace(/\D/g, '');
		if (d[0] === '7' || d[0] === '8') d = d.slice(1);
		return d.slice(0, 10);
	}
	function format(d) {
		if (!d) return '';
		var out = '+7 (' + d.slice(0, 3);
		if (d.length > 3) out += ') ' + d.slice(3, 6);
		if (d.length > 6) out += '-' + d.slice(6, 8);
		if (d.length > 8) out += '-' + d.slice(8, 10);
		return out;
	}
	// При удалении через разделитель захватываем и соседнюю цифру.
	phone.addEventListener('beforeinput', function (e) {
		var start = phone.selectionStart;
		if (start !== phone.selectionEnd || !phone.value.startsWith('+7 (')) return;
		var end = start;
		if (e.inputType === 'deleteContentBackward') {
			while (start > 4 && !/\d/.test(phone.value[start - 1])) start--;
			if (start > 4 && start !== end) phone.setSelectionRange(start - 1, end);
		} else if (e.inputType === 'deleteContentForward') {
			while (end < phone.value.length && !/\d/.test(phone.value[end])) end++;
			if (end > start) phone.setSelectionRange(start, end + 1);
		}
	});
	phone.addEventListener('input', function () {
		// Привязываем курсор к цифрам, чтобы разделители не мешали редактированию.
		var count = digits(phone.value.slice(0, phone.selectionStart)).length;
		var value = format(digits(phone.value));
		phone.value = value;
		var pos = value ? 4 : 0;
		while (count && pos < value.length) {
			if (/\d/.test(value[pos])) count--;
			pos++;
		}
		phone.setSelectionRange(pos, pos);
	});
	phone.addEventListener('focus', function () { if (!phone.value) phone.value = '+7 ('; });
	phone.addEventListener('blur', function () { if (!digits(phone.value)) phone.value = ''; });

	function field(el) { return el.closest('.z-field, .z-check'); }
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
	document.querySelector('[data-z-form-again]').addEventListener('click', function () {
		form.reset();
		done.hidden = true;
		form.hidden = false;
	});
})();

/* Переключатель «Избранное / Дизайн-проект»: показывает нужную панель под ним.
   Смена — плавно: высота перетекает от старой панели к новой, содержимое новой проявляется из лёгкого расфокуса. */
(function () {
	var seg = document.querySelector('[data-z-form-seg]');
	if (!seg) return;
	var panels = Array.prototype.slice.call(document.querySelectorAll('[data-z-form-panel]'));
	var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
	var running = [];

	function stop() {
		running.forEach(function (a) { a.cancel(); });
		running = [];
		panels.forEach(function (p) { p.classList.remove('is-switching'); });
	}
	function show(animate) {
		var v = seg.querySelector('input:checked').value;
		var prev = panels.filter(function (p) { return !p.hidden; })[0];
		var next = panels.filter(function (p) { return p.getAttribute('data-z-form-panel') === v; })[0];
		// высоту «было» берём до отмены прошлой анимации: быстрый повторный клик продолжает с текущего места
		var from = prev ? prev.getBoundingClientRect().height : 0;
		stop();
		panels.forEach(function (p) { p.hidden = p !== next; });
		if (!animate || !from || prev === next || !next.animate) return;

		var fade = [{ opacity: 0, filter: 'blur(4px)' }, { opacity: 1, filter: 'blur(0px)' }];
		if (reduce.matches) fade = [{ opacity: 0 }, { opacity: 1 }];
		Array.prototype.forEach.call(next.children, function (el) {
			if (el.hidden) return;
			running.push(el.animate(fade, { duration: 220, delay: 60, easing: 'ease-out', fill: 'backwards' }));
		});
		if (reduce.matches) return;

		var to = next.getBoundingClientRect().height;
		next.classList.add('is-switching');
		var a = next.animate([{ height: from + 'px' }, { height: to + 'px' }],
			{ duration: 280, easing: 'cubic-bezier(.32, .72, 0, 1)' });
		a.onfinish = function () { next.classList.remove('is-switching'); };
		running.push(a);
	}
	seg.addEventListener('change', function () { show(true); });
	/* ссылка на форму с заранее выбранным пунктом: data-z-form-pick="project" */
	document.addEventListener('click', function (e) {
		var link = e.target.closest('[data-z-form-pick]');
		var input = link && seg.querySelector('input[value="' + link.getAttribute('data-z-form-pick') + '"]');
		if (input && !input.checked) { input.checked = true; show(false); }
	});
	var form = seg.closest('form');
	if (form) form.addEventListener('reset', function () { setTimeout(function () { show(false); }); });
	show(false);
})();
