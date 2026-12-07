# shared — общий слой страниц ZETTA

Версия: **12** (2026-12-07; «Избранное»: без пульса сердца, зона нажатия 60×60 в углу карточки).
Список изменений — внизу. Номер версии поднимаем при каждом изменении, которое затрагивает страницы.

## Подключение

```html
<main class="z-page <страница>"> … </main>

<link rel="stylesheet" href="../shared/tokens.css?v=2">
<link rel="stylesheet" href="../shared/base.css?v=2">
<link rel="stylesheet" href="../shared/components.css?v=17">
<link rel="stylesheet" href="<страница>.css?v=1">

<!-- в <head>: прячет блоки ниже первого экрана, пока z-reveal.js не расставит появление -->
<script>(function(d){d.classList.add('z-reveal-pending');try{if(sessionStorage.getItem('z-intro'))d.classList.add('z-intro-short');else sessionStorage.setItem('z-intro','1');}catch(e){}setTimeout(function(){d.classList.remove('z-reveal-pending');},3000);})(document.documentElement);</script>

<!-- в конце body: сначала скрипт страницы (задаёт window.Z_REVEAL), потом модули -->
<script src="<страница>.js?v=1" defer></script>
<script src="../shared/js/z-choice.js?v=3" defer></script>  <!-- если есть выбор ситуации z-choice -->
<script src="../shared/js/z-faq.js?v=4" defer></script>     <!-- если есть FAQ -->
<script src="../shared/js/z-video.js?v=1" defer></script>   <!-- если есть видео с заставкой -->
<script src="../shared/js/z-fav.js?v=4" defer></script>     <!-- если есть «Избранное» -->
<script src="../shared/js/z-dots.js?v=1" defer></script>    <!-- если есть точечная сетка -->
<script src="../shared/js/z-gallery.js?v=1" defer></script> <!-- если есть галерея z-gallery -->
<script src="../shared/js/z-reveal.js?v=5" defer></script>  <!-- появление при прокрутке, последним -->
```

## Токены (`tokens.css`, на `.z-page`)

Цвета: `--z-text-strong / medium / weak / invert`, `--z-accent`, `--z-accent-strong`, `--z-accent-invert`,
`--z-surface-neutral(-hover)`, `--z-surface-secondary(-hover)`, `--z-surface-island`, `--z-border-weak / default`,
`--z-bg-gray`. (`--z-footer-bg` пока задаёт главная в своём CSS.)
Размеры: `--z-gap` (32/20/16), `--z-section` (96/72/56), `--z-radius` (16, на телефоне 12), `--z-sticky-top` (97px).
Суперэллипс: радиус — `calc(Rpx * var(--z-rk, 1))`; `--z-rk` и `--z-corner` выставляются сами (`@supports`).
Цвет ссылок — через `--z-a` (перебивает hover шаблона).
Движение: `--z-ease-out` (отклик, ховер с движением), `--z-ease-drawer` (смена состояний и высоты),
`--z-ease-intro` (длинные появления); `--z-dur-press` 140ms, `--z-dur-ui` 200ms, `--z-dur-panel` 300ms.
Своих кривых не заводить. Ховер с движением (scale, сдвиг) — только в `@media (hover: hover) and (pointer: fine)`.
Нажатие на кликабельное — `scale` (отдельное свойство, не `transform`): кнопки .97, карточки .98–.99.
Интерфейсные анимации — до 0.3 с; с клавиатуры (стрелки в табах) — без анимации.

## База (`base.css`)

| Класс | Что это |
| --- | --- |
| `z-grid` | сетка 12 колонок с `--z-gap` (на `.container`) |
| `z-section`, `--pt0`, `--pb64`, `--gray` | секция с вертикальными отступами `--z-section` |
| `z-h1`, `z-h2`, `z-h3` | заголовки 60/48/24 (адаптивные), `text-wrap: balance` — ровные строки |
| `z-text-md`, `z-text-sm`, `z-muted`, `z-accent` | тексты 16/24, 14/20; серый; акцентный цвет |
| `z-eyebrow` | надзаголовок 12px капсом |
| `z-heading` | столбик «eyebrow + заголовок» с отступом 16 |
| `z-link` | текстовая ссылка с подчёркиванием |
| `z-visually-hidden` | скрыть, оставив для скринридеров |

## Компоненты (`components.css`)

**Кнопки:** `z-btns` (`--wrap`) — ряд; `z-btn` + цвет `--accent | --secondary | --neutral` + размер `--lg | --sm`, `--block`.

**Переключатель-сегменты** (равные доли, выбранный — белая плашка с тенью, переезжает между пунктами; 2–4 пункта; ≤767 — 13px, плотнее):
```html
<fieldset class="z-seg">  <!-- или div role="radiogroup" aria-label="…" -->
  <label class="z-seg__item"><input type="radio" name="…" value="a" checked><span>Первый</span></label>
  <label class="z-seg__item"><input type="radio" name="…" value="b"><span>Второй</span></label>
</fieldset>
```
Где: главная (калькулятор, ценовой сегмент), Центр (форма: избранное / дизайн-проект). Что показывать по выбору — JS страницы.

**Шапка секции «заголовок слева, текст справа»:**
```html
<div class="container z-grid">
  <div class="z-split-head">            <!-- --end: заголовок по нижней линии -->
    <div class="z-heading"><p class="z-eyebrow">…</p><h2 class="z-h2">…</h2></div>
    <p class="z-split-head__text z-text-md z-muted">…</p>
  </div>
</div>
```

**Метка главы** (липнет к верху, пока видна глава): обёртка всей главы.
```html
<div class="z-chapter">                  <!-- --spaced, --gray -->
  <div class="z-chapter__sticky" id="ch-…"><div class="container"><div class="z-chapter__bar">
    <span class="z-chapter__num">01</span><span class="z-chapter__name">Идея</span>
  </div></div></div>
  … секции главы …
</div>
```

**Плашка-CTA:**
```html
<section class="z-section z-section--pt0"><div class="container"><div class="z-plaque">
  <div class="z-plaque__title"><p class="z-eyebrow">…</p><h3 class="z-h3">…</h3></div>
  <div class="z-plaque__body"><p class="z-text-md z-muted">…</p><a href="#" class="z-btn z-btn--secondary z-btn--lg">…</a></div>
</div></div></section>
```

**Видео с заставкой** (`js/z-video.js`): беззвучная петля, по клику — полное видео со звуком.
```html
<button type="button" class="z-video" aria-label="Смотреть видео: …" data-z-video="video/full.mp4">
  <video class="z-video__img" src="video/loop.mp4" poster="video/poster.jpg" autoplay muted loop playsinline preload="metadata" aria-hidden="true"></video>
  <span class="z-video-pill"><span class="z-video-pill__icon"><img src="../shared/icons/play-20.svg" alt="" width="20" height="20"></span>Подпись</span>
</button>
```
Пропорции и размеры кнопки задаёт страница.

**FAQ** (`js/z-faq.js`): левая колонка залипает, справа аккордеон; открывать можно несколько вопросов.
```html
<section class="z-section z-section--gray z-faq z-faq--v2"><div class="container z-grid">
  <div class="z-faq__intro"><div class="z-faq__text">
    <div class="z-heading"><p class="z-eyebrow">…</p><h2 class="z-h2">Остались вопросы?</h2></div>
    <p class="z-text-md z-muted">…</p>
  </div></div>
  <div class="z-faq__list z-faq__list--v2" data-z-faq>
    <details class="z-faq__item" open><summary>Вопрос</summary><div class="z-faq__answer">Ответ</div></details>
  </div>
</div></section>
```

**Избранное** (`js/z-fav.js`): `<button type="button" class="z-fav" aria-pressed="false" aria-label="Добавить в избранное" data-z-fav></button>`.
Вид: тёмное полупрозрачное сердце 34 px с белой обводкой, без подложки; зона нажатия — квадрат 60×60 в самом углу, центр сердца в 34 px от угла (иконки `heart-fav-dark / -stroke / -mask`);
отмеченное — красное (проявляется за 0.15 с). Ховер 1.15 (с мышью); при нажатии сердце размер не меняет — откликается только фото.
Отклик карточки — у предка с `data-z-fav-card`: класс `is-saved` (добавление) / `is-unsaved` (снятие); анимацию пишет страница
(keyframes `z-fav-sigh` — «вздох» фото в обоих случаях, `z-fav-glare` — волна только при `is-saved`). Центр волны — 34 px от угла.

**Точечная сетка** (`js/z-dots.js`): секция `data-z-dots`, внутри `<div class="z-dots" aria-hidden="true"></div>`;
центр подсветки — `--gx`, `--gy`, цвет — `--z-dots-color`, яркость — `--z-dots-opacity`.

**Хиро** (v2): заголовок слева, текст и кнопки справа, ниже фото во всю ширину контейнера (620/540/520 px,
на телефоне квадрат до краёв экрана). `z-hero--intro` — появление при загрузке (строки `z-hero__line`, текст, фото).
Что лежит на фото (карточки, CTA) — делает страница. Всё ниже хиро до старта z-reveal скрыто (`.z-reveal-pending`).
```html
<section class="z-hero z-hero--intro"><div class="container">
  <div class="z-hero__head z-grid">
    <h1 class="z-hero__title z-h1"><span class="z-hero__line">…</span><br><span class="z-hero__line">…</span></h1>
    <div class="z-hero__aside"><p class="z-text-md z-muted">…</p><div class="z-btns">…</div></div>
  </div>
  <div class="z-hero__media"><img class="z-hero__img" src="…" alt="…"> … </div>
</div></section>
```

**Шаги колонками** (v2): `<ol class="z-steps">` (4 колонки) или `z-steps z-steps--3`; пункт — `z-steps__item` >
`span.z-steps__num.z-h3` + `div.z-steps__body` > (`z-steps__chapter`) + `z-steps__title.z-h3` + текст.
Заголовок-ссылка — `a.z-steps__title` (подчёркнут). На ≤1023 — 2 колонки, на телефоне — 1.

**Путь визита** (v2): в `z-grid` три блока `div.z-journey__step` (первый — `z-journey__step--1`) >
`p.z-eyebrow.z-journey__stage` + `h3.z-h3` + текст; список — `ol.z-journey__list`; сердечко в тексте — `span.z-journey__heart`.

**Галерея** (v2, `js/z-gallery.js`): мозаика 5 фото (`z-gallery__item--main` + 4), пилюля «Ещё N» `z-gallery__all`;
на телефоне лента со снапом и счётчик `[data-z-gallery-current]`. Корень — `div.z-gallery[data-z-gallery]` > `.z-gallery__track`.

**Выбор ситуации** (v3, «С чего начнём?» главной; `js/z-choice.js`): карточки-табы, открыта всегда одна.
Секция `z-choice`: шапка `z-choice__head` слева (4 колонки) + карточки 2×2 справа; `z-choice--wide` — шапку берём `z-split-head`,
карточки в ряд по 3 на всю ширину.
```html
<section class="z-section z-choice"><div class="container z-grid">
  <div class="z-choice__head"><h2 class="z-h2">…</h2><p class="z-text-md z-muted">…</p></div>
  <div class="z-choice__cards" data-z-choice data-z-choice-animate>
    <div class="z-choice__card is-active">
      <button type="button" class="z-choice__toggle" aria-expanded="true" aria-controls="x-1">
        <span class="z-choice__title"><span class="z-choice__num z-h3">01.</span><span class="z-h3">…</span></span>
        <span class="z-choice__more">Подробнее</span>
      </button>
      <div class="z-choice__body" id="x-1"><div class="z-choice__copy"><p class="z-choice__lead">…</p><p class="z-text-md z-muted">…</p></div><a class="z-btn z-btn--secondary">…</a></div>
    </div> … (у остальных is-active нет, aria-expanded="false", body hidden)
  </div>
</div></section>
```

**Финальный CTA** (v3, с главной): графит футера с тёплым свечением, точечная сетка под курсором (`js/z-dots.js`).
```html
<section class="z-section z-final" data-z-dots><div class="container"><div class="z-final__card z-grid">
  <div class="z-dots" aria-hidden="true"></div>
  <div class="z-final__text"><p class="z-eyebrow">…</p><h2 class="z-final__title">…</h2><p class="z-text-md">…</p></div>
  <div class="z-final__actions"><a class="z-final__btn z-final__btn--primary">… <svg>↗</svg></a><a class="z-final__btn z-final__btn--dark">…</a></div>
</div></div></section>
```

**Заглушка фото** (v3): `<div class="… z-ph" role="img" aria-label="…"><span class="z-ph__label">Фото …</span></div>` — размеры задаёт страница.

**Радио-кружок:** `<label class="z-radio"><input type="radio" name="…"><span class="z-radio__mark"></span>Текст</label>`.

**Появление при прокрутке** (`js/z-reveal.js`): страница перечисляет крупные блоки до подключения модуля:
```js
window.Z_REVEAL = { selectors: ['.page-intro', '.z-split-head', '.z-plaque'], groups: ['.page-carousel'] };
```
`groups` — карусели, которые проявляются целиком. Хиро и первый экран в список не включать.

**Анимации:** `@keyframes z-fade` (проявление), `z-dots-walk`, `z-fav-*`.

## Правила

- Новый компонент сначала делаем в странице (префикс страницы). В `shared` переносим, когда он понадобился второй странице.
- Правка `shared` затрагивает все страницы: после неё сравнить каждую страницу с версией до правки
  (`tools/compare.html`, см. `CLAUDE.md`) и посмотреть глазами на 1440 и 360.
- Иконки, которые используют общие стили, лежат в `shared/icons/`.

## Изменения

- **12** — 2026-12-07. «Избранное»: убран пульс сердца при нажатии (откликается только фото); кнопка — квадрат 60×60
  в правом верхнем углу карточки, сердце на прежнем месте. Подключение: `components.css?v=17`, `z-fav.js?v=4`.
- **11** — 2026-12-07. «Избранное»: вместо белого круга 48 px — тёмное полупрозрачное сердце с белой обводкой (вариант A
  из сравнения на главной). Без кольца; заливка быстро проявляется (без наполнения снизу); пульс и «вздох» фото и при снятии
  (`is-unsaved`). Кнопка без `<img>` внутри. `z-journey__heart` — просто красное сердце 20 px без кружка (главная, Центр).
  Подключение: `components.css?v=16`, `z-fav.js?v=3`.
- **10** — 2026-12-07. Аудит анимаций (все страницы). Токены движения в `tokens.css`. Ховеры с движением —
  только с мышью (`z-video`, `z-video-pill`, `z-final__btn`, галерея, FAQ «+», `z-choice`). Нажатие: `z-choice`
  (свёрнутая карточка), галерея, `z-video`, FAQ «+». Фото галереи при наведении 0.6 с `--z-ease-out`.
  `z-reveal.js`: параметр `media` — крупные фото появляются без расфокуса (блоки с video/canvas — сами).
  Интро хиро: расфокус 8px (было 14 / 12); полное — только при первом заходе за сессию (`html.z-intro-short`,
  новый инлайн-скрипт в `<head>` — заменить на всех страницах). Блик «Избранного» — не из точки.
  Подключение: `tokens.css?v=2`, `components.css?v=15`, `z-reveal.js?v=5`, `z-choice.js?v=3`.
  Доп. (тот же день): `z-choice.js` меряет высоту без учёта сжатия при нажатии (был рывок в конце раскрытия);
  волна «Избранного» — одно движение без «полки» яркости; у `z-seg` отклика на нажатие нет (пробовали,
  пользователь отклонил). Правило: если элемент со `scale` при нажатии меряется скриптом (FLIP), делить высоту на `scale`.

- **9** — 2026-12-07. `z-seg`: белая плашка переезжает к выбранному пункту (0.25 с), только CSS (`:has()`, без него —
  прежняя смена фона). Вид в покое тот же. Затрагивает главную (калькулятор) и Центр. `components.css?v=11`.
- **8** — 2026-12-07. FAQ: открытие вопроса больше не закрывает остальные. Подключение: `z-faq.js?v=4`, `z-reveal.js?v=4`.
- **7** — 2026-12-07. Анимации (все страницы): появление при прокрутке 0.7 с и расфокус 4px (было 1.1 с и 8px);
  FAQ 0.3 / 0.25 с, `z-choice` 0.35 с; кнопки `a/button.z-btn` и `z-final__btn` сжимаются при нажатии (0.97).
  Исправлен сбой FAQ и `z-choice` при быстром повторном клике. Подключение: `components.css?v=9`,
  `z-choice.js` и `z-reveal.js` — `?v=2`, `z-faq.js` — `?v=3`.
- **6** — 2026-12-07. Новый компонент `z-seg` (переключатель-сегменты) — дизайн из формы Центра; главная
  (`home-segment` в калькуляторе) переведена на него: вид поменялся намеренно (отступы 4, серый текст невыбранных, тень у выбранного).
- **5** — 2026-12-07. `z-journey__step`: промежутки между колонками +24px (поля 16 / 8+8 / 16 внутри колонок, ширина
  текста одинаковая); ≤1023 поля сброшены. Затрагивает главную (Интерьерный центр) и Центр (путь визита, «Перед визитом»).
- **4** — 2026-12-07. `text-wrap: balance` у `z-h1/h2/h3` и `z-final__title`: переносы строк в заголовках
  выравниваются по длине, число строк то же. Подключение: `base.css?v=2`, `components.css?v=4`.
- **3** — 2026-12-06. Из главной вынесены «С чего начнём?» (`home-start` → `z-choice`, табы из home.js → `js/z-choice.js`)
  и финальный CTA (`home-final` → `z-final`, `@property --gx/--gy` — тоже сюда); из Центра — заглушка `ctr-ph` → `z-ph`.
  Главная и Центр: compare.html — 0 различий на 1920/1440/1024/768/360 (кроме навигации макета).
- **2** — 2026-12-06. Из главной вынесены хиро (`home-hero` → `z-hero`, интро `z-intro-*`), шаги «Как это работает»
  (`home-steps` → `z-steps`), путь визита (`home-center__step` → `z-journey__step`), галерея (`home-gallery` → `z-gallery`,
  JS → `js/z-gallery.js`). Главная: compare.html — 0 видимых различий на 1920/1440/1024/768/360.
- **1** — 2026-12-06. Первый выпуск: вынесено из главной (`home-*` → `z-*`), главная переведена на общий слой.
