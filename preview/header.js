/* ZETTA — шапка сайта в макете (только для просмотра; в вёрстку не переносится).
   Вставляет shared/header.html и боковую форму записи shared/form-drawer.html на место этого скрипта: разметка одна на все страницы. Подключать первым в body,
   без defer: файл читается сразу, поэтому страница не сдвигается. Заодно делает то, что на сайте делает сервер:
   отмечает текущий раздел, убирает ссылку с логотипа на главной. */
(function () {
	'use strict';
	var me = document.currentScript;
	function insert(file) {
		var req = new XMLHttpRequest();
		req.open('GET', new URL('../shared/' + file, me.src).href, false);
		req.send();
		if (req.status === 200) me.insertAdjacentHTML('beforebegin', req.responseText);
		return req.status === 200;
	}
	if (!insert('header.html')) return;
	insert('form-drawer.html');

	var header = document.querySelector('[data-z-header]');
	function all(sel) { return Array.prototype.slice.call(header.querySelectorAll(sel)); }
	var slug = location.pathname.replace(/index\.html$/, '').split('/').filter(Boolean).pop();

	/* каталог есть в макете: корневая страница и одна на все разделы */
	all('a[href^="/catalog/"]').forEach(function (a) {
		var key = a.getAttribute('href').slice('/catalog/'.length).replace(/\/$/, '');
		a.setAttribute('href', key ? '../catalog-section/?s=' + key : '../catalog/');
	});
	if (slug === 'catalog-section' || slug === 'catalog-item') header.querySelector('.z-header__link[href="../catalog/"]').setAttribute('aria-current', 'true');

	/* страницы, которых нет в макете, открываем на действующем сайте */
	all('a[href^="/"]').forEach(function (a) { a.href = 'https://zettahome.ru' + a.getAttribute('href'); });

	/* текущая страница и раздел «Интерьеры» для его подразделов; ссылки-призывы не отмечаем */
	all('a[href="../' + slug + '/"]').forEach(function (a) {
		if (!a.matches('.z-header__logo, .z-header__call')) a.setAttribute('aria-current', 'page');
	});
	if (['ideas', 'ideas-item', 'estimates', 'estimates-item', 'flats', 'flats-item'].indexOf(slug) !== -1) {
		header.querySelector('.z-header__link[href="../design/"]').setAttribute('aria-current', 'true');
	}

	/* на главной логотип — не ссылка */
	if (slug === 'home') {
		var logo = header.querySelector('.z-header__logo');
		var span = document.createElement('span');
		span.className = logo.className;
		span.setAttribute('data-z-header-logo', '');
		span.setAttribute('role', 'img');
		span.setAttribute('aria-label', 'ZETTA HOME');
		while (logo.firstChild) span.appendChild(logo.firstChild);
		logo.replaceWith(span);
	}

	/* «Войти» и «Выйти»: окно входа и выход есть на сайте, в макете — подсказка */
	var hint, timer;
	function say(text) {
		if (!hint) {
			hint = document.createElement('p');
			hint.setAttribute('role', 'status');
			hint.style.cssText = 'position:fixed;z-index:9999;left:50%;top:104px;translate:-50% 0;margin:0;padding:12px 16px;' +
				'width:max-content;max-width:calc(100vw - 32px);' +
				'border-radius:8px;background:#16181c;color:#f2f3f5;font:400 14px/20px Inter,Arial,sans-serif';
			document.body.appendChild(hint);
		}
		hint.textContent = text;
		hint.hidden = false;
		clearTimeout(timer);
		timer = setTimeout(function () { hint.hidden = true; }, 3000);
	}
	header.addEventListener('z-header-login', function () { say('Здесь откроется окно входа с действующего сайта'); });
	header.addEventListener('click', function (e) {
		if (!e.target.closest('[data-z-logout]')) return;
		e.preventDefault();
		say('Выход работает только на сайте');
	});
})();
