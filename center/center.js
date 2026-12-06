/* ZETTA HOME — Центр интерьерных решений: интерактив блоков страницы (общие модули — в ../shared/js) */

/* Блоки, которые проявляются при прокрутке (shared/js/z-reveal.js). Хиро не включать — у него своё CSS-интро. */
window.Z_REVEAL = {
	selectors: [
		'.z-split-head', '.z-steps', '.z-plaque',
		'.z-journey__step', '.z-gallery',
		'.ctr-include__card',
		'.ctr-place__media', '.ctr-place__info',
		'.ctr-form__intro', '.ctr-form__card',
		'.ctr-before__media', '.ctr-before__item'
	],
	groups: [] // карусели, которые проявляются целиком
};
