/* ZETTA — общий слой: фильтры каталога [data-z-filters].
   Разметка (пример — ideas/index.html):
   - корень data-z-filters, атрибуты: data-z-filters-target (сетка карточек), -more (обёртка «Показать ещё»),
     -empty (блок «ничего не нашлось»), -page (сколько карточек показывать за раз, по умолчанию 12);
   - фильтр .z-filter[data-z-filter="<ключ>"][data-z-type="single|multi|range"]; ключ = data-<ключ> у карточки
     (несколько значений карточки — через «|», для range — числа: подходит, если в диапазоне хотя бы одно);
   - после отбора на корне — событие z-filters-change, в detail — выбранное: { ключ: [значения] или [от, до] };
   - выбор в панели применяется только кнопкой [data-z-filter-apply]; закрытие без неё возвращает прежний выбор.
   Демо: скрипт показывает поведение, на сайте фильтрацию и подгрузку должен делать сервер. */
(function () {
	'use strict';

	var phone = window.matchMedia('(max-width: 767px)');

	function $$(root, sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); }
	function fmt(n) { return String(n).replace('.', ','); }

	function init(root) {
		var grid = document.querySelector(root.dataset.zFiltersTarget);
		if (!grid) return;
		var cards = Array.prototype.slice.call(grid.children);
		var pageSize = parseInt(root.dataset.zFiltersPage, 10) || 12;
		var more = document.querySelector(root.dataset.zFiltersMore);
		var empty = document.querySelector(root.dataset.zFiltersEmpty);
		var found = root.querySelector('[data-z-found]');
		var tags = root.querySelector('.z-filters__tags');
		var scrim = root.querySelector('.z-filters__scrim');
		var filters = $$(root, '.z-filter[data-z-filter]');
		var state = {};      // ключ → массив значений или [от, до]
		var matched = cards;
		var shown = pageSize;
		var openF = null;
		var sortF = root.querySelector('[data-z-sort]');
		var sortKey = '', sortDir = 1;
		var arrowNav = false; // выбор сортировки стрелками — список не закрываем

		/* «Найдено …» и пустой результат объявляются чтением экрана */
		var foundBox = found && found.closest('.z-filters__found');
		if (foundBox && !foundBox.hasAttribute('role')) foundBox.setAttribute('role', 'status');
		if (empty && !empty.hasAttribute('role')) empty.setAttribute('role', 'status');
		function firstBtn() { return root.querySelector('.z-filter__btn'); }
		function focusables(el) {
			return $$(el, 'button, input, select, textarea, a[href], [tabindex]:not([tabindex="-1"])').filter(function (x) {
				return !x.disabled && x.offsetParent !== null;
			});
		}

		function cardValues(card, key) { return (card.dataset[key] || '').split('|'); }
		function typeOf(f) { return f.dataset.zType || 'multi'; }

		/* ---------- числа у пунктов, пустые пункты выключены ---------- */
		filters.forEach(function (f) {
			if (typeOf(f) === 'range') return;
			var key = f.dataset.zFilter;
			$$(f, '.z-option input').forEach(function (inp) {
				if (!inp.value) return; // «Все»
				var n = cards.filter(function (c) { return cardValues(c, key).indexOf(inp.value) !== -1; }).length;
				var opt = inp.closest('.z-option');
				var num = opt.querySelector('.z-option__num');
				if (num) num.textContent = n;
				if (!n) { inp.disabled = true; opt.classList.add('is-empty'); }
			});
		});

		/* ---------- диапазон: поля «от — до» и две ручки ---------- */
		function rangeParts(f) {
			var r = f.querySelector('.z-range');
			return {
				box: r,
				lo: parseFloat(r.dataset.min), hi: parseFloat(r.dataset.max),
				num: $$(r, '.z-range__field input'),
				thumb: $$(r, '.z-range__track input')
			};
		}
		function rangeSet(p, a, b) {
			a = Math.max(p.lo, Math.min(a, p.hi));
			b = Math.max(p.lo, Math.min(b, p.hi));
			if (a > b) { var t = a; a = b; b = t; }
			p.num[0].value = a; p.num[1].value = b;
			p.thumb[0].value = a; p.thumb[1].value = b;
			p.box.style.setProperty('--from', ((a - p.lo) / (p.hi - p.lo) * 100) + '%');
			p.box.style.setProperty('--to', ((b - p.lo) / (p.hi - p.lo) * 100) + '%');
			p.box.style.setProperty('--f0', (a - p.lo) / (p.hi - p.lo)); // доли для заливки между центрами ручек
			p.box.style.setProperty('--f1', (b - p.lo) / (p.hi - p.lo));
		}
		filters.forEach(function (f) {
			if (typeOf(f) !== 'range') return;
			var p = rangeParts(f);
			p.thumb.forEach(function (t, i) {
				t.addEventListener('input', function () {
					var a = parseFloat(p.thumb[0].value), b = parseFloat(p.thumb[1].value);
					if (a > b) { if (i === 0) a = b; else b = a; } // ручки не перескакивают друг через друга
					rangeSet(p, a, b);
				});
			});
			p.num.forEach(function (n) {
				n.addEventListener('change', function () {
					rangeSet(p, parseFloat(p.num[0].value) || p.lo, parseFloat(p.num[1].value) || p.hi);
				});
			});
			rangeSet(p, p.lo, p.hi);
		});

		/* ---------- чтение и запись выбора панели ---------- */
		function read(f) {
			var t = typeOf(f);
			if (t === 'range') {
				var p = rangeParts(f);
				var a = parseFloat(p.num[0].value), b = parseFloat(p.num[1].value);
				return (a <= p.lo && b >= p.hi) ? [] : [a, b];
			}
			return $$(f, '.z-option input:checked').map(function (i) { return i.value; }).filter(Boolean);
		}
		function write(f) {
			if (f.hasAttribute('data-z-sort')) return; // у сортировки нет «Применить» — выбор не откатываем
			var v = state[f.dataset.zFilter] || [];
			if (typeOf(f) === 'range') {
				var p = rangeParts(f);
				rangeSet(p, v.length ? v[0] : p.lo, v.length ? v[1] : p.hi);
				return;
			}
			$$(f, '.z-option input').forEach(function (i) {
				i.checked = i.value ? v.indexOf(i.value) !== -1 : !v.length;
			});
		}

		/* ---------- отбор и показ карточек ---------- */
		function match(card) {
			return filters.every(function (f) {
				var key = f.dataset.zFilter, v = state[key];
				if (!v || !v.length) return true;
				if (typeOf(f) === 'range') {
					return (card.dataset[key] || '').split('|').some(function (s) {
						var x = parseFloat(s);
						return x >= v[0] && x <= v[1];
					});
				}
				var cv = cardValues(card, key);
				return v.some(function (s) { return cv.indexOf(s) !== -1; });
			});
		}
		function run() {
			matched = cards.filter(match);
			if (sortKey) {
				matched = matched.slice().sort(function (a, b) {
					return (parseFloat(a.dataset[sortKey]) - parseFloat(b.dataset[sortKey])) * sortDir;
				});
			}
			// порядок в сетке: отобранные в нужном порядке, остальные — после них (скрыты)
			matched.concat(cards.filter(function (c) { return matched.indexOf(c) === -1; }))
				.forEach(function (c) { grid.appendChild(c); });
			shown = pageSize;
			render();
			root.dispatchEvent(new CustomEvent('z-filters-change', { detail: state }));
		}
		function render() {
			cards.forEach(function (c) { c.hidden = true; });
			matched.forEach(function (c, i) { c.hidden = i >= shown; });
			// порядок карточек сохраняем: отобранные идут подряд
			if (found) found.textContent = matched.length;
			if (more) more.hidden = matched.length <= shown;
			if (empty) empty.hidden = matched.length > 0;
			renderTags();
		}

		/* ---------- метки применённых значений и «Сбросить все» ---------- */
		function optionFor(f, value) {
			return $$(f, '.z-option input').filter(function (i) { return i.value === value; })[0];
		}
		function renderTags() {
			if (!tags) return;
			tags.innerHTML = '';
			var any = false;
			filters.forEach(function (f) {
				var key = f.dataset.zFilter, v = state[key] || [];
				var num = f.querySelector('.z-filter__num');
				var count = typeOf(f) === 'range' ? (v.length ? 1 : 0) : v.length;
				f.classList.toggle('is-applied', count > 0);
				if (num) num.textContent = count;
				if (!count) return;
				any = true;
				if (typeOf(f) === 'range') {
					tags.appendChild(tag(key, '', (f.dataset.zLabel || '') + ' ' + fmt(v[0]) + '–' + fmt(v[1]) + ' ' + (f.dataset.zUnit || '')));
					return;
				}
				v.forEach(function (val) {
					var inp = optionFor(f, val);
					var opt = inp && inp.closest('.z-option');
					var label = opt ? opt.querySelector('.z-option__label').textContent : val;
					var pal = opt && opt.querySelector('.z-palette');
					tags.appendChild(tag(key, val, label, pal));
				});
			});
			if (any) {
				var reset = document.createElement('button');
				reset.type = 'button';
				reset.className = 'z-filters__reset';
				reset.textContent = 'Сбросить все';
				reset.setAttribute('data-z-filters-reset', '');
				tags.appendChild(reset);
			}
			tags.hidden = !any;
		}
		function tag(key, val, label, pal) {
			var b = document.createElement('button');
			b.type = 'button';
			b.className = 'z-tag';
			b.dataset.key = key;
			b.dataset.value = val;
			b.setAttribute('aria-label', 'Убрать фильтр: ' + label.trim());
			if (pal) b.appendChild(pal.cloneNode(true));
			var s = document.createElement('span');
			s.textContent = label.trim();
			b.appendChild(s);
			return b;
		}
		function resetAll() {
			state = {};
			filters.forEach(write);
			run();
		}

		/* ---------- открытие и закрытие панели ---------- */
		function open(f) {
			if (openF && openF !== f) close(openF);
			write(f);
			openF = f;
			f.classList.add('is-open');
			root.classList.add('is-open');
			f.querySelector('.z-filter__btn').setAttribute('aria-expanded', 'true');
			var panel = f.querySelector('.z-filter__panel');
			if (phone.matches) {
				document.documentElement.style.overflow = 'hidden';
				panel.setAttribute('aria-modal', 'true'); // на телефоне — лист поверх затемнения
			}
			panel.focus({ preventScroll: true });
		}
		function close(f, keepFocus) {
			if (!f) return;
			write(f); // без «Применить» — прежний выбор
			f.classList.remove('is-open');
			root.classList.remove('is-open');
			var btn = f.querySelector('.z-filter__btn');
			btn.setAttribute('aria-expanded', 'false');
			f.querySelector('.z-filter__panel').removeAttribute('aria-modal');
			document.documentElement.style.overflow = '';
			if (openF === f) openF = null;
			if (keepFocus) btn.focus({ preventScroll: true });
		}

		root.addEventListener('click', function (e) {
			var btn = e.target.closest('.z-filter__btn');
			if (btn) {
				var f = btn.closest('.z-filter');
				if (f.classList.contains('is-open')) close(f); else open(f);
				return;
			}
			var apply = e.target.closest('[data-z-filter-apply]');
			if (apply) {
				var fa = apply.closest('.z-filter');
				state[fa.dataset.zFilter] = read(fa);
				close(fa, true);
				run();
				return;
			}
			if (e.target.closest('.z-filter__close') || e.target === scrim) { close(openF, true); return; }
			var t = e.target.closest('.z-tag');
			if (t) {
				var key = t.dataset.key;
				var ft = filters.filter(function (x) { return x.dataset.zFilter === key; })[0];
				var pos = $$(tags, '.z-tag').indexOf(t);
				state[key] = t.dataset.value ? (state[key] || []).filter(function (v) { return v !== t.dataset.value; }) : [];
				write(ft);
				run();
				/* метка пропала — фокус на соседнюю, а если меток нет — на первый фильтр */
				var rest = $$(tags, '.z-tag');
				var next = rest[Math.min(pos, rest.length - 1)] || firstBtn();
				if (next) next.focus();
				return;
			}
			if (e.target.closest('[data-z-filters-reset]')) { resetAll(); if (firstBtn()) firstBtn().focus(); }
		});
		// «Сбросить фильтры» в пустом результате — вне корня
		// сортировка применяется сразу при выборе
		if (sortF) {
			/* мышью и касанием выбор закрывает список; стрелками — только переставляет карточки, закрывают Enter или Esc */
			sortF.addEventListener('keydown', function (e) {
				if (/^Arrow/.test(e.key)) arrowNav = true;
				if (e.key === 'Enter' && openF === sortF && e.target.matches('input')) { e.preventDefault(); close(sortF, true); }
			});
			sortF.addEventListener('change', function (e) {
				var v = e.target.value.split(':');
				sortKey = v[0];
				sortDir = parseInt(v[1], 10) || 1;
				sortF.querySelector('[data-z-sort-label]').textContent = e.target.closest('.z-option').querySelector('.z-option__label').textContent;
				if (!arrowNav) close(sortF, true);
				arrowNav = false;
				run();
			});
		}
		if (empty) empty.addEventListener('click', function (e) {
			if (!e.target.closest('[data-z-filters-reset]')) return;
			resetAll();
			if (firstBtn()) firstBtn().focus(); // кнопка сброса скрылась вместе с пустым блоком
		});
		document.addEventListener('click', function (e) {
			if (openF && !openF.contains(e.target) && !(scrim && e.target === scrim)) close(openF);
		});
		document.addEventListener('keydown', function (e) {
			if (e.key === 'Escape' && openF) close(openF, true);
			/* на телефоне панель — модальный лист: Tab ходит по кругу внутри неё */
			if (e.key === 'Tab' && openF && phone.matches) {
				var list = focusables(openF.querySelector('.z-filter__panel'));
				if (!list.length) return;
				var first = list[0], last = list[list.length - 1], a = document.activeElement;
				if (e.shiftKey && (a === first || !openF.contains(a) || a === openF.querySelector('.z-filter__panel'))) { e.preventDefault(); last.focus(); }
				else if (!e.shiftKey && a === last) { e.preventDefault(); first.focus(); }
			}
		});
		/* на широком экране панель — всплывающая: фокус ушёл за пределы фильтра — панель закрывается без применения */
		root.addEventListener('focusout', function (e) {
			if (!openF || phone.matches) return;
			var to = e.relatedTarget;
			if (to && !openF.contains(to)) close(openF);
		});
		if (more) more.addEventListener('click', function (e) {
			if (!e.target.closest('button')) return;
			var from = shown;
			shown += pageSize;
			render();
			/* фокус — на первую подгруженную карточку: кнопка могла скрыться */
			var card = matched[from];
			var link = card && (card.matches('a[href]') ? card : card.querySelector('a[href]') || card.querySelector('button'));
			if (link) link.focus();
		});

		run();
	}

	document.querySelectorAll('[data-z-filters]').forEach(init);
})();
