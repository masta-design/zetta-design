# shared — общий слой страниц ZETTA

Версия: **82** (2026-12-17, страница интерьера: `z-photos`, `z-estimate`, `z-product`, `z-fold`, заявка на интерьер в боковой форме, товары в избранном отдельно).
Номер версии поднимаем при каждом изменении, которое затрагивает страницы: запись — в `CHANGELOG.md` (новые сверху),
строку «Версия» выше — обновить. Номера `?v=` у файлов в макете не ставим: их добавит Битрикс при вёрстке. Разметка компонентов — `COMPONENTS.md`.

## Подключение

```html
<main class="z-page <страница>"> … </main>

<link rel="stylesheet" href="../shared/tokens.css">
<link rel="stylesheet" href="../shared/base.css">
<link rel="stylesheet" href="../shared/components.css">
<link rel="stylesheet" href="<страница>.css">

<!-- в <head>: прячет блоки ниже первого экрана, пока z-reveal.js не расставит появление -->
<script>(function(d){d.classList.add('z-reveal-pending');setTimeout(function(){d.classList.remove('z-reveal-pending');},3000);})(document.documentElement);</script>

<!-- в конце body: сначала скрипт страницы (задаёт window.Z_REVEAL), потом модули -->
<script src="<страница>.js" defer></script>
<script src="../shared/js/z-choice.js" defer></script>  <!-- если есть выбор ситуации z-choice -->
<script src="../shared/js/z-faq.js" defer></script>     <!-- если есть FAQ -->
<script src="../shared/js/z-video.js" defer></script>   <!-- если есть видео с заставкой -->
<script src="../shared/js/z-loop.js" defer></script>      <!-- если есть зацикленные видео (autoplay loop): кнопка паузы -->
<script src="../shared/js/z-fav.js" defer></script>     <!-- если есть «Избранное» -->
<script src="../shared/js/z-gallery.js" defer></script> <!-- если есть галерея z-gallery -->
<script src="../shared/js/z-form.js" defer></script>      <!-- форма записи z-form и боковая форма z-drawer: на всех страницах, перед ним — z-fav.js -->
<script src="../shared/js/z-paint.js" defer></script>     <!-- если есть аукцион z-auction (покраска стены) -->
<script src="../shared/js/z-filters.js" defer></script>   <!-- если есть фильтры каталога z-filters -->
<script src="../shared/js/z-subnav.js" defer></script>    <!-- если есть разделы-пилюли z-subnav -->
<script src="../shared/js/z-photos.js" defer></script>  <!-- если есть галерея с миниатюрами z-photos: после Fancybox -->
<script src="../shared/js/z-fold.js" defer></script>    <!-- если есть сворачиваемый текст z-fold -->
<script src="../shared/js/z-more.js" defer></script>    <!-- если есть «Показать ещё» без фильтров (data-z-more) -->
<!-- галерея в лайтбоксе [data-z-gallery]: сначала Fancybox (CDN), затем z-gallery.js; в <head> — fancybox.css -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fancyapps/ui@6.1.15/dist/fancybox/fancybox.css">
<script src="https://cdn.jsdelivr.net/npm/@fancyapps/ui@6.1.15/dist/fancybox/fancybox.umd.js" defer></script>
<script src="../shared/js/z-gallery.js" defer></script>
<script src="../shared/js/z-header.js" defer></script>  <!-- шапка сайта: на всех страницах, после z-fav.js и z-form.js -->
<script src="../shared/js/z-reveal.js" defer></script>  <!-- появление при прокрутке, последним -->
```

## Токены (`tokens.css`, на `:root` и `.z-page`; шрифт и цвет текста — только на `.z-page`)

Цвета: `--z-text-strong / medium / weak / invert`, `--z-text-num` (крупные номера), `--z-accent` (оранжевый 70: заливки, иконки, текст от 24 px), `--z-accent-text` (80: акцентный текст мельче 24 px), `--z-accent-strong`, `--z-accent-invert`,
`--z-surface-neutral(-hover)`, `--z-surface-secondary(-hover)`, `--z-surface-island`, `--z-border-weak / default`,
`--z-bg-gray`, `--z-accent-weak`, `--z-success(-weak)`, подложки под фото `--z-media-bg(-cool)`.
Тени и затемнения: `--z-shadow-soft / card / float / raise`, `--z-scrim`, `--z-glass-dark`.
Размеры: `--z-gap` (32/20/16), `--z-section` (96/72/56), `--z-stack` (40, телефон 32 — зазор, когда колонки встают
друг под друга), `--z-card-pad` (32, телефон 24 20 — поля карточек и плашек на ≤1023), `--z-radius` (16, на телефоне 12),
`--z-sticky-top` (81px).
Суперэллипс: радиус — `calc(Rpx * var(--z-rk, 1))`; `--z-rk` и `--z-corner` выставляются сами (`@supports`).
Цвет ссылок — через `--z-a` (перебивает hover шаблона).
Движение: `--z-ease-out` (отклик, ховер с движением), `--z-ease-drawer` (смена состояний и высоты),
`--z-ease-intro` (длинные появления); `--z-dur-press` 140ms (нажатие и закрытие списков шапки), `--z-dur-ui` 200ms, `--z-dur-panel` 300ms.
Перелёт миниатюры в «Избранное» — `--z-ease-fly` и `--z-dur-fly` 650ms, больше нигде.
Своих кривых не заводить, длительности — только токены. Исключение — проявление больших поверхностей (выпадающие списки шапки): `ease`, с `--z-ease-out` они вспыхивают. Ховер с движением (scale, сдвиг) — только в `@media (hover: hover) and (pointer: fine)`,
ховер цвета и фона — в `@media (hover: hover)`; ховер-увеличение выключено при `prefers-reduced-motion`.
Нажатие на кликабельное — `scale` (отдельное свойство, не `transform`): кнопки .97, карточки .98–.99.
Интерфейсные анимации — до 0.3 с; с клавиатуры (стрелки в табах) — без анимации.

## База (`base.css`)

| Класс | Что это |
| --- | --- |
| `z-grid` | сетка 12 колонок с `--z-gap` (на `.container`) |
| `z-section`, `--pt0`, `--pb64`, `--gray` | секция с вертикальными отступами `--z-section` |
| `z-h1`, `z-h2`, `z-h3` | заголовки 60/48/24 (адаптивные), `text-wrap: balance` — ровные строки |
| — | шкала текста: 12/16, 14/20, 16/24, 18/26, 20/28, 24/32; трекинг — в em; насыщенности 400/500/600 |
| `z-text-md`, `z-text-sm`, `z-muted`, `z-accent` | тексты 16/24, 14/20; серый; акцентный цвет |
| `z-eyebrow`, `--accent` | надзаголовок 12px капсом; акцентный — красный |
| `z-heading` | столбик «eyebrow + заголовок» с отступом 16 |
| `z-link` | текстовая ссылка с подчёркиванием |
| `z-visually-hidden` | скрыть, оставив для скринридеров |

## Компоненты (`components.css`) — разметка в `COMPONENTS.md`

| Класс | Что это | JS |
| --- | --- | --- |
| `z-header` | шапка сайта: две строки и выпадающие списки от 1080 px, одна строка и меню на весь экран до 1079 px; разметка одна на все страницы — `header.html`, макет состояний — страница `header` | `z-header.js` |
| `z-project-art` | паспорт ремонта и личный кабинет в «О компании» и «Ремонте» | |
| `z-btns`, `z-btn` | кнопки: `--accent / --secondary / --neutral`, `--lg / --sm`, `--block` | |
| `z-seg` | переключатель-сегменты, 2–4 пункта (главная, Центр) | |
| `z-split-head` | шапка секции: заголовок слева, текст справа | |
| `z-chapter` | метка главы, липнет к верху | |
| `z-plaque` | плашка-CTA | |
| `z-video` | видео с заставкой, по клику полное со звуком | `z-video.js` |
| `z-loop-btn` | кнопка паузы у зацикленного видео без звука, в правом верхнем углу (ставит скрипт) | `z-loop.js` |
| `z-faq` | FAQ: колонка слева залипает, справа аккордеон | `z-faq.js` |
| `z-fav` | «Избранное» — сердце в углу карточки; демо-хранилище `window.zFav` (localStorage, общее для страниц) | `z-fav.js` |
| `z-dots` | точечная сетка (неподвижная, главный тариф Студии) | |
| `z-hero-card` | карточка-ссылка на фото первого экрана, текст необязателен | |
| `z-concept`, `z-palette` | карточка интерьера: фото с «Избранным», палитра, название, подпись, `__price` — цена и площадь (главная, каталог интерьеров) | `z-fav.js` |
| `z-wide` | на `.container`: на всю ширину экрана, не шире 2560 (каталог интерьеров) | |
| `z-row`, `z-row-head` | ряд-превью 5 → 4 → 3 карточки, уже 1024 — лента; шапка ряда с кнопкой «Все…» | |
| `z-cards`, `z-cards-more`, `z-cards-empty` | сетка каталога 5/4/3/2/1 в ряд, «Показать ещё», пустой результат | `z-filters.js` |
| `z-catalog-head`, `z-crumbs`, `z-subnav` | шапка раздела: крошки, разделы-кнопки (ссылки-пилюли), заголовок | `z-subnav.js` |
| `z-filters`, `z-filter`, `z-option`, `z-range`, `z-tag` | фильтры: выпадающие списки с «Применить», метки выбранного, «Сбросить все», шторка на телефоне | `z-filters.js` |
| `z-duo` | две серые плашки рядом: заголовок, текст, кнопка | |
| `z-hero` | хиро: заголовок, текст и кнопки, фото на всю ширину, интро; `<html class="z-intro-short">` — короткое интро (каталог, товары) | |
| `z-steps` | шаги колонками | |
| `z-journey__step` | путь визита (три блока) | |
| `z-gallery` | галерея-мозаика 5 фото, на телефоне лента | `z-gallery.js` |
| `z-choice` | выбор ситуации: карточки-табы | `z-choice.js` |
| `z-ph` | заглушка фото | |
| `z-photos` | галерея интерьера: крупный кадр, миниатюры, планировка, просмотр на весь экран | `z-photos.js`, Fancybox |
| `z-estimate` | смета: сегмент, строки с раскрытием и расчётом, общая стоимость | `z-faq.js` |
| `z-products`, `z-product` | товары и материалы по группам, 5/3/2 в ряд по ширине места; карточка — на базе `z-concept` | `z-fav.js` |
| `z-fold` | сворачиваемый текст: четыре строки и «Развернуть» | `z-fold.js` |
| `z-fav-btn` | «Сохранить в избранное» кнопкой с текстом, на базе `z-btn` | `z-fav.js` |
| `z-cards--3`, `data-z-more` | сетка `z-cards` по три в ряд; «Показать ещё» без фильтров, затем ссылка на раздел | `z-more.js` |
| `z-form-interior` | карточка интерьера в боковой форме вместо блока выбора | `z-form.js` |
| `z-category` | карточка-ссылка: фото, заголовок, текст (главная, «О ZETTA HOME») | |
| `z-speaker` | видео-обращение 4:5 с именем, на базе `z-video` (главная, «О ZETTA HOME») | `z-video.js` |
| `z-fact` | факт-цифра: крупное число и подпись («25+») | |
| `z-form` | форма записи: текст и фото слева, карточка с полями справа (демо); `z-req` — звёздочка обязательного поля, `z-files`/`z-file` — выбранные файлы, `z-check__error` — ошибка согласия | `z-form.js` |
| `z-pick` | панель выбора идей из избранного к заявке: справа на всю высоту, внизу пять мест и кнопка (к `z-form`) | `z-form.js`, `z-fav.js` |
| `z-drawer` | боковая форма записи: выезжает справа на любой странице; разметка одна — `form-drawer.html`, открывает `data-z-form-open` на ссылке или кнопке | `z-form.js`, `z-fav.js` |
| `z-radio` | радио-кружок | |
| `z-chips` | обёртка: `z-radio` внутри — серые пилюли, выбранная тёмная (калькуляторы) | |
| `z-chip` | метка-пилюля 12/16: `--accent / --neutral / --success / --warn / --outline` | |
| `z-checks` | список с галочками, `--plus` — с плюсами | |
| `z-slider` | ползунок площади: значение в рамке + полоса с заливкой (`--fill` задаёт скрипт страницы) | |
| `z-hero__caption` | подпись на фото хиро + `z-hero__media--caption` (затемнение), `z-hero__eyebrow` | |
| `z-story__content`, `z-story__media` | рассказ справа от видео `z-speaker` слева; на секции `z-story` («О ZETTA HOME», «Ремонт») | |
| `z-roles` | роли/этапы с номерами: липкая шапка слева (можно с видео), список справа («О ZETTA HOME», «Ремонт»); `z-roles__head` — и отдельно, как липкий заголовок слева («О ZETTA HOME» system-rows) | |
| `z-points` | пункты с заголовком и пояснением, без маркеров («Ремонт» contract, Студия show) | |
| `z-showcase` | текст слева, демо или иллюстрация справа (главная ЛК, «Ремонт») | |
| `z-auction`, `z-bids` | аукцион: фото покраски с карточкой ЦПР + карточки компаний (главная, «Ремонт») | `z-paint.js` |
| `z-vs` | таблица «Обычно / ZETTA HOME» (главная, «Ремонт») | |
| `z-terms`, `z-prices` | условия слева, доп. услуги с ценами справа (Студия, «Ремонт») | |
| `z-credit` | зачёт стоимости: крупное «50%» и текст (Студия, «Ремонт») | |
| `z-team` | плашка с обводкой: медиа слева, текст справа (Центр, «Ремонт») | |
| `Z_REVEAL` | появление при прокрутке (список блоков задаёт страница) | `z-reveal.js` |

Анимации: `@keyframes z-fade` (проявление), `z-dots-walk`, `z-fav-*`.

## Правила

- Новый компонент сначала делаем в странице (префикс страницы). В `shared` переносим, когда он понадобился второй странице.
- Правка `shared` затрагивает все страницы: после неё сравнить каждую страницу с версией до правки
  (`/_tools/compare.html` превью, см. метод `docs/verify.md`) и посмотреть глазами на 1440 и 360.
- Иконки, которые используют общие стили, лежат в `shared/icons/`.
