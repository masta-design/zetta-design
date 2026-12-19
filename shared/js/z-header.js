/* ZETTA — шапка сайта [data-z-header]: выпадающие списки, «Ещё», меню кабинета, мобильное меню, счётчики.
   Разметка — shared/header.html, стили — раздел «Шапка сайта» в components.css. Подключать после z-fav.js и z-form.js.
   «Записаться в Центр» и «Есть свой дизайн-проект?» открывают боковую форму (data-z-form-open, js/z-form.js).
   Для сайта:
   - window.zHeader.setCount('favorite' | 'cart', число) — счётчик у иконки; ноль прячет его, иконка становится контурной;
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
	/* значения токенов из tokens.css */
	var EASE = 'cubic-bezier(.32, .72, 0, 1)';     /* --z-ease-drawer */
	var PANEL = 300;                               /* --z-dur-panel */
	var UI = 200;                                  /* --z-dur-ui */
	var FAST = 140;                                /* --z-dur-press */

	function $$(el, sel) { return Array.prototype.slice.call(el.querySelectorAll(sel)); }

	/* чем пользуются сейчас: mouse | touch | pen | '' (клавиатура) */
	var pointer = '';
	document.addEventListener('pointerdown', function (e) { pointer = e.pointerType; }, true);
	document.addEventListener('keydown', function () { pointer = ''; }, true);
	/* detail = 0 — нажатие с клавиатуры или из программы чтения с экрана */
	function byKeyboard(e) { return e.detail === 0 || !pointer; }

	/* ---------- Компактная строка: верхняя строка (40 px) уехала — основная становится ниже ----------
	   Высота самой шапки в странице прежняя, поэтому содержимое не сдвигается. */
	function compact() { header.classList.toggle('is-compact', window.scrollY > 40); }
	window.addEventListener('scroll', compact, { passive: true });
	compact();

	/* ---------- Выпадающие списки и меню кабинета: открыт всегда один ---------- */
	var OPEN_DELAY = 60;   /* курсор проходит мимо — список не вспыхивает */
	var DOWN_DELAY = 120;  /* список открыт, курсор идёт вниз к его ссылкам через соседний пункт — не переключать сразу */
	var CLOSE_DELAY = 200;
	var SHIFT = 8;         /* сдвиг содержимого при смене списков, px */
	var items = $$(header, '[data-z-header-item]').map(function (el) {
		return {
			el: el,
			link: el.querySelector('.z-header__link'),
			btn: el.querySelector('[aria-expanded]'),
			panel: el.querySelector('.z-header__panel') /* у кабинета и «Ещё» нет: там небольшое меню */
		};
	});
	var sheet = header.querySelector('.z-header__sheet');
	var scrim = header.querySelector('.z-header__scrim');
	var bar = header.querySelector('.z-header__bar');
	var current = null, openTimer, closeTimer, cutTimer, swaps = [];

	/* Пока список проявляется или гаснет, затемнения под ним нет: страница ровно сменяется списком, без мигания.
	   Граница — на 6 px выше низа списка: на столько он сдвинут, пока закрыт. Без списка — вырез снят: открытый список и так всё закрывает, а при прокрутке он двигается вместе с шапкой. */
	function cut(panel) {
		clearTimeout(cutTimer);
		var h = panel ? panel.offsetHeight - 6 : 0;
		scrim.style.clipPath = panel ? 'inset(' + (bar.getBoundingClientRect().bottom + h) + 'px 0 0 0)' : '';
		bar.style.setProperty('--z-header-veil', h + 'px'); /* там же — размытие страницы */
	}

	function stopSwap() {
		swaps.forEach(function (a) { a.cancel(); });
		swaps = [];
		header.classList.remove('is-flow');
		items.forEach(function (it) { it.el.classList.remove('is-leaving'); });
	}
	/* Смена списков: фон один и меняет высоту, прежнее содержимое гаснет и уходит в сторону, новое приходит навстречу —
	   справа, если пункт правее, иначе слева. Прервали на полпути — всё продолжается с того места, где было. */
	function swap(prev, next) {
		var side = items.indexOf(next) > items.indexOf(prev) ? 1 : -1;
		var oldIn = prev.panel.firstElementChild, newIn = next.panel.firstElementChild;
		function now(el) { var c = getComputedStyle(el); return { opacity: c.opacity, translate: c.translate }; }
		var from = header.classList.contains('is-flow') ? sheet.getBoundingClientRect().height : prev.panel.offsetHeight;
		var to = next.panel.offsetHeight;
		var oldFrom = now(oldIn);
		var newFrom = next.el.classList.contains('is-leaving') ? now(newIn) : { opacity: 0, translate: side * SHIFT + 'px' };
		stopSwap();
		prev.el.classList.add('is-leaving');
		header.classList.add('is-flow');
		function run(el, a, b, ms) {
			var an = el.animate([a, b], { duration: ms, easing: 'ease', fill: 'forwards' });
			swaps.push(an);
			return an;
		}
		/* содержимое обрезано по нижнему краю фона */
		function clip(panel) {
			var h = panel.offsetHeight;
			run(panel, { clipPath: 'inset(0 0 ' + (h - from) + 'px 0)' }, { clipPath: 'inset(0 0 ' + (h - to) + 'px 0)' }, UI);
		}
		clip(prev.panel);
		clip(next.panel);
		run(oldIn, oldFrom, { opacity: 0, translate: -side * SHIFT + 'px' }, FAST);
		run(newIn, newFrom, { opacity: 1, translate: '0px' }, UI);
		run(sheet, { height: from + 'px' }, { height: to + 'px' }, UI).onfinish = stopSwap;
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
		if (!flow) stopSwap();
		header.classList.toggle('is-instant', !!instant);
		header.classList.toggle('is-swap', !!(prev && prev.panel && it.panel));
		if (it.panel && !(prev && prev.panel)) {
			cut(it.panel);
			cutTimer = setTimeout(cut, UI);
		} else cut(it.panel ? null : prev && prev.panel);
		if (prev) mark(prev, false);
		current = it;
		mark(it, true);
		header.classList.toggle('is-panel', !!it.panel);
		if (it.panel) it.panel.scrollTop = 0;
		if (flow) swap(prev, it);
	}
	function hide(instant) {
		clearTimeout(openTimer);
		clearTimeout(closeTimer);
		if (!current) return;
		stopSwap();
		header.classList.toggle('is-instant', !!instant);
		cut(current.panel);
		header.classList.remove('is-swap', 'is-panel');
		mark(current, false);
		current = null;
	}

	/* фото списков загружаем заранее, когда страница уже загрузилась: иначе при первом открытии вместо них мелькают
	   пустые плашки. На узком экране списков нет — там фото по-прежнему загружаются при открытии меню */
	function preload() {
		if (narrow.matches) return;
		items.forEach(function (it) {
			if (it.panel) $$(it.panel, 'img[loading="lazy"]').forEach(function (img) { img.loading = 'eager'; });
		});
	}
	if (document.readyState === 'complete') preload(); else window.addEventListener('load', preload);
	narrow.addEventListener('change', preload);

	/* где курсор был перед входом в пункт: по этому видно, идёт он вдоль меню или вниз, к ссылкам */
	var last = null;
	header.addEventListener('pointermove', function (e) { last = { x: e.clientX, y: e.clientY }; }, { passive: true });

	items.forEach(function (it) {
		it.el.addEventListener('pointerenter', function (e) {
			if (e.pointerType !== 'mouse') return;
			clearTimeout(closeTimer);
			clearTimeout(openTimer);
			var down = last && e.clientY - last.y > Math.abs(e.clientX - last.x) * .2;
			openTimer = setTimeout(function () { show(it); }, !current ? OPEN_DELAY : down ? DOWN_DELAY : 0);
		});
		it.el.addEventListener('pointerleave', function (e) {
			if (e.pointerType !== 'mouse') return;
			clearTimeout(openTimer);
			clearTimeout(closeTimer);
			if (!current) return;   /* открыт может быть и соседний список, если этот пункт курсор только задел */
			closeTimer = setTimeout(function () {
				/* внутри работают с клавиатуры — курсор, уехавший в сторону, список не закрывает */
				var a = document.activeElement;
				if (a && current && current.el.contains(a) && a.matches(':focus-visible')) return;
				hide();
			}, CLOSE_DELAY);
		});
		it.btn.addEventListener('click', function (e) {
			var key = byKeyboard(e);
			closeMenu(key); /* кабинет в мобильной шапке: список открывается вместо меню, а не поверх него */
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
			var link = e.target.closest('a');
			if (!link || e.defaultPrevented) return;
			/* ссылка откроет боковую форму: после её закрытия фокус вернётся на пункт меню, а не в спрятанный список */
			if (link.matches('[data-z-form-open]')) it.btn.focus({ preventScroll: true });
			hide();
		});
	});
	document.addEventListener('pointerdown', function (e) {
		if (!current || current.el.contains(e.target)) return;
		if (e.target.closest('[data-z-header-item]')) return;   /* касание соседнего пункта — смена списков, а не закрытие */
		hide();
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
		var movable = Array.prototype.filter.call(list.children, function (li) {
			return !li.hasAttribute('data-z-header-item');
		}).map(function (li) {
			var copy = document.createElement('li');
			var a = li.querySelector('.z-header__link').cloneNode(true);
			a.className = 'z-header__menu-link';
			copy.appendChild(a);
			menu.appendChild(copy);
			return { li: li, copy: copy };
		});
		function put(m, away) {
			m.li.hidden = away;
			m.copy.hidden = !away;
		}
		function fit() {
			if (narrow.matches) return;
			movable.forEach(function (m) { put(m, false); });
			rest.hidden = true;
			for (var i = movable.length - 1; i >= 0 && list.offsetWidth > nav.clientWidth; i--) {
				put(movable[i], true);
				rest.hidden = false;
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
	function openMenu(instant) {
		hide(true);
		showCatalog(false, true); /* меню всегда открывается с главного экрана */
		drawer.classList.add('is-ready'); /* с первого открытия меню на экране: тогда же загружаются его фото */
		void drawer.offsetWidth;  /* экран встал на место без движения, дальше анимируется только само меню */
		header.classList.toggle('is-instant', !!instant);
		/* место полосы прокрутки займёт отступ справа: страница не сдвинется */
		root.style.setProperty('--z-sbw', (window.innerWidth - root.clientWidth) + 'px');
		root.classList.add('z-header-lock');
		header.classList.add('is-menu');
		burger.setAttribute('aria-expanded', 'true');
		burger.setAttribute('aria-label', 'Закрыть меню');
		silence();
	}
	function closeMenu(instant) {
		if (!header.classList.contains('is-menu')) return;
		header.classList.toggle('is-instant', !!instant);
		header.classList.remove('is-menu');
		root.classList.remove('z-header-lock');
		burger.setAttribute('aria-expanded', 'false');
		burger.setAttribute('aria-label', 'Открыть меню');
		silenced.forEach(function (s) { s.inert = false; });
		silenced = [];
		/* фокус внутри спрятанного меню потерялся бы */
		if (drawer.contains(document.activeElement)) burger.focus({ preventScroll: true });
	}
	burger.addEventListener('click', function (e) {
		if (header.classList.contains('is-menu')) closeMenu(byKeyboard(e)); else openMenu(byKeyboard(e));
	});
	header.addEventListener('click', function (e) {
		if (e.target.closest('[data-z-login]')) {
			closeMenu(byKeyboard(e));
			header.dispatchEvent(new CustomEvent('z-header-login', { bubbles: true }));
			return;
		}
		if (e.target.closest('a')) closeMenu(byKeyboard(e));
	});
	/* каталог — отдельный экран меню; фокус переходит вместе с экраном */
	var opener = header.querySelector('[data-z-header-catalog]');
	var back = header.querySelector('[data-z-header-back]');
	function showCatalog(on, instant) {
		header.classList.toggle('is-instant', !!instant);
		header.classList.toggle('is-catalog', on);
		opener.setAttribute('aria-expanded', String(on));
		if (on) back.closest('.z-header__screen').scrollTop = 0;
	}
	opener.addEventListener('click', function (e) {
		showCatalog(true, byKeyboard(e));
		back.focus({ preventScroll: true });
	});
	back.addEventListener('click', function (e) {
		showCatalog(false, byKeyboard(e));
		opener.focus({ preventScroll: true });
	});

	document.addEventListener('keydown', function (e) {
		if (e.key !== 'Escape') return;
		if (header.classList.contains('is-menu') && header.classList.contains('is-catalog')) {
			showCatalog(false, true);
			opener.focus({ preventScroll: true });
		} else if (header.classList.contains('is-menu')) {
			closeMenu(true);
			burger.focus({ preventScroll: true });
		} else if (current) {
			var it = current;
			var inside = it.el.contains(document.activeElement);
			hide(true);
			if (inside) it.btn.focus({ preventScroll: true });
		}
	});
	narrow.addEventListener('change', function () { hide(true); closeMenu(true); });
	/* возврат кнопкой «Назад» из памяти браузера: страница не должна открыться с меню */
	window.addEventListener('pageshow', function (e) { if (e.persisted) { hide(true); closeMenu(true); } });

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
			link.classList.toggle('is-on', n > 0); /* залитая иконка вместо контурной */
			link.querySelector('[data-counter]').hidden = !n;
			link.querySelector('[data-counter-text]').textContent = n > 99 ? '99+' : n;
		});
	}
	$$(header, '[data-z-header-counter]').forEach(function (link) {
		setCount(link.dataset.zHeaderCounter, link.querySelector('[data-counter-text]').textContent);
	});
	/* Только для макета: на сайте число берёт из своего избранного сам сайт, вместо этого блока — вызов setCount.
	   Избранное макета (window.zFav): при добавлении счётчик растёт, когда миниатюра долетела (z-fav-land), при снятии — сразу */
	function syncFav() { if (window.zFav) setCount('favorite', window.zFav.list().length - window.zFav.pending()); }
	document.addEventListener('z-fav-change', syncFav);
	document.addEventListener('z-fav-land', function () {
		syncFav();
		$$(header, '[data-z-header-counter="favorite"]').forEach(function (link) {
			link.classList.remove('is-caught');
			void link.offsetWidth; // перезапуск, когда миниатюры прилетают подряд
			link.classList.add('is-caught');
		});
	});
	syncFav();

	window.zHeader = { setCount: setCount };
})();
