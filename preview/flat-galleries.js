/* ZETTA — переключатель примеров галереи на странице квартиры (только для просмотра дизайна; в вёрстку не переносится).
   Меняет только фото и чипы комнат: планировка, стоимость и карточки остаются от квартиры 98,2 м².
   Подключать до shared/js/z-rooms.js: он собирает вкладки из того, что осталось в разметке. Выбранный пример — в адресе: ?gallery=<slug> */
(function () {
	'use strict';
	/* rooms — сколько фото оставить у комнаты; комнаты, которых нет в списке, убираем */
	var SETS = [
		{ slug: '', title: '7 помещений, 36 фото' },
		{ slug: 'one', title: '7 помещений, по одному фото', rooms: { kitchen: 1, bedroom: 1, kids: 1, cabinet: 1, wardrobe: 1, hall: 1, bath: 1 } },
		{ slug: 'mixed', title: '4 помещения: 9, 1, 3 и 1 фото', rooms: { kitchen: 9, bedroom: 1, hall: 3, bath: 1 } },
		{ slug: 'three', title: '3 помещения, по одному фото', rooms: { kitchen: 1, bedroom: 1, bath: 1 } }
	];

	var root = document.querySelector('[data-z-rooms]');
	if (!root) return;
	var slug = new URLSearchParams(location.search).get('gallery') || '';
	var index = Math.max(0, SETS.findIndex(function (s) { return s.slug === slug; }));
	var rooms = SETS[index].rooms;

	if (rooms) {
		var left = Object.assign({}, rooms);
		root.querySelectorAll('.z-photos__item').forEach(function (item) {
			var room = item.getAttribute('data-z-room');
			if (left[room] > 0) left[room] -= 1; else item.remove();
		});
		root.querySelectorAll('[data-z-rooms-nav] input').forEach(function (input) {
			if (input.value && !rooms[input.value]) input.parentNode.remove();
		});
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
		'<select aria-label="Пример галереи">' + SETS.map(function (s, i) {
			return '<option value="' + s.slug + '"' + (i === index ? ' selected' : '') + '>' + s.title + '</option>';
		}).join('') + '</select>' +
		'<button type="button" aria-label="Следующий пример" data-step="1">→</button>';
	document.body.appendChild(bar);

	function go(to) {
		var url = new URL(location.href);
		url.hash = '';
		if (to) url.searchParams.set('gallery', to); else url.searchParams.delete('gallery');
		location.href = url;
	}
	bar.querySelector('select').addEventListener('change', function (e) { go(e.target.value); });
	bar.addEventListener('click', function (e) {
		var btn = e.target.closest('[data-step]');
		if (btn) go(SETS[(index + Number(btn.getAttribute('data-step')) + SETS.length) % SETS.length].slug);
	});
})();
