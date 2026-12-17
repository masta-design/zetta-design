/* ZETTA — переключатель примеров галереи на странице интерьера (только для просмотра дизайна; в вёрстку не переносится).
   Меняет только фото в [data-z-photos]: название, планировка и смета остаются от «Зелёного ритма».
   Фото — с zettahome.ru, порядок как на сайте; лежат в preview/galleries/<slug>/1.webp, 2.webp…; photos — [ширина, высота] файлов.
   Выбранный пример — в адресе: ?gallery=<slug> */
(function () {
	'use strict';
	var SETS = [
		{ slug: 'living-stone', title: 'Гостиная «Светлый камень и латунь»', photos: [[980, 784]] },
		{ slug: 'kitchen-wood', title: 'Кухня «Тёплое дерево и свет»', photos: [[980, 1307], [980, 1307]] },
		{ slug: 'hall-geometry', title: 'Прихожая «Тёплая геометрия»', photos: [[980, 1225], [980, 1225], [980, 1225]] },
		{ slug: 'living-terracotta', title: 'Гостиная «Терракота и тёплое дерево»', photos: [[980, 1470], [980, 1470], [980, 1470], [980, 653]] },
		{ slug: 'bath-travertine', title: 'Ванная комната «Травертин, дерево и свет»', photos: [[980, 1470], [980, 1470], [980, 1470], [980, 1470], [980, 1470]] },
		{ slug: 'kids-garden', title: 'Детская «Терракотовый сад для двоих»', photos: [[833, 1111], [980, 1307], [980, 1307], [980, 1307], [980, 1307], [833, 1111]] },
		{ slug: 'kitchen-spheres', title: 'Кухня-гостиная «Воздушные сферы и дерево»', photos: [[980, 653], [980, 653], [980, 653], [980, 1470], [980, 1470], [980, 653], [980, 653], [980, 653]] },
		{ slug: 'kitchen-pink', title: 'Кухня-гостиная «Розовый свет и графика искусства»', photos: [[821, 1026], [980, 1225], [980, 1225], [980, 784], [980, 980], [980, 784], [980, 1225], [980, 784], [980, 1225]] },
		{ slug: 'bedroom-scarlet', title: 'Спальня «Алый акцент и графика»', photos: [[980, 653], [980, 653], [980, 1470], [980, 1470], [980, 653], [980, 1470], [980, 653], [980, 1470], [980, 653], [980, 653], [980, 653]] }
	];

	var grid = document.querySelector('[data-z-photos] .z-photos__grid');
	if (!grid) return;
	var own = grid.innerHTML;
	var icon = grid.querySelector('.z-photos__more svg');
	icon = icon ? icon.outerHTML : '';
	var options = [{ slug: '', title: 'Спальня «Зелёный ритм»', photos: grid.querySelectorAll('.z-photos__item') }].concat(SETS)
		.sort(function (a, b) { return a.photos.length - b.photos.length; });

	/* та же разметка, что на странице: плашка «Ещё N» — в 4-м и 6-м кадре, если за ними есть фото */
	function markup(set) {
		var n = set.photos.length;
		return set.photos.map(function (size, i) {
			var src = '../preview/galleries/' + set.slug + '/' + (i + 1) + '.webp';
			var more = (i === 3 || i === 5) && n > i + 1 ? '<span class="z-gallery__all z-photos__more">' + icon + 'Ещё\u00a0' + (n - i - 1) + '</span>' : '';
			return '<a class="z-photos__item" href="' + src + '" style="--w:' + size[0] + ';--h:' + size[1] + '">' +
				'<img src="' + src + '" alt="' + set.title + ', фото ' + (i + 1) + '" width="' + size[0] + '" height="' + size[1] + '">' + more + '</a>';
		}).join('');
	}

	var style = document.createElement('style');
	style.textContent = '' +
		'.pv-gal{position:fixed;z-index:9998;left:50%;bottom:20px;translate:-50% 0;display:flex;align-items:center;height:44px;padding:0 4px;' +
			'border:1px solid rgba(242,243,245,.14);border-radius:999px;background:rgba(22,24,28,.86);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
			'box-shadow:0 6px 20px -6px rgba(0,0,0,.35);font:500 14px/20px Inter,system-ui,sans-serif;letter-spacing:normal;color:#f2f3f5}' +
		'.pv-gal button{flex:none;width:36px;height:36px;padding:0;border:0;border-radius:50%;background:none;color:inherit;font:inherit;font-size:18px;cursor:pointer}' +
		'.pv-gal button:hover{background:rgba(242,243,245,.14)}' +
		'.pv-gal select{width:290px;min-width:0;height:36px;padding:0 4px;border:0;background:none;color:inherit;font:inherit;text-overflow:ellipsis;cursor:pointer}' +
		'.pv-gal option{color:#16181c;background:#fff}' +
		'.pv-gal :focus-visible{outline:2px solid #e93f2b;outline-offset:2px}' +
		'.z-header-lock .pv-gal{display:none}' +
		'@media (max-width:1023px){.pv-gal{left:12px;right:12px;bottom:64px;translate:none;max-width:370px}.pv-gal select{flex:1;width:auto}}';
	document.head.appendChild(style);

	var bar = document.createElement('div');
	bar.className = 'pv-gal';
	bar.setAttribute('role', 'group');
	bar.setAttribute('aria-label', 'Примеры галереи');
	bar.innerHTML = '<button type="button" aria-label="Предыдущий пример" data-step="-1">←</button>' +
		'<select aria-label="Пример галереи">' + options.map(function (o) {
			return '<option value="' + o.slug + '">' + o.photos.length + ' фото: ' + o.title + '</option>';
		}).join('') + '</select>' +
		'<button type="button" aria-label="Следующий пример" data-step="1">→</button>';
	document.body.appendChild(bar);
	var select = bar.querySelector('select');

	function show(slug) {
		var set = SETS.filter(function (s) { return s.slug === slug; })[0];
		grid.innerHTML = set ? markup(set) : own;
		grid.scrollLeft = 0;
		grid.dispatchEvent(new Event('scroll')); // счётчик ленты (z-photos.js) пересчитает фото
		select.value = set ? slug : '';
		var url = new URL(location.href);
		if (set) url.searchParams.set('gallery', slug); else url.searchParams.delete('gallery');
		history.replaceState(history.state, '', url);
	}
	select.addEventListener('change', function () { show(select.value); });
	bar.addEventListener('click', function (e) {
		var btn = e.target.closest('[data-step]');
		if (!btn) return;
		var to = (select.selectedIndex + Number(btn.getAttribute('data-step')) + options.length) % options.length;
		show(options[to].slug);
	});
	show(new URLSearchParams(location.search).get('gallery') || '');
})();
