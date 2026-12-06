/* ZETTA — общий слой: точечная сетка [data-z-dots]: подсветка следует за курсором */
(function () {
	'use strict';
	var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	/* Точечная сетка (финальный CTA): подсветка следует за курсором */
	document.querySelectorAll('[data-z-dots]').forEach(function (section) {
		if (!window.matchMedia('(hover: hover)').matches) return;
		var cs = getComputedStyle(section);
		var x0 = parseFloat(cs.getPropertyValue('--gx')) / 100 || .72, y0 = parseFloat(cs.getPropertyValue('--gy')) / 100 || .4;
		var target = { x: x0, y: y0 }, cur = { x: x0, y: y0 }, raf = null;
		var k = reduceMotion ? 1 : .18;
		function tick() {
			cur.x += (target.x - cur.x) * k;
			cur.y += (target.y - cur.y) * k;
			section.style.setProperty('--gx', (cur.x * 100).toFixed(2) + '%');
			section.style.setProperty('--gy', (cur.y * 100).toFixed(2) + '%');
			raf = Math.abs(target.x - cur.x) + Math.abs(target.y - cur.y) > .0005 ? requestAnimationFrame(tick) : null;
		}
		var dots = section.querySelector('.z-dots') || section;
		section.addEventListener('pointermove', function (e) {
			var r = dots.getBoundingClientRect(); // координаты — относительно сетки (она может лежать в карточке)
			target.x = (e.clientX - r.left) / r.width;
			target.y = (e.clientY - r.top) / r.height;
			section.classList.add('is-pointer');
			if (!raf) raf = requestAnimationFrame(tick);
		});
		section.addEventListener('pointerleave', function () { section.classList.remove('is-pointer'); });
	});
})();
