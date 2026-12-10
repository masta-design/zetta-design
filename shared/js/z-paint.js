/* ZETTA — общий слой: покраска стены курсором в аукционе z-auction (data-z-paint на .z-auction__media).
   Разметка — shared/COMPONENTS.md (z-auction). Подключать с defer. */
(function () {
	'use strict';

	var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	/* Покраска стены курсором (аукцион z-auction: главная, «Ремонт»).
	   Две совпадающие картинки — до (img) и после (data-after). На canvas по маске мазков рисуется «после»:
	   где прошёл курсор-валик, стена становится покрашенной. Отпечаток валика генерируется кодом: плотная середина,
	   рваные «сухие» края с зазубринами и пропусками (как граница краски на фото). Валик всегда стоит поперёк
	   движения: ведём влево-вправо — он вертикальный, вверх-вниз — горизонтальный; угол сглаживается.
	   Без курсора (телефон, планшет) стена прокрашивается сама, когда блок появляется на экране.
	   Покраска остаётся; когда блок уходит с экрана, стена снова «грунтуется» для следующего раза. */
	document.querySelectorAll('[data-z-paint]').forEach(function (media) {
		var img = media.querySelector('img');
		var canvas = media.querySelector('canvas');
		if (!img || !canvas || !canvas.getContext) return;
		var ctx = canvas.getContext('2d');
		var mask = document.createElement('canvas');
		var mctx = mask.getContext('2d');
		var rollerLen = 0, dir = { x: 0, y: -1 }; // длина валика, сглаженное направление
		var after = new Image();
		var ready = false, dirty = false, raf = null, last = null, painted = false, inView = false;
		var W = 0, H = 0, dpr = 1, cover = null;
		var hover = window.matchMedia('(hover: hover) and (pointer: fine)');

		function objectPos() {
			var pos = getComputedStyle(img).objectPosition.split(' ');
			return { x: parseFloat(pos[0]) / 100 || .5, y: parseFloat(pos[1]) / 100 || .5 };
		}
		// object-fit: cover — те же координаты, что у img, чтобы «после» совпало пиксель в пиксель
		function computeCover() {
			var iw = after.naturalWidth, ih = after.naturalHeight, op = objectPos();
			var k = Math.max(W / iw, H / ih), dw = iw * k, dh = ih * k;
			cover = { x: (W - dw) * op.x, y: (H - dh) * op.y, w: dw, h: dh };
		}
		// 1D-шум (значения в узлах + сглаживание) — для плавной неровности края вдоль мазка
		function noise1d(n, seed) {
			var pts = [], i;
			for (i = 0; i <= n + 1; i++) pts.push(Math.abs(Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453) % 1);
			return function (t) {
				t = ((t % 1) + 1) % 1;
				var x = t * n, i0 = Math.floor(x), f = x - i0, s = f * f * (3 - 2 * f);
				return pts[i0] * (1 - s) + pts[i0 + 1] * s;
			};
		}
		// 2D-шум пятнами (ячейка ~cell px) — для «сухих» пропусков у края
		function blotches(w, h, cell, seed) {
			var cw = Math.ceil(w / cell) + 2, ch = Math.ceil(h / cell) + 2, g = [];
			for (var i = 0; i < cw * ch; i++) g.push(Math.abs(Math.sin((i + 1) * 91.17 + seed * 17.31) * 43758.5453) % 1);
			return function (x, y) {
				var gx = x / cell, gy = y / cell, x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0;
				fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
				var a = g[y0 * cw + x0], b = g[y0 * cw + x0 + 1], c = g[(y0 + 1) * cw + x0], d = g[(y0 + 1) * cw + x0 + 1];
				return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy;
			};
		}
		// край валика: полоса ширины E, плотная у середины мазка и «сухая» пятнами к наружному краю (x = E)
		function makeEdge(E, T, seed) {
			var c = document.createElement('canvas');
			c.width = E; c.height = T;
			var g = c.getContext('2d'), data = g.createImageData(E, T), d = data.data;
			var n = blotches(E, T, Math.max(3, E * .09), seed);
			for (var y = 0; y < T; y++) for (var x = 0; x < E; x++) {
				var out = x / (E - 1);                         // 0 — внутрь, 1 — наружу
				var keep = n(x, y) > .25 + .75 * out * out;    // чем дальше наружу, тем больше пропусков
				d[(y * E + x) * 4 + 3] = keep ? 255 : 0;
			}
			g.putImageData(data, 0, 0);
			return c;
		}
		var edges = [], edgeW = 0, coreT = 0, travel = 0, wobA = noise1d(24, 3), wobB = noise1d(24, 9);
		// середина отпечатка с «сухими» пропусками — чем меньше краски на валике, тем больше пропусков
		function makeCore(L, T, dry, seed) {
			var c = document.createElement('canvas');
			c.width = L; c.height = T;
			var g = c.getContext('2d'), data = g.createImageData(L, T), d = data.data;
			var n = blotches(L, T, Math.max(3, L * .05), seed);
			for (var y = 0; y < T; y++) for (var x = 0; x < L; x++) d[(y * L + x) * 4 + 3] = n(x, y) > dry ? 255 : 0;
			g.putImageData(data, 0, 0);
			return c;
		}
		var cores = [];
		function makeBrush() {
			rollerLen = Math.max(28, Math.round(H * .135)); // ширина мазка ≈ длина валика на фото (~13.5% высоты кадра)
			coreT = Math.max(6, Math.round(rollerLen * .2));
			edgeW = Math.max(6, Math.round(rollerLen * .14));
			edges = [];
			for (var i = 0; i < 6; i++) edges.push(makeEdge(edgeW, coreT, i + 1));
			// 4 уровня высыхания × 3 варианта шума
			cores = [0, .3, .5, .66].map(function (dry, lvl) {
				var set = [];
				for (var k = 0; k < 3; k++) set.push(makeCore(rollerLen, coreT, dry, 20 + lvl * 3 + k));
				return set;
			});
		}
		function resize() {
			var r = img.getBoundingClientRect();
			if (!r.width) return;
			dpr = Math.min(window.devicePixelRatio || 1, 2);
			W = Math.round(r.width * dpr); H = Math.round(r.height * dpr);
			canvas.width = mask.width = W; canvas.height = mask.height = H;
			canvas.style.width = r.width + 'px'; canvas.style.height = r.height + 'px';
			if (ready) { computeCover(); makeBrush(); }
			painted = false; dirty = true; schedule();
		}
		function render() {
			raf = null;
			if (!ready || !dirty) return;
			dirty = false;
			ctx.globalCompositeOperation = 'source-over';
			ctx.clearRect(0, 0, W, H);
			ctx.drawImage(mask, 0, 0);
			ctx.globalCompositeOperation = 'source-in';
			ctx.drawImage(after, cover.x, cover.y, cover.w, cover.h);
		}
		function schedule() { if (!raf) raf = requestAnimationFrame(render); }

		// отпечаток: сплошная середина + два «сухих» края; положение краёв плавно гуляет вдоль мазка (как у настоящего валика)
		function stamp(x, y) {
			var ang = Math.atan2(dir.y, dir.x) + Math.PI / 2;  // валик поперёк движения
			var half = rollerLen / 2, k = travel / (rollerLen * 6);
			var oa = (wobA(k) - .5) * edgeW * 1.2, ob = (wobB(k) - .5) * edgeW * 1.2;
			var ea = edges[(Math.random() * edges.length) | 0], eb = edges[(Math.random() * edges.length) | 0];
			mctx.save();
			mctx.translate(x, y);
			mctx.rotate(ang);
			// запас краски: плотность и «сухость» отпечатка
			var lvl = load > .7 ? 0 : load > .45 ? 1 : load > .25 ? 2 : 3;
			mctx.globalAlpha = .45 + .55 * load;
			var innerA = -half + edgeW + oa, innerB = half - edgeW + ob;
			if (lvl === 0) { mctx.fillStyle = '#000'; mctx.fillRect(innerA, -coreT / 2, innerB - innerA, coreT); }
			else { var cs = cores[lvl]; mctx.drawImage(cs[(Math.random() * cs.length) | 0], innerA, -coreT / 2, innerB - innerA, coreT); }
			mctx.drawImage(eb, innerB, -coreT / 2);           // край B — наружу по +x
			mctx.scale(-1, 1);
			mctx.drawImage(ea, -innerA, -coreT / 2);          // край A — зеркально, наружу по −x
			mctx.restore();
		}
		// краска на валике: 1 — полный, к концу мазка заканчивается; пауза или отрыв курсора — «набрать» снова
		var load = 1, lastMove = 0, PAINT_LENGTH = 9; // запаса хватает примерно на 9 длин валика
		var axisA = -Math.PI, ROTATE_TAU = .12; // ось движения как удвоенный угол (старт — вертикальное движение); постоянная времени поворота, с
		function strokeTo(x, y) {
			var now = performance.now();
			if (now - lastMove > 600) last = null;        // пауза — новый мазок с полным валиком
			lastMove = now;
			if (!last) { last = { x: x, y: y, t: now }; load = 1; return; }
			var dx = x - last.x, dy = y - last.y, dist = Math.sqrt(dx * dx + dy * dy);
			if (dist < 1) return;
			// Поворот валика сглаживается по времени (~0.35 с до цели), а не по числу событий мыши.
			// Сглаживаем ось движения, а не направление: смена «влево ↔ вправо» не крутит валик на 180°.
			// Ось храним как удвоенный угол 2φ — так противоположные направления совпадают.
			// Поворачиваем по кратчайшей дуге угла (а не смешиванием векторов, которое при развороте на 90° давало рывок).
			var dt = Math.min(now - (last.t || now), 34) / 1000;
			var target = 2 * Math.atan2(dy, dx), k = 1 - Math.exp(-dt / ROTATE_TAU);
			var delta = Math.atan2(Math.sin(target - axisA), Math.cos(target - axisA)); // в (−π, π]
			axisA += delta * k;
			var mov = axisA / 2;
			dir.x = Math.cos(mov); dir.y = Math.sin(mov);
			var step = Math.max(2, coreT * .3), n = Math.ceil(dist / step);
			for (var i = 1; i <= n; i++) {
				travel += dist / n;
				load = Math.max(.08, load - dist / n / (rollerLen * PAINT_LENGTH));
				stamp(last.x + dx * i / n, last.y + dy * i / n);
			}
			last = { x: x, y: y, t: now };
			dirty = true; schedule();
			if (!painted) { painted = true; media.classList.add('is-painted'); }
		}
		function reset() {
			mctx.clearRect(0, 0, W, H);
			painted = false; last = null; dirty = true; schedule();
			media.classList.remove('is-painted');
		}

		// курсор — валик: картинка повёрнута поперёк движения, барабан — в точке курсора
		var roller = media.querySelector('.z-auction__roller');
		var DRUM = { len: 140 / 164, cx: .5, cy: 25 / 212 }; // доля длины барабана от ширины картинки и центр барабана
		var visAng = 0, visT = 0; // угол картинки валика — плавно следует за осью, без перескоков ручки
		function placeRoller(cx, cy) {
			if (!roller) return;
			var w = rollerLen / dpr / DRUM.len;
			// у оси валика два равноправных угла (ang и ang ± π — ручка с одной или другой стороны).
			// Берём тот, что ближе к текущему положению картинки: ручка не перескакивает на другую сторону
			// при смене «влево ↔ вправо». Если ручка ушла вверх (перевёрнута) — плавно доворачиваем её вниз.
			var ang = Math.atan2(dir.y, dir.x) + Math.PI / 2;
			var wrap = function (a) { return Math.atan2(Math.sin(a), Math.cos(a)); };
			var a1 = ang, a2 = ang + Math.PI;
			var target = Math.abs(wrap(a1 - visAng)) <= Math.abs(wrap(a2 - visAng)) ? a1 : a2;
			if (Math.cos(target) < -.35) target += Math.PI;           // ручка вверх — разворачиваем вниз
			var now = performance.now(), dt = Math.min(now - (visT || now), 34) / 1000;
			visT = now;
			visAng += wrap(target - visAng) * (1 - Math.exp(-dt / .14));
			roller.style.width = w + 'px';
			roller.style.transform = 'translate(' + (cx - w * DRUM.cx) + 'px,' + (cy - w * 212 / 164 * DRUM.cy) + 'px) rotate(' + visAng + 'rad)';
		}
		media.addEventListener('pointermove', function (e) {
			if (!ready || e.pointerType === 'touch') return;
			var r = img.getBoundingClientRect();
			var cx = e.clientX - r.left, cy = e.clientY - r.top;
			strokeTo(cx * dpr, cy * dpr);
			placeRoller(cx, cy);
			media.classList.add('is-rolling');
		});
		media.addEventListener('pointerleave', function () { last = null; media.classList.remove('is-rolling'); });

		// без курсора — стена прокрашивается сама: вертикальные проходы валика слева направо
		var autoRaf = null;
		function autoPaint() {
			if (reduceMotion || !ready || painted) return;
			var x0 = W * .04, x1 = W * .76, top = H * .05, bot = H * .84;
			// строго вертикальные проходы (валик горизонтальный) с перекрытием ~30% длины валика; между проходами валик отрывается
			var passes = Math.ceil((x1 - x0) / (rollerLen * .7)) + 1, dur = Math.min(3600, 320 * passes), t0 = null, cur = -1;
			function frame(t) {
				if (!t0) t0 = t;
				var p = Math.min(1, (t - t0) / dur), total = p * passes;
				var i = Math.floor(Math.min(total, passes - .0001)), f = total - i;
				if (i !== cur) { cur = i; last = null; }
				var x = x0 + (x1 - x0) * i / (passes - 1);
				var y = (i % 2 === 0) ? bot - (bot - top) * f : top + (bot - top) * f;
				strokeTo(x, y);
				if (p < 1) autoRaf = requestAnimationFrame(frame); else { autoRaf = null; last = null; }
			}
			last = null; dir.x = 0; dir.y = -1; axisA = -Math.PI;
			autoRaf = requestAnimationFrame(frame);
		}

		function start() {
			if (ready || after.src) return;
			after.onload = function () {
				ready = true; resize();
				if (!hover.matches && inView) autoPaint();
			};
			after.src = media.getAttribute('data-after');
		}

		if ('IntersectionObserver' in window) {
			new IntersectionObserver(function (entries) {
				entries.forEach(function (e) {
					inView = e.isIntersecting;
					if (inView) { start(); if (ready && !hover.matches) autoPaint(); }
					else if (ready && painted) { if (autoRaf) cancelAnimationFrame(autoRaf); autoRaf = null; reset(); }
				});
			}, { threshold: .35 }).observe(media);
		} else start();
		window.addEventListener('resize', function () { if (ready) resize(); });
		if (img.complete) resize(); else img.addEventListener('load', resize);
	});
})();
