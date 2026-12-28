/* ZETTA — страница товара: демо-поведение макета. На сайте всё это уже работает (сервер и скрипт компонента catalog.element),
   в вёрстку файл не переносится. Собирает товар из data.js той же разметкой, что отдаёт сайт.
   Новое для сайта — галерея (кадры z-photos, см. photos()) и сворачиваемое описание (z-fold). */
(function () {
	'use strict';
	var DATA = window.CTI_DATA, params = new URLSearchParams(location.search);
	var slug = DATA[params.get('p')] ? params.get('p') : 'krovat-basic';
	var P = DATA[slug], offer = P.offers[P.sel] || P.offers[0];
	var CHEVRON = '<svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M.75.75 5 5.25 9.25.75" style="fill:none!important;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round"/></svg>';
	var GRID = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><rect x="1" y="1" width="6" height="6" rx="1.5" fill="currentColor"/><rect x="9" y="1" width="6" height="6" rx="1.5" fill="currentColor"/><rect x="1" y="9" width="6" height="6" rx="1.5" fill="currentColor"/><rect x="9" y="9" width="6" height="6" rx="1.5" fill="currentColor"/></svg>';

	function $(sel, root) { return (root || document).querySelector(sel); }
	function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
	function demo(name) { return $('[data-demo="' + name + '"]'); }
	function show(el, on) { el.style.display = on ? '' : 'none'; }
	function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }

	/* крошки */
	demo('crumbs').innerHTML = P.crumbs.map(function (c, i) {
		var key = c[1].replace(/^\/catalog\/|\/$/g, '');
		var href = key ? '../catalog-section/?s=' + key : '../catalog/';
		return '<div class="flex flex_column-gap_8 flex_align-center">' + (i ? '<i class="fa fa-angle-right text_dark_gray"></i>' : '') +
			'<a class="text_14 text_dark_gray no_link" href="' + href + '" title="' + esc(c[0]) + '"><span class="text_14">' + esc(c[0]) + '</span></a></div>';
	}).join('') + '<div class="flex flex_column-gap_8 flex_align-center"><i class="fa fa-angle-right text_dark_gray"></i><span class="text_14">' + esc(P.title) + '</span></div>';
	document.title = P.title + '\u00a0— ZETTA';
	demo('brand').textContent = P.brand;
	demo('note').textContent = P.note;
	demo('delivery').textContent = P.deliv;
	show(demo('note'), P.note);
	show(demo('delivery'), P.deliv);

	/* группы вариантов */
	demo('tree').innerHTML = P.tree.map(function (g, gi) {
		return '<div class="product-item-detail-info-container" data-entity="sku-line-block"><div class="product-item-detail-info-container-title"><span class="title-value">' + esc(g[0]) + '</span></div>' +
			'<div class="product-item-scu-container"><div class="product-item-scu-block"><div class="product-item-scu-list"><ul class="product-item-scu-item-list">' + g[1].map(function (v) {
				return '<li class="product-item-scu-item-text-container" title="' + esc(v[1]) + '" data-treevalue="' + gi + '_' + v[0] + '" data-onevalue="' + v[0] + '"><div class="product-item-scu-item-text-block"><div class="product-item-scu-item-text">' + esc(v[1]) + '</div></div></li>';
			}).join('') + '</ul><button class="show-more-items-btn hidden-btn"><span>' + CHEVRON + '</span>Ещё</button></div></div></div></div>';
	}).join('');
	var lines = $$('[data-entity="sku-line-block"]');

	/* как на сайте: видны значения, возможные при выбранных выше; группа с одним значением скрыта */
	function updateTree() {
		lines.forEach(function (line, gi) {
			var fits = P.offers.filter(function (o) { return o.t.slice(0, gi).every(function (v, i) { return v === offer.t[i]; }); });
			var values = fits.map(function (o) { return o.t[gi]; });
			$$('li', line).forEach(function (li) {
				var v = li.getAttribute('data-onevalue');
				li.classList.toggle('selected', v === offer.t[gi]);
				show(li, values.indexOf(v) !== -1);
			});
			show(line, values.some(function (v) { return v !== values[0]; }));
		});
		lines.forEach(rows);
	}
	/* как на сайте: больше двух рядов — остальное под кнопкой «Ещё» */
	function rows(line) {
		var list = $('ul', line), btn = $('.show-more-items-btn', line), first = $('li:not([style*="none"])', line);
		if (list.classList.contains('expanded') || !first) return;
		list.style.maxHeight = 'none';
		var two = first.offsetHeight * 2 + parseInt(getComputedStyle(list).rowGap, 10);
		var more = list.offsetHeight > two + 3;
		if (more) list.style.maxHeight = two + 'px';
		btn.classList.toggle('hidden-btn', !more);
	}
	window.addEventListener('resize', function () { lines.forEach(rows); });

	/* кадры галереи; плашка «Ещё N» — в 4-м и 6-м, если за ними есть фото */
	function photos() {
		var n = offer.ph.length, grid = demo('photos');
		grid.innerHTML = offer.ph.map(function (f, i) {
			var src = 'images/' + f[0] + '.webp';
			var more = (i === 3 || i === 5) && n > i + 1 ? '<span class="z-gallery__all z-photos__more">' + GRID + 'Ещё\u00a0' + (n - i - 1) + '</span>' : '';
			return '<a class="z-photos__item" href="' + src + '" style="--w:' + f[1] + ';--h:' + f[2] + '"><img src="' + src + '" alt="' + esc(offer.n) + ', фото ' + (i + 1) + '" width="' + f[1] + '" height="' + f[2] + '">' + more + '</a>';
		}).join('');
		show($('.z-gallery__counter'), n > 1);
		grid.scrollLeft = 0;
		grid.dispatchEvent(new Event('scroll')); // счётчик ленты (z-photos.js) пересчитает фото
	}

	function info() {
		demo('name').textContent = offer.n;
		demo('article').textContent = offer.a;
		show(demo('article').parentNode, offer.a);
		show(demo('sample'), offer.ob);
		demo('price').textContent = offer.p;
		show(demo('buy'), offer.buy);
		show(demo('absent'), !offer.buy);
		basket(false);
		var props = $('.product-item-detail-properties');
		if (props) props.innerHTML = offer.pr.map(function (x) {
			return '<div class="product-item-detail-property"><div class="product-item-detail-property__label"><span>' + esc(x[0]) + '</span></div><div class="product-item-detail-property__value">' + esc(x[1]) + '</div></div>';
		}).join('');
	}
	var buy = $('[data-basket-text]');
	function basket(on) {
		buy.classList.toggle('btn_black', on);
		buy.textContent = buy.getAttribute(on ? 'data-in-basket-text' : 'data-basket-text').replace(' ', '\u00a0');
	}

	/* вкладки: пустых нет, нет ни одной — нет и блока */
	var tabs = [];
	/* описание — в сворачиваемом блоке z-fold (shared/js/z-fold.js), короткое показывается целиком без кнопки */
	if (P.desc) tabs.push(['description', 'Описание', '<div class="z-fold" data-z-fold><div class="z-fold__body" id="product-description">' + P.desc + '</div>' +
		'<button type="button" class="z-fold__btn" aria-expanded="false" aria-controls="product-description" data-z-fold-btn="Свернуть">Развернуть</button></div>']);
	if (offer.pr.length) tabs.push(['properties', 'Характеристики', '<div class="product-item-detail-properties"></div>']);
	$('.product-item-detail-tabs-list').innerHTML = tabs.map(function (t, i) {
		return '<li class="product-item-detail-tab' + (i ? '' : ' active') + '" data-entity="tab" data-value="' + t[0] + '"><a href="#" class="product-item-detail-tab-link"><span>' + t[1] + '</span></a></li>';
	}).join('');
	$('.product-item-detail-tabs-content').innerHTML = tabs.map(function (t, i) {
		return '<div class="product-item-detail-tab-content' + (t[0] === 'description' ? ' description-container' : '') + (i ? '' : ' active') + '" data-entity="tab-container" data-value="' + t[0] + '">' + t[2] + '</div>';
	}).join('');
	show(demo('tabs'), tabs.length);

	/* похожие товары: карточка — как в каталоге */
	$('.catalog-section-slider').innerHTML = P.sim.map(function (it) {
		var t = esc(it[0]);
		return '<div class="product-item-container" data-entity="item"><div class="product-item product-item_w-image">' +
			'<a class="product-item-image-wrapper" href="./" title="' + t + '" data-entity="image-wrapper"><div class="product-item-image"><img src="images/' + it[2] + '.webp" alt="' + t + '" width="' + it[3] + '" height="' + it[4] + '" loading="lazy"></div></a>' +
			'<div class="product-item-info flex flex_column flex_row-gap_2 flex_space-between"><div class="product-item-info-top"><div class="flex flex_column"><div class="product-item-title"><a href="./">' + t + '</a></div></div></div>' +
			'<div class="product-item-info-bottom flex flex_column flex_row-gap_10 flex_align-stretch"><div class="product-item-info-container product-item-price-container" data-entity="price-block">' +
			'<div class="product-item-price-current">' + it[1] + '\u00a0<span class="product-item-measure">/\u00a0шт</span></div></div></div></div></div></div>';
	}).join('');
	show(demo('similar'), P.sim.length);

	/* интерьеры с этим товаром: карточки лежат в index.html, у примера остаются только его; ни одной — секции нет */
	var rooms = $$('[data-demo-goods]').filter(function (card) { return card.getAttribute('data-demo-goods').split(' ').indexOf(slug) !== -1; });
	$('.z-row', demo('interiors')).replaceChildren.apply($('.z-row', demo('interiors')), rooms);
	show(demo('interiors'), rooms.length);

	document.addEventListener('click', function (e) {
		var t = e.target, el;
		if ((el = t.closest('[data-treevalue]'))) {
			var at = el.getAttribute('data-treevalue').split('_'), gi = +at[0];
			if (el.classList.contains('selected')) return;
			var want = offer.t.slice();
			want[gi] = at[1];
			/* группы выше держим, из групп ниже сохраняем сколько получится */
			offer = P.offers.filter(function (o) { return o.t.slice(0, gi + 1).every(function (v, i) { return v === want[i]; }); })
				.sort(function (a, b) { return same(b, want) - same(a, want); })[0];
			updateTree(); info(); photos();
		} else if ((el = t.closest('.show-more-items-btn'))) {
			var list = $('ul', el.parentNode);
			list.classList.add('expanded');
			list.style.maxHeight = 'none';
			el.classList.add('hidden-btn');
		} else if ((el = t.closest('[data-entity="tab"]'))) {
			e.preventDefault();
			$$('[data-entity="tab"], [data-entity="tab-container"]').forEach(function (x) { x.classList.toggle('active', x.getAttribute('data-value') === el.getAttribute('data-value')); });
		} else if (t.closest('.product-item-detail-buy-button')) {
			e.preventDefault();
			if (t.closest('[data-basket-text]')) basket(!buy.classList.contains('btn_black'));
		}
	});
	function same(o, want) { return o.t.reduce(function (n, v, i) { return n * 2 + (v === want[i] ? 1 : 0); }, 0); }

	updateTree(); info(); photos();
	if (document.fonts) document.fonts.ready.then(function () { lines.forEach(rows); });

	/* лента похожих товаров — логика скрипта сайта: страницы, стрелки, точки */
	(function () {
		var track = $('.catalog-section-slider'), items = $$('.product-item-container', track), dots = $('.slider-pagination');
		var prev = $('.slider-arrow__prev'), next = $('.slider-arrow__next'), per = 4, pages = 0, page = 0;
		if (!items.length) return;
		function step() { return items[0].getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap); }
		function state() {
			$$('.slider-dot', dots).forEach(function (d, i) { d.classList.toggle('slider-dot-active', i === page); });
			prev.disabled = page === 0;
			next.disabled = pages <= 1 || page >= pages - 1;
		}
		function go(i) {
			if (pages <= 1) return;
			page = i;
			track.scrollTo({ left: Math.min(step() * per * i, track.scrollWidth - track.clientWidth), behavior: 'smooth' });
			state();
		}
		function measure() {
			var cs = getComputedStyle(items[0]), view = parseFloat(cs.getPropertyValue('--items-page-view')) || 4.5;
			per = parseFloat(cs.getPropertyValue('--items-per-page')) || 4;
			pages = items.length <= view ? 0 : 1 + Math.ceil((items.length - view) / per);
			dots.innerHTML = '';
			for (var i = 0; i < pages; i++) dots.insertAdjacentHTML('beforeend', '<button class="slider-dot" aria-label="Страница ' + (i + 1) + '"></button>');
			page = Math.min(page, Math.max(0, pages - 1));
			state();
		}
		dots.addEventListener('click', function (e) { var d = e.target.closest('.slider-dot'); if (d) go($$('.slider-dot', dots).indexOf(d)); });
		prev.addEventListener('click', function () { if (page > 0) go(page - 1); });
		next.addEventListener('click', function () { if (page < pages - 1) go(page + 1); });
		track.addEventListener('scroll', function () {
			if (pages <= 1) return;
			page = track.scrollLeft >= track.scrollWidth - track.clientWidth - 5 ? pages - 1 : Math.min(pages - 1, Math.round(track.scrollLeft / (step() * per)));
			state();
		});
		window.addEventListener('resize', measure);
		measure();
	})();

	/* переключатель примеров: разное наполнение страницы товара. Только для просмотра макета */
	var style = document.createElement('style');
	style.textContent = '.pv-gal{position:fixed;z-index:9998;left:50%;bottom:20px;translate:-50% 0;height:44px;padding:0 8px;border:1px solid rgba(242,243,245,.14);border-radius:999px;' +
		'background:rgba(22,24,28,.86);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 20px -6px rgba(0,0,0,.35);color:#f2f3f5}' +
		'.pv-gal select{width:300px;max-width:100%;height:42px;padding:0 4px;border:0;background:none;color:inherit;font:500 14px/20px Inter,system-ui,sans-serif;text-overflow:ellipsis;cursor:pointer}' +
		'.pv-gal option{color:#16181c;background:#fff}.pv-gal :focus-visible{outline:2px solid #e93f2b;outline-offset:2px;border-radius:999px}.z-header-lock .pv-gal{display:none}' +
		'@media (max-width:1023px){.pv-gal{left:12px;right:12px;bottom:64px;translate:none;max-width:320px}}';
	document.head.appendChild(style);
	var bar = document.createElement('div');
	bar.className = 'pv-gal';
	bar.innerHTML = '<select aria-label="Пример товара">' + Object.keys(DATA).map(function (k) { return '<option value="' + k + '"' + (k === slug ? ' selected' : '') + '>' + DATA[k].label + '</option>'; }).join('') + '</select>';
	document.body.appendChild(bar);
	$('select', bar).addEventListener('change', function (e) { location.search = '?p=' + e.target.value; });
})();
