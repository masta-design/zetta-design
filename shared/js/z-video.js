/* ZETTA — общий слой: видео с заставкой [data-z-video="полное.mp4"]: петля → по клику полное видео со звуком */
(function () {
	'use strict';
	var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	/* Видео с заставкой (v2): пока не нажали play — беззвучная петля; по клику — полное видео со звуком и управлением.
	   Возврат к петле: когда видео досмотрели до конца или оно стоит на паузе 10 с без действий пользователя. */
	document.querySelectorAll('[data-z-video]').forEach(function (btn) {
		var teaser = btn.querySelector('video');
		var IDLE_MS = 10000;
		// беззвучная петля не нужна тем, кто просит меньше движения
		if (teaser && reduceMotion) { teaser.removeAttribute('autoplay'); teaser.pause(); }

		btn.addEventListener('click', function () {
			if (teaser) teaser.pause(); // петля не крутится в фоне, пока смотрят полное видео
			var box = document.createElement('div');
			box.className = btn.className + ' is-playing';
			var full = document.createElement('video');
			full.className = 'z-video__img';
			full.src = btn.getAttribute('data-z-video');
			if (teaser && teaser.poster) full.poster = teaser.poster;
			full.controls = true;
			full.playsInline = true;
			full.autoplay = true;
			full.setAttribute('aria-label', btn.getAttribute('aria-label').replace('Смотреть видео: ', ''));
			box.appendChild(full);
			btn.replaceWith(box);
			btn.dispatchEvent(new CustomEvent('z-video-open'));  // z-loop.js прячет кнопку паузы
			var p = full.play();
			if (p && p.catch) p.catch(function () {}); // браузер может не дать стартовать со звуком — останутся кнопки управления
			full.focus();

			var idle = null;
			function stopIdle() { clearTimeout(idle); idle = null; }
			// пауза — ждём 10 с; любое действие с видео (перемотка, громкость, клик, клавиши) начинает отсчёт заново
			function armIdle() { stopIdle(); if (full.paused && !full.ended) idle = setTimeout(restore, IDLE_MS); }

			function restore() {
				stopIdle();
				var hadFocus = box.contains(document.activeElement); // фокус был в плеере — вернём его на заставку
				full.pause();
				full.removeAttribute('src'); // освобождаем полное видео — браузер перестаёт его докачивать
				full.load();
				box.replaceWith(btn);
				btn.classList.add('is-returning'); // мягкое проявление заставки
				setTimeout(function () { btn.classList.remove('is-returning'); }, 700);
				if (hadFocus) btn.focus({ preventScroll: true });
				btn.dispatchEvent(new CustomEvent('z-video-close'));
				if (teaser && !reduceMotion && !('zLoopPaused' in teaser.dataset)) {  // остановленную пользователем заставку не запускаем
					teaser.currentTime = 0;
					var tp = teaser.play();
					if (tp && tp.catch) tp.catch(function () {});
				}
			}

			full.addEventListener('ended', restore);
			full.addEventListener('pause', armIdle);
			full.addEventListener('play', stopIdle);
			['seeked', 'volumechange', 'ratechange'].forEach(function (ev) { full.addEventListener(ev, armIdle); });
			['pointerdown', 'pointermove', 'keydown', 'wheel'].forEach(function (ev) {
				box.addEventListener(ev, armIdle, { passive: true });
			});
		});
	});
})();
