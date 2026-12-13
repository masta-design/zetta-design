/* ZETTA — общий слой: кнопка паузы у зацикленных видео без звука (video[autoplay][loop]), v38.
   Кнопка — стеклянный кружок в правом верхнем углу видео (у заставки z-video — в углу кнопки-заставки).
   Ставится соседом видео (или заставки z-video), положение считается от размеров видео.
   Пока смотрят полное видео z-video, кнопка скрыта. Остановленное пользователем видео заставка не перезапускает. */
(function () {
	'use strict';
	var GAP = 12;

	document.querySelectorAll('video[autoplay][loop]').forEach(function (video) {
		var host = video.closest('.z-video') || video;
		var parent = host.parentElement;
		if (!parent) return;
		if (getComputedStyle(parent).position === 'static') parent.style.position = 'relative';

		var btn = document.createElement('button');
		btn.type = 'button';
		btn.className = 'z-loop-btn';
		host.after(btn);

		function sync() {
			var paused = video.paused;
			btn.classList.toggle('is-paused', paused);
			btn.setAttribute('aria-label', paused ? 'Включить видео' : 'Остановить видео');
		}
		/* правый верхний угол видео: по раскладке (offset*), без учёта анимаций появления и нажатия */
		function place() {
			if (!host.isConnected || host.offsetParent !== parent) return;
			btn.style.top = (host.offsetTop + GAP) + 'px';
			btn.style.left = (host.offsetLeft + host.offsetWidth - GAP - btn.offsetWidth) + 'px';
		}

		btn.addEventListener('click', function () {
			if (video.paused) {
				delete video.dataset.zLoopPaused;
				var pr = video.play();
				if (pr && pr.catch) pr.catch(function () {});
			} else {
				video.dataset.zLoopPaused = '';  // z-video.js не перезапустит заставку
				video.pause();
			}
		});
		video.addEventListener('play', sync);
		video.addEventListener('pause', sync);
		/* полное видео z-video: заставка заменена плеером — кнопку прячем, при возврате показываем */
		host.addEventListener('z-video-open', function () { btn.hidden = true; });
		host.addEventListener('z-video-close', function () { btn.hidden = false; sync(); place(); });

		sync();
		place();
		if (window.ResizeObserver) new ResizeObserver(place).observe(host);
		window.addEventListener('resize', place);
		window.addEventListener('load', place);
	});
})();
