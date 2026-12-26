/* ZETTA — раздел каталога: демо-поведение макета. На сайте всё это уже работает (сервер и скрипты Битрикса),
   в вёрстку файл не переносится. Собирает раздел из data.js той же разметкой, что отдаёт сайт. */
(function () {
	'use strict';
	var DATA = window.CTS_DATA, S = DATA.sections, I = DATA.icons, PER_PAGE = 12;
	var params = new URLSearchParams(location.search);
	var key = S[params.get('s')] ? params.get('s') : 'mebel_i_dekor';
	var page = Math.max(1, parseInt(params.get('page'), 10) || 1);
	var parent = key.split('/')[0], sec = S[key], isTop = key === parent;
	var sort = '', query = '';

	function $(sel, root) { return (root || document).querySelector(sel); }
	function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
	function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
	function url(k, p) { return '?s=' + k + (p > 1 ? '&page=' + p : ''); }
	function children(k) { return Object.keys(S).filter(function (x) { return x.indexOf(k + '/') === 0; }); }
	var tops = Object.keys(S).filter(function (k) { return k.indexOf('/') === -1; });

	/* заголовок и крошки */
	document.title = sec.t + '\u00a0— ZETTA';
	$('#pagetitle').textContent = sec.t;
	function crumb(html, first) {
		return '<div class="flex flex_column-gap_8 flex_align-center">' + (first ? '' : '<i class="fa fa-angle-right text_dark_gray"></i>') + html + '</div>';
	}
	function crumbLink(href, t) { return '<a class="text_14 text_dark_gray no_link" href="' + href + '" title="' + esc(t) + '"><span class="text_14">' + esc(t) + '</span></a>'; }
	$('[data-demo-crumbs]').innerHTML = crumb(crumbLink('../catalog/', 'Каталог'), true) +
		(isTop ? '' : crumb(crumbLink(url(parent), S[parent].t))) + crumb('<span class="text_14">' + esc(sec.t) + '</span>');

	/* меню: в колонке слева и внутри мобильного фильтра */
	var menu = tops.map(function (k) {
		var ch = children(k);
		return '<div class="menu-sections-item"><div class="menu-sections-item__title' + (k === key ? ' menu-sections-item__title_selected' : '') + '"><a href="' + url(k) + '">' + esc(S[k].t) + '</a></div>' +
			(ch.length ? '<div class="menu-sections-children-items">' + ch.map(function (c) {
				return '<div class="menu-sections-children-item"><div class="menu-sections-children-item__title' + (c === key ? ' menu-sections-children-item__title_selected' : '') + '"><a href="' + url(c) + '">' + esc(S[c].t) + '</a></div></div>';
			}).join('') + '</div>' : '') + '</div>';
	}).join('');
	$$('[data-demo-menu]').forEach(function (el) { el.innerHTML = menu; });

	/* фильтр есть не везде: без него кнопка неактивна */
	var filterBtn = $('.catalog-filter-button');
	filterBtn.setAttribute('data-disabled', sec.f.length ? '0' : '1');
	$('[data-demo-filter]').outerHTML = sec.f.map(function (g, gi) {
		return '<div class="catalog-filter-parameters-box" data-toggle="parent" data-property-code="P' + gi + '" data-toggle-show="' + (gi ? 0 : 1) + '">' +
			'<div class="catalog-filter-title" data-toggle="action"><div class="flex flex_space-between flex_align-center"><span class="catalog-filter-title__text flex flex_column-gap_8 flex_align-center flex__el_elastic">' + esc(g[0]) +
			' <span class="catalog-filter-title__count" data-filter="property-counter" data-hidden>0</span></span><span class="catalog-filter-title__arrow" data-toggle="arrow">' + I.gdown + '</span></div></div>' +
			'<div class="catalog-filter-block" data-toggle="content"><div class="catalog-filter-container"><div class="catalog-filter__items__values">' + g[1].map(function (v, vi) {
				var id = 'f' + gi + '_' + vi;
				return '<div class="checkbox"><label class="catalog-filter-param-label" for="' + id + '"><span class="catalog-filter-input-checkbox"><input type="checkbox" value="Y" name="' + id + '" id="' + id + '">' +
					'<span class="catalog-filter-param-checkbox">' + I.check + '</span><span class="catalog-filter-param-text">' + esc(v[0]) + '</span></span>&nbsp;<span class="count_filter">' + v[1] + '</span></label></div>';
			}).join('') + '</div></div></div></div>';
	}).join('');

	/* товары раздела: свои, у верхнего раздела — ещё и по очереди из всех подразделов */
	function items() {
		if (!isTop) return sec.items.slice();
		var out = sec.items.slice(), ch = children(key);
		for (var n = 0; n < 4; n++) ch.forEach(function (c) { if (S[c].items[n]) out.push(S[c].items[n]); });
		return out;
	}
	function price(it) { return parseInt(it[1].replace(/\D/g, ''), 10); }
	function card(it) {
		var t = esc(it[0]);
		/* сердце и «Подробнее» в разметке есть, но скрыты в shared/components.css */
		return '<div class="product-item-container" data-entity="item"><div class="product-item product-item_w-image" data-z-fav-card data-z-fav-kind="product">' +
			'<a class="product-item-image-wrapper" href="../catalog-item/" title="' + t + '" data-entity="image-wrapper"><div class="product-item-image"><img src="images/' + it[2] + '.webp" alt="' + t + '" title="' + t + '" width="' + it[3] + '" height="' + it[4] + '"></div></a>' +
			'<button type="button" class="z-fav" aria-label="Добавить в избранное" aria-pressed="false" data-z-fav></button>' +
			'<div class="product-item-info flex flex_column flex_row-gap_2 flex_space-between"><div class="product-item-info-top"><div class="flex flex_column"><div class="product-item-title"><a href="../catalog-item/">' + t + '</a></div></div></div>' +
			'<div class="product-item-info-bottom flex flex_column flex_row-gap_10 flex_align-stretch"><div class="product-item-info-container product-item-price-container" data-entity="price-block">' +
			'<div class="product-item-price-current">от ' + it[1].replace(/ /g, '\u00a0') + '\u00a0<span class="product-item-measure">/\u00a0' + (it[5] || 'шт') + '</span></div></div>' +
			'<div class="product-item-info-container product-item-hidden" data-entity="buttons-block"><div class="product-item-button-container"><a class="btn btn_xs btn_stretch" href="../catalog-item/">Подробнее</a></div></div></div></div></div></div>';
	}
	function pager(total) {
		if (total < 2) return '';
		function item(p) { return p === page ? '<span class="navigation__item navigation__item_selected">' + p + '</span>' : '<a class="navigation__item" href="' + url(key, p) + '">' + p + '</a>'; }
		function arrow(dir, p, off) {
			var cls = 'navigation__item navigation__item_arrow navigation__item_arrow-' + dir;
			return off ? '<span class="' + cls + ' disabled">' + I[dir] + '</span>' : '<a class="' + cls + '" href="' + url(key, p) + '">' + I[dir] + '</a>';
		}
		var nums = '';
		for (var p = 1; p <= total; p++) nums += item(p);
		return '<div class="navigation">' + arrow('prev', page - 1, page === 1) + nums + arrow('next', page + 1, page === total) + '</div>';
	}
	function render() {
		var list = items().filter(function (it) { return it[0].toLowerCase().indexOf(query) !== -1; });
		if (sort) list.sort(function (a, b) { return (price(a) - price(b)) * (sort === 'asc' ? 1 : -1); });
		var total = Math.ceil(list.length / PER_PAGE);
		page = Math.min(page, Math.max(total, 1));
		$('#ajax-container').innerHTML = !list.length ? '' :
			'<div class="catalog-section-wrapper "><div class="catalog-section grid grid-cols_3 gap_16 lg_grid-cols_2 md_gap_16 xs_grid-cols_1" data-entity="container-1">' +
			list.slice((page - 1) * PER_PAGE, page * PER_PAGE).map(card).join('') + '</div><div data-pagination-num="1">' + pager(total) + '</div></div>';
	}
	render();

	/* открыть и закрыть сортировку и фильтр: сайт ставит data-show */
	var sortBox = $('#catalog-sort'), filterBox = $('.catalog-filter');
	function close() { sortBox.removeAttribute('data-show'); filterBox.removeAttribute('data-show'); }
	function toggle(box) { var open = box.hasAttribute('data-show'); close(); if (!open) box.setAttribute('data-show', ''); }
	document.addEventListener('click', function (e) {
		var t = e.target, act;
		if (t.closest('.catalog-overlay') || t.closest('[data-toggle="close"]')) return close();
		if (t.closest('.catalog-sort-button')) return toggle(sortBox);
		if (t.closest('.catalog-filter-button')) { if (sec.f.length) toggle(filterBox); return; }
		if ((act = t.closest('[data-sort="action"]'))) {
			$$('[data-sort="action"]').forEach(function (x) { x.toggleAttribute('data-selected', x === act); });
			$('[data-sort="selected-text"]').textContent = act.textContent.trim();
			sort = act.getAttribute('data-param-sort') === 'PRICE' ? act.getAttribute('data-param-order') : '';
			page = 1; render(); return close();
		}
		if ((act = t.closest('[data-toggle="action"]'))) {
			var box = act.closest('[data-toggle="parent"]');
			box.setAttribute('data-toggle-show', box.getAttribute('data-toggle-show') === '1' ? '0' : '1');
			return;
		}
		if (t.closest('[data-filter-selected="clear"]')) {
			e.preventDefault();
			$$('.catalog-filter input:checked').forEach(function (x) { x.checked = false; });
			return selected();
		}
		if ((act = t.closest('[data-filter-control]'))) { document.getElementById(act.getAttribute('data-filter-control')).checked = false; return selected(); }
		if (t.closest('[data-search="action"]')) return search();
		if (!t.closest('.catalog-sort, .catalog-filter')) close();
	});
	document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

	/* отмеченные значения — метками; список товаров в макете не меняется: свойств у демо-товаров нет */
	function selected() {
		var on = $$('.catalog-filter input:checked'), wrap = $('[data-filter-selected="items"]');
		$$('[data-filter-control]', wrap).forEach(function (x) { x.remove(); });
		on.forEach(function (x) {
			wrap.lastElementChild.insertAdjacentHTML('beforebegin', '<div class="catalog-filter-selected-item btn btn_xxs btn_rounded flex__el" data-filter-selected="item" data-filter-control="' + x.id + '"><span class="catalog-filter-selected-item__text">' +
				esc($('.catalog-filter-param-text', x.parentNode).textContent) + '</span><span class="catalog-filter-selected-item__delete">' + I.x + '</span></div>');
		});
		$('#catalog-filter-selected').toggleAttribute('data-show', on.length > 0);
		function count(el, n) { el.textContent = n; el.toggleAttribute('data-hidden', !n); }
		count($('[data-filter="counter"]'), on.length);
		$$('.catalog-filter-parameters-box').forEach(function (b) { count($('.catalog-filter-title__count', b), $$('input:checked', b).length); });
	}
	document.addEventListener('change', function (e) { if (e.target.matches('.catalog-filter input')) selected(); });

	/* поиск по названиям раздела */
	var input = $('[data-search="input"]');
	function search() { query = input.value.trim().toLowerCase(); page = 1; render(); }
	input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); search(); } });
})();
