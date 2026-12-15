/* ZETTA — шапка сайта [data-z-header]: выпадающие списки, «Ещё», меню кабинета, мобильное меню, счётчики, недавно просмотренные.
   Разметка — shared/header.html, стили — раздел «Шапка сайта» в components.css. Подключать после z-fav.js и z-form.js.
   Для сайта:
   - window.zHeader.setCount('favorite' | 'cart', число) — счётчик у иконки; ноль прячет его;
   - window.zRecent.add({ title, href, img }) — вызвать на странице интерьера: запись попадёт в «Вы недавно смотрели»;
   - событие z-header-login на шапке — нажали «Войти»: открыть окно входа. */
(function () {
	'use strict';

	var header = document.querySelector('[data-z-header]');
	if (!header) return;

	var root = document.documentElement;
	/* тот же порог, что в стилях: при масштабе Windows ширина бывает дробной, между 1079 и 1080 */
	var narrow = window.matchMedia('(max-width: 1079px)');
	var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
	var mouse = window.matchMedia('(hover: hover) and (pointer: fine)');
	var EASE = 'cubic-bezier(.32, .72, 0, 1)'; /* --z-ease-drawer */
	var PANEL = 300;                           /* --z-dur-panel */

	function $$(el, sel) { return Array.prototype.slice.call(el.querySelectorAll(sel)); }

	/* чем пользуются сейчас: mouse | touch | pen | '' (клавиатура) */
	var pointer = '';
	document.addEventListener('pointerdown', function (e) { pointer = e.pointerType; }, true);
	document.addEventListener('keydown', function () { pointer = ''; }, true);
	/* detail = 0 — нажатие с клавиатуры или из программы чтения с экрана */
	function byKeyboard(e) { return e.detail === 0 || !pointer; }

	/* ---------- Выпадающие списки и меню кабинета: открыт всегда один ---------- */
	var OPEN_DELAY = 120, CLOSE_DELAY = 250;
	var items = $$(header, '[data-z-header-item]').map(function (el) {
		return {
			el: el,
			link: el.querySelector('.z-header__link'),
			btn: el.querySelector('[aria-expanded]'),
			panel: el.querySelector('.z-header__panel') /* у кабинета и «Ещё» нет: там небольшое меню */
		};
	});
	var current = null, openTimer, closeTimer, swaps = [];

	function stopSwap() {
		swaps.forEach(function (a) { a.cancel(); });
		swaps = [];
		items.forEach(function (it) { it.el.classList.remove('is-leaving'); });
	}
	/* переход между списками: высота перетекает от прежней к новой, содержимое нового проявляется */
	function swap(prev, next) {
		var from = prev.panel.offsetHeight, to = next.panel.offsetHeight;
		function clip(el, a, b) {
			var an = el.animate([{ clipPath: 'inset(0 0 ' + a + 'px 0)' }, { clipPath: 'inset(0 0 ' + b + 'px 0)' }],
				{ duration: PANEL, easing: EASE });
			swaps.push(an);
			return an;
		}
		prev.el.classList.add('is-leaving');
		clip(prev.panel, 0, Math.max(0, from - to)).onfinish = function () { prev.el.classList.remove('is-leaving'); };
		clip(next.panel, Math.max(0, to - from), 0);
		swaps.push(next.panel.firstElementChild.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-out' }));
	}
	function mark(it, on) {
		it.el.classList.toggle('is-open', on);
		it.btn.setAttribute('aria-expanded', String(on));
	}
	function show(it, instant) {
		clearTimeout(openTimer);
		clearTimeout(closeTimer);
		if (current === it) return;
		var prev = current;
		var flow = prev && prev.panel && it.panel && !instant && !reduce.matches && !!Element.prototype.animate;
		stopSwap();
		header.classList.toggle('is-instant', !!instant);
		header.classList.toggle('is-swap', !!(prev && prev.panel && it.panel));
		if (prev) mark(prev, false);
		current = it;
		mark(it, true);
		header.classList.toggle('is-panel', !!it.panel);
		if (it.panel) {
			it.panel.scrollTop = 0;
			prepareCatalog(it.panel);
		}
		if (flow) swap(prev, it);
	}
	function hide(instant) {
		clearTimeout(openTimer);
		clearTimeout(closeTimer);
		if (!current) return;
		stopSwap();
		header.classList.toggle('is-instant', !!instant);
		header.classList.remove('is-swap', 'is-panel');
		mark(current, false);
		current = null;
	}

	items.forEach(function (it) {
		it.el.addEventListener('pointerenter', function (e) {
			if (e.pointerType !== 'mouse') return;
			clearTimeout(closeTimer);
			clearTimeout(openTimer);
			openTimer = setTimeout(function () { show(it); }, OPEN_DELAY);
		});
		it.el.addEventListener('pointerleave', function (e) {
			if (e.pointerType !== 'mouse') return;
			clearTimeout(openTimer);
			clearTimeout(closeTimer);
			if (current !== it) return;
			closeTimer = setTimeout(function () {
				/* внутри работают с клавиатуры — курсор, уехавший в сторону, список не закрывает */
				var a = document.activeElement;
				if (a && it.el.contains(a) && a.matches(':focus-visible')) return;
				hide();
			}, CLOSE_DELAY);
		});
		it.btn.addEventListener('click', function (e) {
			var key = byKeyboard(e);
			if (!key && pointer === 'mouse') show(it); /* мышью список уже открыт наведением — нажатие его не закрывает */
			else if (current === it) hide(key);
			else show(it, key);
		});
		/* касание на широком экране: первое нажатие открывает список, на раздел ведёт первая ссылка внутри */
		if (it.link) it.link.addEventListener('click', function (e) {
			if (byKeyboard(e) || pointer === 'mouse') return;
			e.preventDefault();
			if (current === it) hide(); else show(it);
		});
		it.el.addEventListener('focusout', function (e) {
			if (current === it && e.relatedTarget && !it.el.contains(e.relatedTarget)) hide(true);
		});
		(it.panel || it.el).addEventListener('click', function (e) {
			if (e.target.closest('a') && !e.defaultPrevented) hide();
		});
	});
	document.addEventListener('pointerdown', function (e) {
		if (current && !current.el.contains(e.target)) hide();
	});

	/* ---------- «Ещё»: пункты, которым не хватило места, уходят туда с конца меню ----------
	   Пункты с выпадающим списком остаются в строке всегда. Ширину даёт само меню (оно тянется между логотипом
	   и иконками), поэтому порогов по окну нет: новый пункт или длинная подпись раскладку не сломают. */
	(function () {
		var nav = header.querySelector('.z-header__nav');
		var rest = nav && nav.querySelector('[data-z-header-rest]');
		if (!rest) return;
		var list = rest.parentElement;
		var menu = rest.querySelector('.z-header__menu ul');
		var btn = rest.querySelector('button');
		var movable = Array.prototype.filter.call(list.children, function (li) {
			return !li.hasAttribute('data-z-header-item');
		}).map(function (li) {
			var copy = document.createElement('li');
			var a = li.querySelector('.z-header__link').cloneNode(true);
			a.className = 'z-header__menu-link';
			copy.appendChild(a);
			menu.appendChild(copy);
			return { li: li, copy: copy, now: a.hasAttribute('aria-current') };
		});
		function put(m, away) {
			m.li.hidden = away;
			m.copy.hidden = !away;
		}
		function fit() {
			if (narrow.matches) return;
			movable.forEach(function (m) { put(m, false); });
			rest.hidden = true;
			btn.classList.remove('is-current');
			for (var i = movable.length - 1; i >= 0 && list.offsetWidth > nav.clientWidth; i--) {
				put(movable[i], true);
				rest.hidden = false;
				if (movable[i].now) btn.classList.add('is-current');
			}
			if (rest.hidden && current && current.el === rest) hide(true);
			nav.classList.add('is-fit');
		}
		fit();
		if (window.ResizeObserver) new ResizeObserver(fit).observe(nav);
		else window.addEventListener('resize', fit);
		/* после загрузки шрифта подписи меняют ширину */
		if (document.fonts) document.fonts.ready.then(fit);
	})();

	/* ---------- Каталог: разделы слева, подразделы выбранного справа ---------- */
	function activate(cat) {
		if (!cat || cat.classList.contains('is-active')) return;
		$$(cat.closest('[data-z-cats]'), '[data-z-cat]').forEach(function (c) { c.classList.toggle('is-active', c === cat); });
	}
	/* при открытии — текущий или первый раздел; высота — по самому длинному, чтобы панель не прыгала */
	function prepareCatalog(panel) {
		var box = panel.querySelector('[data-z-catalog]');
		if (!box) return;
		var now = box.querySelector('[data-z-cats] [aria-current]');
		activate(now ? now.closest('[data-z-cat]') : box.querySelector('[data-z-cat]'));
		var max = $$(box, '.z-header__subs').reduce(function (h, s) { return Math.max(h, s.offsetHeight); }, 0);
		box.style.setProperty('--z-header-subs', max + 'px');
	}
	$$(header, '[data-z-cats]').forEach(function (list) {
		/* раздел меняется сразу под курсором. Исключение — курсор идёт вправо, к подразделам: соседние разделы,
		   которые он задевает по пути, не перехватывают выбор, пока он не остановится */
		var timer, x = null, y = null;
		list.addEventListener('pointermove', function (e) {
			if (e.pointerType !== 'mouse') return;
			var toSubs = x !== null && e.clientX - x > Math.abs(e.clientY - y);
			x = e.clientX;
			y = e.clientY;
			clearTimeout(timer);
			var cat = e.target.closest('[data-z-cat]');
			if (toSubs) timer = setTimeout(function () { activate(cat); }, 80);
			else activate(cat);
		});
		list.addEventListener('pointerleave', function () { clearTimeout(timer); x = y = null; });
		list.addEventListener('focusin', function (e) {
			/* касание тоже даёт фокус, но выбор раздела касанием — в обработчике нажатия */
			if (!pointer) activate(e.target.closest('[data-z-cat]'));
		});
		list.addEventListener('click', function (e) {
			var link = e.target.closest('.z-header__cat-link');
			if (!link || byKeyboard(e) || pointer === 'mouse') return;
			var cat = link.closest('[data-z-cat]');
			if (cat.classList.contains('is-active')) return;
			e.preventDefault();
			activate(cat);
		});
		/* стрелки вверх и вниз — по разделам, минуя подразделы */
		list.addEventListener('keydown', function (e) {
			if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
			if (!e.target.matches('.z-header__cat-link')) return;
			var links = $$(list, '.z-header__cat-link');
			var next = links[links.indexOf(e.target) + (e.key === 'ArrowDown' ? 1 : -1)];
			e.preventDefault();
			if (next) next.focus();
		});
	});

	/* ---------- Мобильное меню ---------- */
	var burger = header.querySelector('[data-z-header-burger]');
	var drawer = header.querySelector('[data-z-header-drawer]');
	var silenced = [];

	/* всё, кроме шапки, недоступно, пока открыто меню: фокус остаётся внутри */
	function silence() {
		for (var el = header; el && el !== document.body; el = el.parentElement) {
			Array.prototype.forEach.call(el.parentElement.children, function (s) {
				if (s === el || s.inert || /^(SCRIPT|STYLE|LINK)$/.test(s.tagName)) return;
				s.inert = true;
				silenced.push(s);
			});
		}
	}
	function openMenu() {
		hide(true);
		/* место полосы прокрутки займёт отступ справа: страница не сдвинется */
		root.style.setProperty('--z-sbw', (window.innerWidth - root.clientWidth) + 'px');
		root.classList.add('z-header-lock');
		header.classList.add('is-menu');
		burger.setAttribute('aria-expanded', 'true');
		burger.setAttribute('aria-label', 'Закрыть меню');
		silence();
	}
	function closeMenu() {
		if (!header.classList.contains('is-menu')) return;
		header.classList.remove('is-menu');
		root.classList.remove('z-header-lock');
		burger.setAttribute('aria-expanded', 'false');
		burger.setAttribute('aria-label', 'Открыть меню');
		silenced.forEach(function (s) { s.inert = false; });
		silenced = [];
		/* фокус внутри спрятанного меню потерялся бы */
		if (drawer.contains(document.activeElement)) burger.focus({ preventScroll: true });
	}
	burger.addEventListener('click', function () {
		if (header.classList.contains('is-menu')) closeMenu(); else openMenu();
	});
	header.addEventListener('click', function (e) {
		var fold = e.target.closest('[data-z-header-fold]');
		if (fold) return fold.setAttribute('aria-expanded', String(fold.getAttribute('aria-expanded') !== 'true'));
		if (e.target.closest('[data-z-login]')) {
			closeMenu();
			header.dispatchEvent(new CustomEvent('z-header-login', { bubbles: true }));
			return;
		}
		if (e.target.closest('a')) closeMenu();
	});
	/* аккордеоны, внутри которых открытая страница, раскрыты сразу */
	$$(drawer, '[aria-current]').forEach(function (a) {
		for (var f = a.closest('.z-header__fold'); f; f = f.parentElement.closest('.z-header__fold')) {
			f.previousElementSibling.setAttribute('aria-expanded', 'true');
			f.previousElementSibling.classList.add('is-current');
		}
	});

	document.addEventListener('keydown', function (e) {
		if (e.key !== 'Escape') return;
		if (header.classList.contains('is-menu')) {
			closeMenu();
			burger.focus({ preventScroll: true });
		} else if (current) {
			var it = current;
			var inside = it.el.contains(document.activeElement);
			hide(true);
			if (inside) it.btn.focus({ preventScroll: true });
		}
	});
	narrow.addEventListener('change', function () { hide(true); closeMenu(); });
	/* возврат кнопкой «Назад» из памяти браузера: страница не должна открыться с меню */
	window.addEventListener('pageshow', function (e) { if (e.persisted) { hide(true); closeMenu(); } });

	/* ---------- Логотип: тёмная заливка входит и уходит слева направо ----------
	   Начатое движение доходит до конца, иначе при быстром проходе курсора заливка перескочила бы. */
	(function () {
		var logo = header.querySelector('[data-z-header-logo]');
		var wave = logo && logo.querySelector('[data-z-logo-wave]');
		if (!wave || !wave.animate) return;
		var want = false, dark = false, busy = false;
		function step() {
			if (busy || want === dark) return;
			dark = want;
			if (reduce.matches) return logo.classList.toggle('is-dark', dark);
			busy = true;
			logo.classList.remove('is-dark');
			wave.style.transformOrigin = dark ? 'left' : 'right';
			wave.animate([{ transform: 'scaleX(' + (dark ? 0 : 1) + ')' }, { transform: 'scaleX(' + (dark ? 1 : 0) + ')' }],
				{ duration: PANEL, easing: EASE }).onfinish = function () {
				busy = false;
				logo.classList.toggle('is-dark', dark);
				step();
			};
		}
		logo.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && mouse.matches) { want = true; step(); } });
		logo.addEventListener('pointerleave', function () { want = false; step(); });
	})();

	/* ---------- Запись и загрузка проекта ----------
	   Форма записи есть на открытой странице — ведём к ней, иначе ссылка остаётся на форму страницы Центра.
	   «Загрузить дизайн-проект» всегда ведёт в Центр; если он и открыт — к форме без перезагрузки. */
	(function () {
		var form = document.querySelector('[data-z-form]');
		var section = form && form.closest('[id]:not(form)');
		if (!section) return;
		$$(header, '[data-z-header-book]').forEach(function (a) { a.setAttribute('href', '#' + section.id); });
		$$(header, '[data-z-header-project]').forEach(function (a) {
			if (a.pathname !== location.pathname) return;
			a.setAttribute('href', '#' + section.id);
			a.setAttribute('data-z-form-pick', 'project'); /* выбор делает z-form.js */
		});
	})();

	/* ---------- Счётчики ---------- */
	var WORDS = { favorite: ['объект', 'объекта', 'объектов'], cart: ['товар', 'товара', 'товаров'] };
	function plural(n, w) {
		var d = n % 10, h = n % 100;
		return d === 1 && h !== 11 ? w[0] : d > 1 && d < 5 && (h < 12 || h > 14) ? w[1] : w[2];
	}
	function setCount(name, n) {
		n = Math.max(0, parseInt(n, 10) || 0);
		$$(header, '[data-z-header-counter="' + name + '"]').forEach(function (link) {
			if (!link.dataset.label) link.dataset.label = link.getAttribute('aria-label');
			link.setAttribute('aria-label', link.dataset.label + (n ? ', ' + n + ' ' + plural(n, WORDS[name]) : ''));
			link.querySelector('[data-counter]').hidden = !n;
			link.querySelector('[data-counter-text]').textContent = n > 99 ? '99+' : n;
		});
	}
	$$(header, '[data-z-header-counter]').forEach(function (link) {
		setCount(link.dataset.zHeaderCounter, link.querySelector('[data-counter-text]').textContent);
	});
	/* избранное макета (window.zFav): счётчик меняется сразу после нажатия на сердце */
	function syncFav() { if (window.zFav) setCount('favorite', window.zFav.list().length); }
	document.addEventListener('z-fav-change', syncFav);
	syncFav();

	/* ---------- Недавно просмотренные интерьеры: список в браузере посетителя ---------- */
	var KEY = 'zetta-recent', KEEP = 4;
	function readRecent() {
		try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; }
	}
	function writeRecent(list) {
		try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, KEEP))); } catch (e) { /* приватный режим: ряда не будет */ }
		renderRecent();
	}
	function renderRecent() {
		var list = readRecent();
		$$(header, '[data-z-recent]').forEach(function (box) {
			var ul = box.querySelector('[data-z-recent-list]');
			var inDrawer = drawer.contains(box);
			ul.textContent = '';
			list.slice(0, +box.dataset.zRecent).forEach(function (r) {
				var li = document.createElement('li');
				var a = document.createElement('a');
				var img = document.createElement('img');
				a.className = inDrawer ? 'z-header__subrow' : 'z-header__recent-link';
				a.href = r.href;
				img.className = 'z-header__thumb';
				img.src = r.img;
				img.alt = '';
				img.width = 64;
				img.height = 48;
				a.appendChild(img);
				a.appendChild(document.createTextNode(r.title));
				li.appendChild(a);
				ul.appendChild(li);
			});
			box.hidden = !list.length;
		});
	}
	/* запись: { title, href, img } — название, адреса страницы и фото (полные: страницы в разных папках) */
	window.zRecent = {
		list: readRecent,
		add: function (item) {
			writeRecent([item].concat(readRecent().filter(function (r) { return r.title !== item.title || r.href !== item.href; })));
		},
		clear: function () { writeRecent([]); }
	};
	window.addEventListener('storage', function (e) { if (e.key === KEY) renderRecent(); });
	renderRecent();

	window.zHeader = { setCount: setCount };
})();
