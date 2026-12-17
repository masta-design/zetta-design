/* ZETTA — форма записи z-form (демо): загрузка файлов, маска телефона, проверка полей, экран «Заявка отправлена»,
   переключатель «Избранное / Дизайн-проект», боковая форма. Ничего не отправляет: отправку на сервер нужно подключить на сайте.
   Форм на странице может быть две: в секции [data-z-form-card] и в боковой панели [data-z-form-drawer] (form-drawer.html).

   Боковая форма открывается с любой страницы, где подключены её разметка и этот файл:
   - атрибут data-z-form-open на ссылке или кнопке; data-z-form-open="project" — сразу выбран «Дизайн-проект», "fav" — «Избранное»;
   - из кода: window.zForm.open('project').
   Ссылке оставляем обычный href на страницу с формой: он сработает без скрипта и при открытии в новой вкладке. */
(function () {
	'use strict';

	var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
	var uid = 0; /* номера для id текстов ошибок: общие, чтобы у двух форм не совпали */

	/* Боковая панель на <dialog>: выезжает справа, страница под ней не прокручивается. Панели могут открываться одна
	   над другой (форма, над ней выбор идей) — прокрутка возвращается, когда закрыта последняя. */
	var locks = 0;
	function drawer(dlg, onClose) {
		var page = document.documentElement;
		var timer, locked = false, pressed = null;
		function lock(on) {
			if (on === locked) return;
			locked = on;
			locks += on ? 1 : -1;
			if (on && locks === 1) {
				/* ширина полосы прокрутки страницы: её место займёт отступ справа (см. html.z-pick-lock) */
				page.style.setProperty('--z-sbw', (window.innerWidth - page.clientWidth) + 'px');
				page.classList.add('z-pick-lock');
			}
			if (!locks) page.classList.remove('z-pick-lock');
		}
		function open() {
			clearTimeout(timer);
			lock(true);
			if (!dlg.open) dlg.showModal();
			void dlg.offsetWidth; // стартовое положение до класса — иначе панель не выедет
			dlg.classList.add('is-open');
		}
		function close() {
			if (!dlg.open || !dlg.classList.contains('is-open')) return;
			dlg.classList.remove('is-open');
			var ms = reduce.matches ? 0 : parseFloat(getComputedStyle(dlg).transitionDuration) * 1000 || 0;
			timer = setTimeout(function () { dlg.close(); }, ms);
		}
		/* Esc — своё закрытие с анимацией вместо мгновенного. Проверяем target: такое же событие всплывает от поля
		   выбора файла, когда его диалог закрыли без выбора */
		dlg.addEventListener('cancel', function (e) {
			if (e.target !== dlg) return;
			e.preventDefault();
			close();
		});
		/* щелчок по затемнению приходит на сам dialog, содержимое его целиком закрывает. Нажатие тоже должно начаться
		   на затемнении: иначе панель закрывалась бы, когда выделяют текст в поле и отпускают кнопку за её краем */
		dlg.addEventListener('pointerdown', function (e) { pressed = e.target; });
		dlg.addEventListener('click', function (e) { if (e.target === dlg && pressed === dlg) close(); });
		/* срабатывает и при закрытии в обход close() (браузер, повторный Esc) */
		dlg.addEventListener('close', function (e) {
			if (e.target !== dlg) return;
			dlg.classList.remove('is-open');
			lock(false);
			if (onClose) onClose();
		});
		return { open: open, close: close };
	}

	/* Загрузка дизайн-проекта: клик или перетаскивание на зону; файлы — карточками под зоной, каждую можно убрать.
	   Список держим в массиве и переносим в input через DataTransfer (демо, ничего не отправляется). */
	function initUpload(root) {
		var zone = root.querySelector('[data-z-form-drop]');
		if (!zone) return;
		var input = zone.querySelector('input[type="file"]');
		var title = zone.querySelector('[data-z-form-drop-title]');
		var list = root.querySelector('[data-z-form-files]');
		var titleText = title.textContent;
		var files = [];
		var depth = 0;
		var LIMIT = 50 * 1048576; /* лимит файла — заглушка: поставить реальный и поправить подсказку под зоной */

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
					if (reduce.matches || !li.animate) return drop();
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
	}

	/* Форма записи (демо): маска телефона, проверка обязательных полей, экран «Заявка отправлена».
	   Ничего не отправляется — отправку и проверку на сервере нужно подключить на сайте. */
	function initFields(root) {
		var form = root.querySelector('[data-z-form]');
		var done = root.querySelector('[data-z-form-done]');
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
		/* текст ошибки поля связываем с полем (aria-describedby): чтение экрана назовёт его вместе с полем.
		   У согласия своего текста в разметке нет — добавляем, чтобы ошибка была не только цветом. */
		function errorOf(el) {
			var f = field(el);
			var err = f.classList.contains('z-check') ? f.nextElementSibling : f.querySelector('.z-field__error');
			if (f.classList.contains('z-check') && !(err && err.classList.contains('z-check__error'))) {
				err = document.createElement('span'); // не p: сброс .z-page p снял бы отступ
				err.className = 'z-check__error';
				err.textContent = 'Нужно согласие на\u00a0обработку данных';
				f.after(err);
			}
			if (err && !err.id) err.id = 'z-form-err-' + (++uid);
			return err;
		}
		function check(el) {
			var ok = el.type === 'checkbox' ? el.checked
				: el === phone ? digits(el.value).length === 10
				: el.value.trim() !== '';
			field(el).classList.toggle('is-error', !ok);
			var err = errorOf(el);
			if (err) {
				err.classList.toggle('is-shown', !ok);
				var ids = (el.getAttribute('aria-describedby') || '').split(' ').filter(function (x) { return x && x !== err.id; });
				if (!ok) ids.push(err.id);
				if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
				else el.removeAttribute('aria-describedby');
			}
			if (ok) el.removeAttribute('aria-invalid'); else el.setAttribute('aria-invalid', 'true');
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
			root.dispatchEvent(new CustomEvent('z-form-sent'));
		});
		/* чистая форма вместо экрана «Заявка отправлена» */
		function clear() {
			form.reset();
			required.forEach(function (el) {
				field(el).classList.remove('is-error');
				el.removeAttribute('aria-invalid');
				var err = errorOf(el);
				if (err) err.classList.remove('is-shown');
			});
			done.hidden = true;
			form.hidden = false;
		}
		var again = root.querySelector('[data-z-form-again]');
		if (again) again.addEventListener('click', function () {
			clear();
			/* фокус — в первое поле: кнопка «Заполнить заново» скрылась вместе с экраном */
			var first = form.querySelector('input:not([type="hidden"]), textarea');
			if (first) first.focus();
		});
		return { clear: clear };
	}

	/* Переключатель «Избранное / Дизайн-проект»: показывает нужную панель под ним.
	   Смена — плавно: высота перетекает от старой панели к новой, содержимое новой проявляется из лёгкого расфокуса. */
	function initSwitch(root) {
		var seg = root.querySelector('[data-z-form-seg]');
		if (!seg) return;
		var panels = Array.prototype.slice.call(root.querySelectorAll('[data-z-form-panel]'));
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
		/* выбрать пункт из кода, без анимации */
		function set(value) {
			var input = Array.prototype.filter.call(seg.querySelectorAll('input'), function (i) { return i.value === value; })[0];
			if (input && !input.checked) { input.checked = true; show(false); }
			return !!input;
		}
		var form = seg.closest('form');
		if (form) form.addEventListener('reset', function () { setTimeout(function () { show(false); }); });
		show(false);
		return { set: set };
	}

	/* Избранное в форме (демо): идеи из избранного посетителя (window.zFav из js/z-fav.js) прикрепляются к заявке.
	   Состояния блока [data-z-pick-field]: избранное пустое — ссылка «Выбрать идеи» в каталог; есть избранное — кнопка
	   «Выбрать из избранного»; выбраны 1–5 — мини-карточки и «Изменить выбор». Выбор — в панели справа [data-z-pick]:
	   нажатие на карточку отмечает её, повторное снимает; крестик на мини-карточке убирает идею из заявки; внизу пять мест под выбранные и кнопка.
	   Закрытие без подтверждения выбор не меняет. Выбранное уходит с формой полями fav[] (id из избранного). */
	function initPick(root) {
		var field = root.querySelector('[data-z-pick-field]');
		var dlg = root.querySelector('[data-z-pick]');
		if (!field || !dlg || !window.zFav) return;

		var MAX = 5;
		var empty = field.querySelector('[data-z-pick-empty]');
		var start = field.querySelector('[data-z-pick-start]');
		var chosenBox = field.querySelector('[data-z-pick-chosen]');
		var chosenList = field.querySelector('[data-z-pick-list]');
		var fieldNote = field.querySelector('[data-z-pick-note]');
		var count = field.querySelector('[data-z-pick-count]');
		var cards = dlg.querySelector('[data-z-pick-cards]');
		var slots = dlg.querySelector('[data-z-pick-slots]');
		var total = dlg.querySelector('[data-z-pick-total]');
		var status = dlg.querySelector('[data-z-pick-status]');
		var note = dlg.querySelector('[data-z-pick-note]');
		var hint = dlg.querySelector('[data-z-pick-hint]');
		var done = dlg.querySelector('[data-z-pick-done]');
		var chosen = [];   // прикреплено к заявке: id по порядку выбора
		var draft = [];    // выбор в открытой панели
		var added = null;  // последняя добавленная — её место внизу проявляется

		/* 1 идея, 2 идеи, 5 идей */
		function plural(n, one, few, many) {
			var d = n % 10, h = n % 100;
			if (d === 1 && h !== 11) return one;
			if (d >= 2 && d <= 4 && (h < 12 || h > 14)) return few;
			return many;
		}
		function favs() {
			var map = {};
			zFav.list('interior').forEach(function (x) { map[x.id] = x; });
			return map;
		}
		function el(tag, cls, text) {
			var e = document.createElement(tag);
			if (cls) e.className = cls;
			if (text) e.textContent = text;
			return e;
		}
		function img(src) {
			var i = el('img');
			i.src = src;
			i.alt = '';
			i.loading = 'lazy';
			return i;
		}

		/* ---------- блок в форме ---------- */
		function renderField(fresh) {
			var map = favs();
			chosen = chosen.filter(function (id) { return map[id]; }); // убранное из избранного уходит и из заявки
			var hasFav = Object.keys(map).length > 0;
			empty.hidden = hasFav;
			start.hidden = !hasFav || chosen.length > 0;
			chosenBox.hidden = !chosen.length;
			if (fieldNote) fieldNote.hidden = chosen.length > 0;
			if (count) count.textContent = 'Выбрано ' + chosen.length + ' из\u00a0' + MAX;
			chosenList.innerHTML = '';
			chosen.forEach(function (id, i) {
				var f = map[id];
				var li = el('li', 'z-form-fav__item');
				li.title = f.sub ? f.title + ', ' + f.sub : f.title;
				if (fresh && !reduce.matches) {
					li.classList.add('is-new');
					li.style.setProperty('--i', i);
				}
				var media = el('span', 'z-form-fav__media');
				media.appendChild(img(f.img));
				li.appendChild(media);
				li.appendChild(el('span', 'z-form-fav__title', f.title));
				if (f.sub) li.appendChild(el('span', 'z-form-fav__sub', f.sub));
				var rm = el('button', 'z-form-fav__remove');
				rm.type = 'button';
				rm.setAttribute('data-id', id);
				rm.setAttribute('aria-label', 'Убрать «' + f.title + '»');
				li.appendChild(rm);
				var input = el('input');
				input.type = 'hidden';
				input.name = 'fav[]';
				input.value = id;
				li.appendChild(input);
				chosenList.appendChild(li);
			});
		}

		/* ---------- панель ---------- */
		function renderCards() {
			var list = zFav.list('interior');
			total.textContent = 'В избранном ' + list.length + '\u00a0' + plural(list.length, 'идея', 'идеи', 'идей');
			cards.innerHTML = '';
			/* избранное опустело (удалили на другой вкладке) — подсказка и ссылка в каталог */
			if (!list.length) {
				var li0 = el('li', 'z-pick__empty');
				li0.appendChild(el('p', 'z-pick__empty-text', 'В\u00a0избранном пусто'));
				var a = el('a', 'z-btn z-btn--neutral', 'Выбрать идеи');
				a.href = empty.getAttribute('href');
				li0.appendChild(a);
				cards.appendChild(li0);
			}
			list.forEach(function (f) {
				var li = el('li');
				var b = el('button', 'z-pick-card');
				b.type = 'button';
				b.setAttribute('data-id', f.id);
				var media = el('span', 'z-pick-card__media');
				media.appendChild(img(f.img));
				media.appendChild(el('span', 'z-pick-card__mark'));
				b.appendChild(media);
				b.appendChild(el('span', 'z-pick-card__title', f.title));
				if (f.sub) b.appendChild(el('span', 'z-pick-card__sub', f.sub));
				li.appendChild(b);
				cards.appendChild(li);
			});
		}
		function renderState() {
			var map = favs();
			var n = draft.length;
			var full = n >= MAX;
			cards.querySelectorAll('.z-pick-card').forEach(function (b) {
				var id = b.getAttribute('data-id');
				var pos = draft.indexOf(id);
				var title = map[id] ? map[id].title : '';
				b.setAttribute('aria-pressed', pos >= 0 ? 'true' : 'false');
				if (full && pos < 0) b.setAttribute('aria-disabled', 'true');
				else b.removeAttribute('aria-disabled');
				b.setAttribute('aria-label', pos >= 0 ? title + ', выбрана' : title);
			});
			slots.innerHTML = '';
			for (var i = 0; i < MAX; i++) {
				var li = el('li', 'z-pick__slot');
				var id = draft[i];
				if (id && map[id]) {
					li.classList.add('is-filled');
					if (id === added) li.classList.add('is-new');
					var b = el('button', 'z-pick__slot-btn');
					b.type = 'button';
					b.setAttribute('data-id', id);
					b.setAttribute('aria-label', 'Убрать «' + map[id].title + '»');
					b.appendChild(img(map[id].img));
					b.appendChild(el('span', 'z-pick__remove'));
					li.appendChild(b);
				}
				slots.appendChild(li);
			}
			hint.classList.remove('is-alert');
			if (!n) {
				status.textContent = 'Выберите от\u00a01 до\u00a05\u00a0идей';
				note.textContent = 'Их обсудим на\u00a0встрече с\u00a0менеджером';
			} else if (!full) {
				var left = MAX - n;
				status.textContent = 'Выбрано ' + n + ' из\u00a0' + MAX;
				note.textContent = 'Можно добавить ещё ' + left + '\u00a0' + plural(left, 'идею', 'идеи', 'идей');
			} else {
				status.textContent = 'Выбрано 5 из\u00a05';
				note.textContent = 'Вы добавили максимум идей';
			}
			/* без выбора можно продолжить: идеи для записи не обязательны */
			done.innerHTML = '';
			if (n) {
				done.appendChild(document.createTextNode('Прикрепить к\u00a0заявке'));
				done.appendChild(el('span', 'z-pick__badge', String(n)));
			} else {
				done.textContent = 'Продолжить без\u00a0идей';
			}
		}
		function toggle(id) {
			var pos = draft.indexOf(id);
			added = null;
			if (pos >= 0) draft.splice(pos, 1);
			else if (draft.length < MAX) { draft.push(id); added = id; }
			renderState();
		}

		var panel = drawer(dlg);
		function open() {
			draft = chosen.slice();
			added = null;
			renderCards();
			renderState();
			panel.open();
			cards.scrollTop = 0;
		}

		field.addEventListener('click', function (e) {
			if (e.target.closest('[data-z-pick-open]')) open();
			var rm = e.target.closest('.z-form-fav__remove');
			if (!rm) return;
			var pos = chosen.indexOf(rm.getAttribute('data-id'));
			chosen.splice(pos, 1);
			renderField(false);
			/* фокус — на соседний крестик, а если идей не осталось — на видимую кнопку блока */
			var rest = chosenList.querySelectorAll('.z-form-fav__remove');
			var next = rest[Math.min(pos, rest.length - 1)] ||
				Array.prototype.filter.call(field.querySelectorAll('[data-z-pick-open]'), function (b) { return b.offsetParent; })[0];
			if (next) next.focus();
		});
		cards.addEventListener('click', function (e) {
			var b = e.target.closest('.z-pick-card');
			if (!b) return;
			if (b.getAttribute('aria-disabled') === 'true') {
				/* шестая: подсказка вспыхивает цветом темы */
				hint.classList.remove('is-alert');
				void hint.offsetWidth;
				hint.classList.add('is-alert');
				return;
			}
			toggle(b.getAttribute('data-id'));
		});
		slots.addEventListener('click', function (e) {
			var b = e.target.closest('.z-pick__slot-btn');
			if (!b) return;
			var id = b.getAttribute('data-id');
			var pos = draft.indexOf(id);
			toggle(id);
			/* место перерисовано — фокус на соседнее занятое место, а если пусто — на карточку этой идеи */
			var rest = slots.querySelectorAll('.z-pick__slot-btn');
			var next = rest[Math.min(pos, rest.length - 1)] || cards.querySelector('.z-pick-card[data-id="' + id.replace(/"/g, '\\"') + '"]');
			if (next) next.focus();
		});
		done.addEventListener('click', function () {
			chosen = draft.slice();
			renderField(true);
			panel.close();
			/* фокус — на видимую кнопку блока: прежняя могла скрыться */
			var next = Array.prototype.filter.call(field.querySelectorAll('[data-z-pick-open]'), function (b) { return b.offsetParent; })[0];
			if (next) dlg.addEventListener('close', function () { next.focus(); }, { once: true });
		});
		dlg.querySelector('[data-z-pick-close]').addEventListener('click', panel.close);

		document.addEventListener('z-fav-change', function () {
			renderField(false);
			if (dlg.open) { renderCards(); draft = draft.filter(function (id) { return favs()[id]; }); renderState(); }
		});
		var form = field.closest('form');
		if (form) form.addEventListener('reset', function () { chosen = []; renderField(false); });
		renderField(false);
	}

	/* Заявка на конкретный интерьер: карточка [data-z-form-interior-card] встаёт вместо блока выбора [data-z-form-attach].
	   Открывает ссылка с data-z-form-open и data-z-form-interior внутри [data-z-interior]; данные — в атрибутах этого элемента:
	   data-z-fav-title, -sub, -img (те же, что у избранного), data-area, data-price — если есть. Сегмент — выбранный пункт [data-z-segment]
	   внутри него или, если там нет, на странице. data-z-form-title — свой заголовок карточки («Обсудим эту квартиру»).
	   Крестик убирает интерьер и возвращает блок выбора. С формой уходят поля interior и segment. */
	function initInterior(root) {
		var box = root.querySelector('[data-z-form-interior-card]');
		var attach = root.querySelector('[data-z-form-attach]');
		if (!box || !attach) return { set: function () {} };
		function part(name) { return box.querySelector('[data-z-form-interior-' + name + ']'); }
		function line(name, text) { part(name).textContent = text; part(name).hidden = !text; }
		var heading = part('heading');
		var headingText = heading.innerHTML;

		function set(src) {
			box.hidden = !src;
			attach.hidden = !!src;
			/* скрытый блок в заявку не уходит */
			Array.prototype.forEach.call(attach.querySelectorAll('input'), function (i) { i.disabled = !!src; });
			Array.prototype.forEach.call(box.querySelectorAll('input'), function (i) { i.disabled = !src; });
			if (!src) return;
			var ownHeading = src.getAttribute('data-z-form-title');
			if (ownHeading) heading.textContent = ownHeading; else heading.innerHTML = headingText;
			var title = src.getAttribute('data-z-fav-title');
			var picked = '[data-z-segment] input:checked';
			var seg = src.querySelector(picked) || document.querySelector(picked);
			var segName = seg ? seg.parentNode.textContent.trim() : '';
			part('img').src = src.getAttribute('data-z-fav-img');
			/* короткий предлог не остаётся в конце строки; в заявку уходит название без замен */
			part('title').textContent = title.replace(/(^|[\s\u00a0])([а-яё]{1,2}) /gi, '$1$2\u00a0');
			/* у «Идей» нет площади, цены и сегмента — пустые строки не показываем */
			var area = src.getAttribute('data-area');
			var price = src.getAttribute('data-price');
			line('price', [area && area + '\u00a0м²', price && price + '\u00a0₽'].filter(Boolean).join(', '));
			line('segment', segName ? 'Сегмент «' + segName + '»' : '');
			part('id').value = title + '|' + src.getAttribute('data-z-fav-sub');
			part('segment-id').value = seg ? seg.value : '';
		}
		box.addEventListener('click', function (e) {
			if (!e.target.closest('[data-z-form-interior-remove]')) return;
			set(null);
			/* фокус — на вернувшийся переключатель: крестика больше нет */
			var radio = attach.querySelector('[data-z-form-seg] input:checked');
			if (radio) radio.focus();
		});
		set(null);
		return { set: set };
	}

	/* Форма в секции страницы */
	Array.prototype.forEach.call(document.querySelectorAll('[data-z-form-card]'), function (root) {
		if (!root.querySelector('[data-z-form]')) return;
		initUpload(root);
		initFields(root);
		var choice = initSwitch(root);
		initPick(root);
		if (!choice) return;
		/* ссылка на форму с заранее выбранным пунктом: data-z-form-pick="project" */
		document.addEventListener('click', function (e) {
			var link = e.target.closest('[data-z-form-pick]');
			if (link) choice.set(link.getAttribute('data-z-form-pick'));
		});
		/* переход с другой страницы: ?attach=project — пункт выбран сразу. К форме ведёт якорь в адресе (#ctr-form),
		   без якоря прокручиваем сами */
		var attach = new URLSearchParams(location.search).get('attach');
		if (attach && choice.set(attach) && !location.hash) (root.closest('section') || root).scrollIntoView();
	});

	/* Боковая форма. Закрытие введённое не стирает: открыли снова — всё на месте. После отправки форма чистая. */
	(function () {
		var dlg = document.querySelector('[data-z-form-drawer]');
		if (!dlg || !dlg.showModal) return; /* старый браузер: ссылки ведут на страницу с формой */
		var form = dlg.querySelector('[data-z-form]');
		var done = dlg.querySelector('[data-z-form-done]');
		var titles = dlg.querySelector('[data-z-drawer-titles]');
		var label = dlg.getAttribute('aria-labelledby');
		initUpload(dlg);
		var fields = initFields(dlg);
		var choice = initSwitch(dlg);
		initPick(dlg);
		var interior = initInterior(dlg);

		/* посетитель уже что-то заполнил или выбрал — открытие без указания пункта его выбор не меняет */
		var touched = false;
		['input', 'change', 'drop'].forEach(function (type) {
			form.addEventListener(type, function () { touched = true; });
		});

		/* на экране «Заявка отправлена» свой заголовок — заголовок панели прячем */
		function sent(on) {
			titles.hidden = on;
			dlg.setAttribute('aria-labelledby', on ? done.querySelector('h2').id : label);
		}
		dlg.addEventListener('z-form-sent', function () { sent(true); });

		var panel = drawer(dlg, function () {
			if (done.hidden) return;
			fields.clear();
			sent(false);
			touched = false;
		});
		/* about — элемент [data-z-interior]: заявка на этот интерьер; из шапки и других мест — обычная запись */
		function open(attach, about) {
			interior.set(about || null);
			if (attach || !touched) choice.set(attach || 'fav');
			panel.open();
		}
		Array.prototype.forEach.call(dlg.querySelectorAll('[data-z-drawer-close]'), function (b) {
			b.addEventListener('click', panel.close);
		});
		document.addEventListener('click', function (e) {
			var opener = e.target.closest('[data-z-form-open]');
			/* Ctrl, Shift, Cmd + щелчок — обычный переход по ссылке в новой вкладке */
			if (!opener || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
			e.preventDefault();
			open(opener.getAttribute('data-z-form-open'),
				opener.hasAttribute('data-z-form-interior') ? opener.closest('[data-z-interior]') : null);
		});
		window.zForm = { open: open };
	})();
})();
