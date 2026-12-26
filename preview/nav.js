/* ZETTA — временная навигация по страницам макета (только для просмотра дизайна; в вёрстку не переносится).
   Кнопка в правом нижнем углу открывает список страниц. Новая страница — строка в PAGES. */
(function () {
	'use strict';
	var PAGES = [
		{ slug: 'home', title: 'Главная' },
		{ slug: 'center', title: 'Центр интерьерных решений' },
		{ slug: 'studio', title: 'Дизайн-студия' },
		{ slug: 'about', title: 'О ZETTA HOME' },
		{ slug: 'repair', title: 'Ремонт' },
		{ slug: 'design', title: 'Интерьеры' },
		{ slug: 'ideas', title: 'Идеи интерьеров' },
		{ slug: 'ideas-item', title: 'Идея интерьера' },
		{ slug: 'estimates', title: 'Интерьеры со сметой' },
		{ slug: 'estimates-item', title: 'Интерьер со сметой' },
		{ slug: 'flats', title: 'Квартиры со сметой' },
		{ slug: 'flats-item', title: 'Квартира со сметой' },
		{ slug: 'catalog', title: 'Каталог товаров' },
		{ slug: 'catalog-section', title: 'Раздел каталога' },
		{ slug: 'catalog-item', title: 'Товар' },
		{ slug: 'header', title: 'Шапка и меню' }
	];

	var path = location.pathname;
	var css = '' +
		'.pv-nav{position:fixed;z-index:9999;right:20px;bottom:20px;font:500 14px/20px Inter,system-ui,sans-serif;letter-spacing:normal;color:#16181c}' +
		'.pv-nav__btn{display:flex;align-items:center;gap:8px;height:44px;padding:0 16px 0 14px;border:1px solid rgba(242,243,245,.14);border-radius:999px;' +
			'background:rgba(22,24,28,.86);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 20px -6px rgba(0,0,0,.35);' +
			'color:#f2f3f5;font:inherit;cursor:pointer;transition:background-color .2s}' +
		'.pv-nav__btn:hover{background:rgba(22,24,28,.96)}' +
		'.pv-nav__btn:focus-visible,.pv-nav__link:focus-visible{outline:2px solid #e93f2b;outline-offset:2px}' +
		'.pv-nav__list{position:absolute;right:0;bottom:52px;min-width:260px;margin:0;padding:6px;list-style:none;border-radius:16px;background:#fff;' +
			'box-shadow:0 1px 2px rgba(5,30,80,.06),0 16px 40px -12px rgba(5,30,80,.3);opacity:0;transform:translateY(6px);pointer-events:none;' +
			'transition:opacity .2s,transform .2s}' +
		'.pv-nav.is-open .pv-nav__list{opacity:1;transform:none;pointer-events:auto}' +
		'.pv-nav__list li{margin:0;padding:0;list-style:none}' +
		'.pv-nav__list li::before{display:none}' +
		'.pv-nav__link{display:flex;justify-content:space-between;gap:12px;padding:10px 12px;border-radius:10px;color:#16181c!important;text-decoration:none}' +
		'.pv-nav__link:hover{background:rgba(5,30,80,.06)}' +
		'.pv-nav__link[aria-current]{color:#e93f2b!important}' +
		'.z-header-lock .pv-nav{display:none}' + /* не закрывать кнопки внизу мобильного меню */
		'@media (max-width:1023px){html:has(.catalog-sort[data-show],.catalog-filter[data-show]) .pv-nav{display:none}}' + /* и в шторках каталога */
		'@media (max-width:767px){.pv-nav{right:12px;bottom:12px}}';

	var style = document.createElement('style');
	style.textContent = css;
	document.head.appendChild(style);

	var nav = document.createElement('nav');
	nav.className = 'pv-nav';
	nav.setAttribute('aria-label', 'Страницы макета');
	var items = PAGES.map(function (p) {
		var cur = path.indexOf('/' + p.slug + '/') !== -1;
		return '<li><a class="pv-nav__link" href="../' + p.slug + '/"' + (cur ? ' aria-current="page"' : '') + '>' + p.title + '</a></li>';
	}).join('');
	nav.innerHTML =
		'<ul class="pv-nav__list" id="pv-nav-list">' + items + '</ul>' +
		'<button type="button" class="pv-nav__btn" aria-expanded="false" aria-controls="pv-nav-list">' +
			'<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><rect x="1" y="1" width="6" height="6" rx="1.5" fill="currentColor"/><rect x="9" y="1" width="6" height="6" rx="1.5" fill="currentColor"/><rect x="1" y="9" width="6" height="6" rx="1.5" fill="currentColor"/><rect x="9" y="9" width="6" height="6" rx="1.5" fill="currentColor"/></svg>' +
			'Страницы</button>';
	document.body.appendChild(nav);

	var btn = nav.querySelector('.pv-nav__btn');
	function set(open) {
		nav.classList.toggle('is-open', open);
		btn.setAttribute('aria-expanded', String(open));
	}
	btn.addEventListener('click', function () { set(!nav.classList.contains('is-open')); });
	document.addEventListener('click', function (e) { if (!nav.contains(e.target)) set(false); });
	document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
})();
