# shared — разметка компонентов

Каталог и подключение — `README.md`. Нужен компонент — найти его здесь по имени (`grep -n "z-faq"`)
и читать только его кусок.

**Шапка сайта** `z-header` (`js/z-header.js`): разметка целиком — `header.html`, здесь только то, что меняет сервер. Шапка — прямой потомок `body`.
- Текущий раздел: `aria-current="page"` — открыта сама страница, `aria-current="true"` — её подраздел. Ставить и в главном меню, и в списках, и в мобильном меню. Внешне не отмечается (v58), атрибут — для программ чтения с экрана.
- Ширины: две строки от 1080 px. Пункты, которым не хватило места, скрипт переносит с конца меню в «Ещё» (`li[data-z-header-rest]`, в разметке пустой и `hidden`, стоит последним); пункты с выпадающим списком остаются в строке. Порог 1079 записан и в `components.css`, и в `z-header.js`.
- Главная: логотип — `span` с тем же классом и `data-z-header-logo` вместо ссылки, плюс `role="img"` и `aria-label="ZETTA HOME"`.
- Кабинет: вывести один из двух блоков — `data-z-account="guest"` (кнопка входа) или `"user"` (меню); в макете оба, лишний скрыт `hidden`.
- Вход: кнопки `data-z-login` шлют событие `z-header-login` — по нему открыть окно `chelbit-auth`.
- Счётчики: `zHeader.setCount('favorite' | 'cart', число)`. Ноль прячет кружок, больше 99 — «99+», подпись для чтения с экрана меняется сама. Не ноль — на ссылке класс `is-on`, иконка залита; сервер может вывести его сразу. Записывать число прямо в `data-counter-text` после загрузки нельзя: кружок не покажется.
- Каталог: раздел — `li[data-z-cat]` с карточкой `z-header__card`, в мобильном меню — `a.z-header__card[data-z-cat-mobile]`. Разделов сколько угодно, подразделы не выводятся. Картинка — 16:9, от 800 px по ширине; нет её — пустой `z-header__card-media`. В мобильном меню — ещё версия 560 px в `srcset`. Ссылка на другой сайт — последнее слово названия в `span.z-header__out`: рядом с ним встанет угловая стрелка.
- «К содержанию» (`z-header__skip`) — первая ссылка шапки, видна только с клавиатуры. На каждой странице, и на старых страницах сайта тоже, основному блоку нужен `id="z-content" tabindex="-1"`.
- Мобильное меню — два экрана `z-header__screen`: пункты и каталог. `data-z-header-catalog` открывает каталог, `data-z-header-back` возвращает.
- «Записаться в Центр» и «Есть свой дизайн-проект?» открывают боковую форму: `data-z-form-open` (см. «Боковая форма записи»). `href` на форму Центра остаётся запасным. Форма заменяет окно записи сайта. `data-visit-keep` на шапке и на кнопках «Записаться в Центр» нужен, пока на сайте подключён `visit-lead.js`: он перехватывает кнопки с таким текстом.

Где: все страницы.

**Кнопки:** `z-btns` — ряд с автоматическим переносом без сжатия кнопок, модификатор `--wrap` больше не требуется; `z-btn` + цвет `--accent | --secondary | --neutral` + размер `--lg | --sm`, `--block`.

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
Пропорции и размеры кнопки задаёт страница. Кнопку паузы у зацикленного видео (`video[autoplay][loop]`, и у заставки, и у обычного) ставит `js/z-loop.js` — `button.z-loop-btn` в правом верхнем углу; разметки не нужно.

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
Вид: тёмное полупрозрачное сердце 34 px с белой обводкой, без подложки; зона нажатия — квадрат 60×60 в самом углу, центр сердца в 34 px от угла (иконки `heart-fav-dark / -stroke / -mask`); в карточке товара уже 240 px — сердце 26 px, зона 48×48;
отмеченное — красное (проявляется за 0.15 с). Ховер 1.15 (с мышью); при нажатии сердце размер не меняет — откликается только фото.
Отклик карточки — у предка с `data-z-fav-card`: класс `is-saved` (добавление) / `is-unsaved` (снятие); анимацию пишет страница
(keyframes `z-fav-sigh` — «вздох» фото в обоих случаях, `z-fav-glare` — волна только при `is-saved`). Центр волны — 34 px от угла.
Демо-хранилище (v34): `window.zFav.list() / has(id) / set(item, on)`, запись `{ id, title, sub, img }` из карточки `z-concept`
(id — название и подпись), localStorage `zetta-fav-demo`; при изменении — событие `z-fav-change` на `document`. На сайте — система избранного сайта.
Полёт в шапку (v74): при добавлении копия фото (`.z-fav-fly`, в `body`) летит по дуге к видимой иконке `[data-z-header-counter="favorite"]`; у цели — событие `z-fav-land`,
`z-header.js` увеличивает число и ставит иконке `is-caught` (сердце и число подпрыгивают). `zFav.pending()` — сколько ещё летит. Сняли во время полёта — полёт отменяется.
При снятии полёта нет; при `prefers-reduced-motion` или без шапки число меняется сразу. На сайте: если сервер не сохранил, вернуть сердце и число; плашку шаблона `#favorite_action` отключить.

**Точечная сетка** (без скрипта; `js/z-dots.js` удалён в v43): секция `data-z-dots`, внутри `<div class="z-dots" aria-hidden="true"></div>`;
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
`span.z-steps__num.z-h3` + `div.z-steps__body` > (`span.z-eyebrow.z-eyebrow--accent`) + `z-steps__title.z-h3` + текст.
Заголовок-ссылка — `a.z-steps__title` (подчёркнут). На ≤1023 — 2 колонки, на телефоне — 1.

**Путь визита** (v2): в `z-grid` три блока `div.z-journey__step` (первый — `z-journey__step--1`) >
`p.z-eyebrow.z-journey__stage` + `h3.z-h3` + текст; список — `ol.z-journey__list`; сердечко в тексте — `span.z-journey__heart`.

**Галерея** (v2, `js/z-gallery.js`): мозаика 5 фото (`z-gallery__item--main` + 4), пилюля «Ещё N» `z-gallery__all`;
на телефоне лента со снапом и счётчик `[data-z-gallery-current]`. Корень — `div.z-gallery[data-z-gallery]` > `.z-gallery__track`.
Лайтбокс: в `data-z-gallery` корня — список `картинка | подпись; …`, у фото и кнопки — `data-z-gallery-index` (с какого снимка открыть);
фото сверх пяти — `z-gallery__item--more`.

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

**Заглушка фото** (v3): `<div class="… z-ph" role="img" aria-label="…"><span class="z-ph__label">Фото …</span></div>` — размеры задаёт страница.

**Карточка-ссылка** (v13, кликабельна целиком; высота фото — `.z-category__media { height }` на странице, по умолчанию 400px):
```html
<a href="…" class="z-category">
  <span class="z-category__media"><img src="…" alt="" width="…" height="…" loading="lazy"></span>
  <span class="z-category__title z-h3">…</span>
  <span class="z-text-sm z-muted">…</span>
</a>
```

**Видео-обращение** (v13, `js/z-video.js`; ширину задаёт страница, пропорция 4:5):
```html
<button type="button" class="z-video z-speaker" aria-label="Смотреть видео: …" data-z-video="….mp4">
  <video class="z-video__img z-speaker__img" src="…-loop.mp4" poster="…" width="720" height="1280" autoplay muted loop playsinline preload="metadata" aria-hidden="true"></video>
  <span class="z-speaker__overlay">
    <span class="z-video-pill z-speaker__pill"><span class="z-video-pill__icon"><img src="../shared/icons/play-20.svg" alt="" width="20" height="20"></span>Смотреть обращение</span>
    </span>
</button>
<div class="z-story__caption"><p class="z-speaker__name">Имя</p><p class="z-text-sm z-muted">Должность</p></div>
```

**Факт-цифра** (v13): `<p class="z-fact"><span class="z-fact__value">25<span class="z-accent">+</span></span><span class="z-fact__text">лет опыта …</span></p>`

**Форма записи** (v13, демо, `js/z-form.js`; полная разметка — секция `form` в `center/index.html`):
```html
<section data-section="form" class="z-section z-section--gray z-form" id="…">
  <div class="container z-grid">
    <div class="z-form__intro"> заголовок, блоки z-form__block, фото z-form__img </div>
    <div class="z-form__card" data-z-form-card>
      <form class="z-form__fields" novalidate data-z-form> z-form__head, z-field, z-input, z-seg [data-z-form-seg],
        z-form-fav / z-upload [data-z-form-panel], z-check, кнопка </form>
      <div class="z-form-done" data-z-form-done hidden tabindex="-1"> … <button data-z-form-again>…</button></div>
      <dialog class="z-pick" data-z-pick> … </dialog>  <!-- панель выбора идей, см. ниже -->
    </div>
  </div>
</section>
```

**Боковая форма записи** `z-drawer` (`js/z-form.js`; разметка целиком — `form-drawer.html`, один раз на страницу, прямой потомок `body`):
```html
<a href="../center/#ctr-form" aria-haspopup="dialog" data-z-form-open>Записаться</a>                          <!-- выбрано «Избранное» -->
<a href="../center/?attach=project#ctr-form" aria-haspopup="dialog" data-z-form-open="project">Есть проект</a> <!-- выбран «Дизайн-проект» -->
```
- Из кода: `zForm.open('project')`. `href` срабатывает без скрипта и в новой вкладке; у кнопки `button` он не нужен.
- Введённое после закрытия остаётся; после отправки следующая форма чистая.
- `data-z-form-pick="project"` — другое: выбирает пункт в форме на самой странице, к которой ведёт якорь.

**Обязательное поле и файлы в форме** (`js/z-form.js`):
- звёздочка в подписи: `<span class="z-field__label">Имя<span class="z-req" aria-hidden="true">*</span></span>`;
- список выбранных файлов под `z-upload`: `<ul class="z-files" data-z-form-files hidden></ul>` — пункты `li.z-file`
  (`z-file__icon` с расширением, `z-file__body` > `z-file__name` + `z-file__size`, кнопка `z-file__remove`) строит скрипт;
  файл больше лимита — `.z-file.is-too-big` (рамка и размер акцентом);
- текст ошибки согласия `span.z-check__error` скрипт ставит сам сразу после `.z-check`.

**Короткое интро** (каталог и товары, где ходят часто): `<html class="z-intro-short">` — вместо полной постановки хиро
только короткое проявление.

**Избранное в форме и панель выбора идей** (v34, `js/z-form.js` + `js/z-fav.js`; полная разметка — секция `form` в `home/index.html`).
Зона избранного:
```html
<div class="z-form-fav z-field--wide" data-z-form-panel="fav" data-z-pick-field>
  <a href="…каталог…" class="z-btn z-btn--neutral" data-z-pick-empty>Выбрать идеи</a>          <!-- избранное пустое -->
  <button type="button" class="z-btn z-btn--neutral" data-z-pick-open data-z-pick-start hidden>…Выбрать из избранного</button>
  <p class="z-form-fav__note z-text-sm z-muted" data-z-pick-note>Можно записаться без…</p>            <!-- скрыта, когда выбраны -->
  <div class="z-form-fav__chosen" data-z-pick-chosen hidden>                                   <!-- выбраны 1–5 -->
    <ul class="z-form-fav__list" data-z-pick-list>
      <li class="z-form-fav__item" title="…"><span class="z-form-fav__media"><img …></span>
        <span class="z-form-fav__title">…</span><span class="z-form-fav__sub">…</span><button class="z-form-fav__remove" data-id aria-label="Убрать «…»"></button><input type="hidden" name="fav[]" value="id"></li>
    </ul>
    <div class="z-form-fav__bar"><button type="button" class="z-btn z-btn--neutral z-btn--sm" data-z-pick-open>Изменить выбор</button>
      <span class="z-text-sm z-muted" data-z-pick-count>Выбрано N из 5</span></div>
  </div>
</div>
```
Панель — `<dialog class="z-pick" data-z-pick>`: `z-pick__head` (заголовок `#z-pick-title`, `[data-z-pick-total]`, `z-pick__close`),
`ul.z-pick__list[data-z-pick-cards]`, `z-pick__foot` (`div.z-pick__summary` с `ol.z-pick__slots` и `p.z-pick__hint` (`__status`, `__note`), кнопка `button.z-btn.z-btn--accent.z-pick__done[data-z-pick-done]`).
Зона `z-form-fav` — сплошная обводка без заливки; выбранные — фото 72 px слева, название и подпись справа, в зоне от 640 px — в две колонки. Панель: карточки в две колонки; пустое избранное — `li.z-pick__empty` с ссылкой в каталог (рисует скрипт); крестик закрытия — «Закрыть без изменений».
Карточку рисует скрипт: `<button class="z-pick-card" aria-pressed data-id> <span class="z-pick-card__media"><img><span class="z-pick-card__mark"></span></span>
<span class="z-pick-card__title"> <span class="z-pick-card__sub"></button>`; при пяти выбранных у остальных `aria-disabled="true"`.
Место внизу: `li.z-pick__slot` (пусто) / `.is-filled > button.z-pick__slot-btn > img + .z-pick__remove` (кружок-крестик, виден всегда). Карточка без номеров: плюс / галочка. Открыта — на `<html>` класс `z-pick-lock` и `--z-sbw` (ширина полосы прокрутки).

**Радио-кружок:** `<label class="z-radio"><input type="radio" name="…"><span class="z-radio__mark"></span>Текст</label>`.

**Появление при прокрутке** (`js/z-reveal.js`): страница перечисляет крупные блоки до подключения модуля:
```js
window.Z_REVEAL = { selectors: ['.page-intro', '.z-split-head', '.z-plaque'], groups: ['.page-carousel'] };
```
`groups` — карусели, которые проявляются целиком. Хиро и первый экран в список не включать.

**Анимации:** `@keyframes z-fade` (проявление), `z-dots-walk`, `z-fav-*`.

## v19 — компоненты из аудита консистентности

**Ползунок площади** `z-slider`: `div.z-slider-wrap` > `div.z-slider-wrap__head` (подпись + `label.z-slider__value` >
`input.z-slider__input[type=number]` + `span` «м²») + `div.z-slider` > `span.z-slider__fill` + `input.z-slider__range[type=range]`.
Заливка — `--fill` на обёртке, синхронизация полей и класс `is-dragging` — скрипт страницы (`home.js`, `studio.js`).

**Список с галочками** `ul.z-checks` > `li`; `z-checks--plus` — плюсы. Иконки — `shared/icons/check-list.svg`, `plus-list.svg`.

**Подпись на фото хиро**: `p.z-eyebrow.z-hero__eyebrow` над заголовком; `div.z-hero__media.z-hero__media--caption` >
видео/фото + `div.z-hero__caption` > `p.z-hero__caption-title.z-h3` + `p.z-hero__caption-note`.

Карточка-ссылка поверх фото. Расположение задаёт страница. Подзаголовок `z-hero-card__text` можно опустить. Список `ul.z-hero-cards > li` внутри `.z-hero--intro` включает поочерёдное появление. Модификатор `z-hero-card--translucent` делает белую карточку полупрозрачной на ширине от 768 px.

```html
<a class="z-hero-card" href="#section">
  <span class="z-hero-card__title">Заголовок</span>
  <span class="z-hero-card__text">Подзаголовок</span>
  <span class="z-hero-card__icon" aria-hidden="true"></span>
</a>
```

**Метка** `span.z-chip.z-chip--accent|--neutral|--success|--warn|--outline` (внутри можно иконку, зазор 6).
**Радио-чипы**: класс `z-chips` на форме/группе — все `z-radio` внутри становятся пилюлями.
**Надзаголовок акцентный**: `z-eyebrow z-eyebrow--accent`. **Рассказ рядом с видео**: `div.z-story__content` (колонки 7–12).

## v20 — блоки для страницы «Ремонт»

**Видео слева от рассказа** (`z-story`): на секции класс `z-story` (адаптив); в `.container.z-grid` —
`div.z-story__media` > `button.z-video.z-speaker` + `p.z-story__caption.z-text-sm.z-muted`, затем `div.z-story__content`.
Пример — «О ZETTA HOME» why, «Ремонт» contract.

**Роли / этапы с номерами** (`z-roles`): на секции `z-roles`; `div.z-roles__head` (липкий) > `div.z-heading` + `p` текст
[+ `div.z-roles__media` > `z-speaker` + `p.z-roles__caption` — видео 320 px]; `ol.z-roles__list` > `li.z-role` >
`span.z-role__num.z-h3` «01.» + `div.z-role__body` > [`p.z-eyebrow.z-eyebrow--accent`] + `h3.z-h3` + `p` [+ ссылка].
Пример — «О ZETTA HOME» roles, «Ремонт» prep и pay.
`div.z-roles__head` можно ставить и без секции `z-roles` — липкий заголовок слева в колонках 1–5 («О ZETTA HOME» system-rows).

**Пункты с заголовком и пояснением** (`z-points`): `ul.z-points` > `li.z-points__item` > `span.z-points__title` + `span.z-text-sm.z-muted`. Сверху отступ 8 px; если под списком что-то есть — отступ снизу задаёт страница. Пример — «Ремонт» contract, Студия show.

**Текст и демо рядом** (`z-showcase`): `div.container.z-grid.z-showcase` (или `z-grid` внутри обёртки) >
`div.z-showcase__text` > `div.z-heading` + `div.z-showcase__body` (зазор 32) и `figure.z-showcase__media` (демо, подпись
`figcaption` по центру). Пример — главная manage, «Ремонт» cpr и wiki.

**Аукцион подрядчиков** (`z-auction` на секции; `js/z-paint.js`): после `z-split-head` —
```html
<div class="z-auction__media" data-z-paint data-after="../shared/media/paint-after.jpg">
  <img class="z-auction__img" src="../shared/media/paint-before.jpg" alt="…">
  <canvas class="z-auction__paint" aria-hidden="true"></canvas>
  <img class="z-auction__roller" src="../shared/media/paint-roller.webp" alt="" aria-hidden="true" width="164" height="212">
  <a href="#…" class="z-auction__passport"><span class="z-auction__passport-title">…</span>
    <span class="z-auction__passport-sub">…</span><span class="z-auction__passport-icon" aria-hidden="true"></span></a>
</div>
<div class="z-auction__offers">
  <div class="z-auction__offers-head"><h3 class="z-h3">…</h3><p class="z-text-md z-muted">…</p></div>
  <div class="z-bids"><ul class="z-bids__list">
    <li class="z-bid z-bid--active"><p class="z-bid__name"><span class="z-bid__radio" aria-hidden="true"></span>«…»</p>
      <dl class="z-bid__info"><div><dt>…</dt><dd>…</dd></div>…</dl>
      <span class="z-btn z-btn--accent z-btn--sm z-bid__btn" aria-hidden="true">…</span></li> …
  </ul></div>
</div>
```
Карточки — статичное демо: 3 колонки + обрезанный второй ряд под градиентом; ≤1023 — лента со снапом.

**Таблица «Обычно / ZETTA HOME»** (`z-vs`, role="table"): `div.z-vs__row.z-vs__row--head` (пустая `z-vs__label`, `z-vs__self` >
`span.z-h3` «Обычно», `z-vs__zetta` > `img.z-vs__logo` `shared/icons/logo-zetta-home-dark.svg`), затем строки
`div.z-vs__row` > `span.z-vs__label` + `p.z-vs__self` + `p.z-vs__zetta`. Пример — главная repair, «Ремонт» compare.

**Условия и доп. услуги** (`z-terms`, секция серая): `div.z-terms__head` > `h2.z-h2` + `p.z-text-md.z-muted` … [+ `z-btn`];
`div.z-terms__extra` > [`h3.z-h3`] + `ul.z-prices` > `li.z-prices__row` > `span` название [+ `span.z-text-sm.z-muted` пояснение]
+ `span.z-prices__price` цена [+ `span.z-text-sm.z-muted` минимум]. Пример — Студия terms, «Ремонт» services.

**Зачёт стоимости «50%»** (`z-credit`, в `z-grid`): `div.z-credit` > `p.z-credit__value` `50<span>%</span>` (aria-hidden)
+ `div.z-credit__text` > `h3.z-h3` + `p`. Отступ сверху — страница. Пример — Студия plans, «Ремонт» offset.

**Команда в плашке** (`z-team`): `div.z-plaque.z-team` > `video|img.z-team__media` (4:3) + `div.z-plaque__body` >
[`div.z-team__head`] + `div.z-team__item` > `p|h3.z-team__title` + `p`. Слева можно своё медиа (колонки 1–5).
Пример — Центр team, «Ремонт» team (фото с подписью).

## v23 — каталог интерьеров

**Карточка интерьера** `z-concept` (из главной; `js/z-fav.js`): вся карточка — ссылка (через `__title a`), сердце не перехватывается.
```html
<article data-z-fav-card class="z-concept" data-room="Кухня" data-style="Минимализм" data-palette="sand">  <!-- data-* нужны фильтрам -->
  <div class="z-concept__media"><img class="z-concept__img" src="…" alt="…" loading="lazy"><button type="button" class="z-fav" aria-pressed="false" aria-label="Добавить в избранное" data-z-fav></button></div>
  <div class="z-concept__info">
    <div class="z-concept__text"><h3 class="z-concept__title"><a href="#">Название</a></h3><p class="z-text-sm z-muted">Комната, стиль, 14,96 м²</p>
      <p class="z-concept__price">от <b>263 198 ₽</b>, <span>базовый бюджет</span></p></div>  <!-- у идеи — категории её вариантов: «Базовый и оптимальный бюджет», все три — «Любой бюджет»; вариантов нет — не выводить -->
    <ul class="z-palette z-concept__palette" aria-label="Палитра: Песочный минимализм"><li style="--c:#e1dbce"></li>…</ul>
  </div>
</article>
```
Метраж в подписи — добавить `data-z-fav-sub="Комната, стиль"` на карточку: по названию и этой подписи избранное узнаёт интерьер на разных страницах.

**Первый экран интерьера** `z-interior` (`js/z-interior.js`; примеры — `estimates-item` со сметой и планировкой, `ideas-item` без них):
```html
<section class="z-interior"><div class="container z-wide">
  <nav …><ol class="z-crumbs">…</ol></nav>
  <div class="z-interior__grid" data-z-interior data-z-fav-card …>
    <div class="z-interior__media"> z-photos </div>
    <div class="z-interior__info">
      <h1 class="z-interior__title">…</h1>
      <div class="z-interior__passport"><dl class="z-specs"><div><dt>Стиль</dt><dd>…</dd></div></dl><a class="z-plan z-plan--card" …><span class="z-plan__media"><img …></span><span class="z-plan__label">Планировка</span></a></div>   <!-- нет планировки — z-plan не выводить -->
      <div class="z-fold" data-z-fold>…</div>
      <div class="z-estimate">…</div>   <!-- нет сметы — не выводить -->
      <div class="z-interior__actions"> две кнопки </div>
    </div>
  </div>
</div></section>
```
**Галерея из колонок** `z-photos` (`js/z-photos.js`, до него — Fancybox; пример целиком — страница `estimates-item`):
```html
<div class="z-photos" data-z-photos>
  <div class="z-photos__grid" role="group" aria-label="Фото интерьера">
    <a class="z-photos__item" href="полное.webp" style="--w:1200;--h:896" data-z-photos-thumb="мини-160.webp"><img src="…" alt="…" width="1200" height="896"></a> …   <!-- первое — главное -->
    <a class="z-photos__item" …><img …><span class="z-gallery__all z-photos__more"><svg …></svg>Ещё 3</span></a>   <!-- 4-й кадр, если фото больше 4; так же 6-й, если больше 6 -->
  </div>
  <span class="z-gallery__counter" aria-hidden="true"><span data-z-photos-current>1</span> / <span data-z-photos-total>7</span></span>   <!-- 7 — число всех фото; одно фото — счётчик не выводить -->
</div>
```
`--w` и `--h` — размеры файла, обязательны: по ним сетка держит пропорции. Кадры идут по колонкам слева направо, порядок на экране — как в разметке.
Место галереи до 1299 px — две колонки, видно 4 кадра; от 1300 — три, 6 кадров. Экран до 1023 px — лента со всеми фото, плашек нет: пока её не начали листать, фото у правого края экрана темнеет и на нём белая стрелка, слева вверху — счётчик «1 / 7», как в `z-gallery`.
N в плашке — все фото без 4 (в 6-м кадре — без 6). Одно фото — на всю ширину, не шире 1200 px. Планировку сюда не ставить.
Просмотр на весь экран: миниатюры справа, на вертикальном телефоне — снизу.

**Галерея по комнатам** `z-rooms` (`js/z-rooms.js`, до `z-photos.js`; пример целиком — страница `flats-item`):
```html
<div class="z-rooms is-all" data-z-rooms>
  <div class="z-rooms__nav z-chips" role="radiogroup" aria-label="Фото по комнатам" data-z-rooms-nav>
    <label class="z-radio"><input type="radio" name="room" value="" checked><span class="z-radio__mark"></span>Все&nbsp;фото</label>
    <label class="z-radio"><input type="radio" name="room" value="kitchen"><span class="z-radio__mark"></span>Кухня-гостиная</label> …
  </div>
  <div class="z-photos" data-z-photos> … <a class="z-photos__item" data-z-room="kitchen" …><img …><span class="z-photos__room" aria-hidden="true">Кухня-гостиная</span></a> … </div>
</div>
```
Порядок в «Все фото» собирает скрипт: первые фото всех комнат, потом вторые, третьи; в разметке кадры могут идти подряд по комнатам. Чипы выводить всегда; у комнаты нет фото — без чипа.
В «Все фото» на компьютере видно 6, 9 или 8 кадров — по ширине места; плашка «Ещё N» — в 6-м, 8-м и 9-м кадре, для комнат её ставит скрипт.

**Стоимость двумя островами** `z-calc` (внутри `z-section--gray`; на белом фоне — `z-calc z-calc--outline`): `div.z-calc` > `div.z-calc__main` + `div.z-calc__result` > `div.z-calc__top` > [`fieldset.z-seg` +] `dl.z-calc__rows` (`div > dt + dd`) + `p.z-calc__total`.

**Планировка квадратом:** `z-plan z-plan--card` в `z-interior__passport`. Белые поля вокруг чертежа обрезать: он показан целиком, с полями станет мельче.

**Широкая планировка:** `z-plan z-plan--wide` прямо в `z-interior__info`, после `z-specs`.

**Смета** `z-estimate` (раскрытие — `js/z-faq.js`): `div.z-estimate__rows[data-z-faq]` + `p.z-estimate__total > span.z-visually-hidden + b` + `p.z-estimate__note`.
```html
<details class="z-estimate__group">
  <summary class="z-estimate__row"> …name… …sum… </summary>
  <ul class="z-estimate__list" data-z-faq-body>
    <li><span class="z-estimate__name">Укладка напольного покрытия<span class="z-estimate__calc">13,26 м² × 650 ₽</span></span><span class="z-estimate__sum">8 619 ₽</span></li>
  </ul>
</details>
```
Мебель и материалы — те же позиции, что в карточках товаров ниже; при одной штуке — «1 шт.» без цены. Единица — любая: м² пола, м² стен, точки, кг, л.

**Товары проекта:** `div.z-products[id]` > `h3.z-h3.z-products__head` («Мебель и оснащение, » + `span.z-products__sum`) + `div.z-cards` > карточки (сетка и карточка — те же, что в каталоге товаров: 6 / 4 / 3 / 2 в ряд по ширине места, от 1024 px карточка не уже 260 px).
```html
<!-- карточка — та же, что в каталоге товаров (catalog.item); полный образец с сердцем и кнопкой — design/estimates-item/index.html -->
<div class="product-item-container" data-entity="item"><div class="product-item product-item_w-image">
  <a class="product-item-image-wrapper" href="…" title="…"><div class="product-item-image"><img src="…" alt="…"></div></a>
  <div class="product-item-info">
    <div class="product-item-info-top"><div class="product-item-title"><a href="…">Название <span class="z-sku">артикул</span></a></div></div>
    <div class="product-item-info-bottom"><div class="product-item-price-container">
      <div class="product-item-price-current">14 500 ₽ <span class="product-item-measure">/ шт</span></div>
      <div class="product-item-count">2 шт. на 29 000 ₽</div>   <!-- только на странице интерьера; при количестве 1 строки нет -->
    </div></div>
  </div>
</div></div>
```
Сердце `z-fav` и кнопка «Подробнее» у товаров есть в разметке, но скрыты — одинаково здесь и в каталоге. Чтобы показать, убрать строку в блоке «СКРЫТО У ВСЕХ ТОВАРОВ» (`components.css`).

**Замена товара в интерьере** `z-swap` (`js/z-swap.js` после `z-form.js`; полный образец — `design/estimates-item/index.html`):
```html
<div class="z-products" data-z-swap-group="goods">                        <!-- группа: её сумма — data-z-swap-sum="goods" в заголовке и в смете -->
  <div class="product-item-container" data-z-swap="bed"> … после .product-item-price-container:
    <button type="button" class="z-btn z-btn--neutral z-btn--sm z-swap__btn" aria-haspopup="dialog" data-z-swap-open>Заменить</button></div>
</div>
<li data-z-swap-row="bed">…</li>  <b data-z-swap-total>517 445 ₽</b>        <!-- строка сметы товара и общая стоимость -->
<p class="z-visually-hidden" role="status" data-z-swap-status></p>
<dialog class="z-page z-drawer z-swap" data-z-swap-panel>…</dialog>       <!-- одна на страницу, прямой потомок body -->
<script type="application/json" data-z-swap-data>{ "bed": [{ "name", "sku", "url", "img", "w", "h", "price", "unit", "qty" }, …] }</script>
```
Первый товар в списке — исходный, остальные — замены. `qty` у каждой замены своё: единицы бывают разные. Замен нет — кнопку не выводить (скрипт её тоже скроет).

**Каталог товаров сайта** (`catalog.css`, `.product-item`): разметку не меняем, она как у компонентов Битрикса — образец в `design/catalog/index.html` и `design/catalog-section/`. Единственное добавление в карточку, когда понадобится избранное: у `.product-item` — `data-z-fav-card data-z-fav-kind="product"`, после ссылки с фото — `<button type="button" class="z-fav" aria-label="Добавить в избранное" aria-pressed="false" data-z-fav></button>`.

**Страница товара сайта** (`catalog.css`, `.bx-catalog-element`): разметка компонента `catalog.element`, образец — `design/catalog-item/index.html`. Первое отличие от сайта: в `.product-images-container` вместо `.product-item-detail-slider-container` стоит `div.z-photos[data-z-photos]` (разметка кадров — как на странице интерьера). При выборе варианта скрипт компонента заменяет содержимое `.z-photos__grid` и вызывает на нём событие `scroll` — счётчик пересчитается. Второе отличие: текст в `.description-container` обёрнут в `z-fold` (разметка ниже); если скрипт сайта меняет описание, он пишет в `.z-fold__body`. Третье: название товара — `h1`, на сайте `h2`. Подключить: Fancybox, `z-photos.js`, `z-interior.js`, `z-fold.js`.

**Сворачиваемый текст:** `div.z-fold[data-z-fold]` > `div.z-fold__body[id]` (абзацы) + `button.z-fold__btn[aria-expanded][aria-controls][data-z-fold-btn="Свернуть"]` «Развернуть». Короткий текст — кнопки нет. `z-fold--tall` — длинное описание рядом с крупным фото, без сметы.

**Страница интерьера: избранное и заявка.** Общий корень `[data-z-interior][data-z-fav-card]` с `data-z-fav-title`, `data-z-fav-sub`, `data-z-fav-img` (как в карточке каталога); `data-z-form-title` — свой заголовок формы («Обсудим эту квартиру»). Внутри:
```html
<a href="../center/#ctr-form" class="z-btn z-btn--accent z-btn--lg" aria-haspopup="dialog" data-z-form-open data-z-form-interior>Обсудить этот интерьер</a>
<button type="button" class="z-btn z-btn--neutral z-btn--lg z-fav-btn" aria-pressed="false" data-z-fav><span class="z-fav-btn__off">Сохранить в избранное</span><span class="z-fav-btn__on">В избранном</span></button>
```
В боковой форме — фото и название, имя, телефон, сообщение; выбора «Избранное / Дизайн-проект» нет. С формой уходит `interior`.
Тексты этого вида — в `form-drawer.html`: `data-z-form-interior-text` и `data-z-form-interior-placeholder` рядом с обычными.

**Широкий контейнер:** `<div class="container z-wide">` — на всю ширину экрана, не шире 2560.

**Ряд-превью:** `div.z-row-head` > `div.z-heading` (h2 + подпись) + `a.z-btn.z-btn--neutral`; ниже `div.z-row` > до 5 `z-concept`.
5 от 2200 px, 4 до 2199, 3 до 1439; ≤1023 — лента со всеми карточками до краёв экрана.

**Ряд с «Показать ещё»** (`js/z-row.js`): `div.z-row.z-row--more` > все подходящие `z-concept`, сразу за ним `div.z-cards-more.z-row-more` > `button.z-btn.z-btn--neutral.z-btn--lg.z-btn--block` «Показать ещё».
Один ряд (5 / 4 / 3) виден сразу, кнопка открывает остальные и пропадает; карточек не больше ряда — её нет. ≤1023 — как `z-row`, без кнопки. Пример — `ideas-item`.
Без ленты: добавить `z-row--grid` — ≤1023 видны две карточки (≤575 одна под другой), остальные за той же кнопкой. Пример — `catalog-item`.

**Шапка раздела и сетка** (`js/z-filters.js`):
```html
<section class="z-catalog-head"><div class="container z-wide">
  <nav aria-label="Хлебные крошки"><ol class="z-crumbs"><li><a href="…">Главная</a></li><li><a href="…">Интерьеры</a></li></ol></nav>
  <ul class="z-subnav" aria-label="Разделы"><li><a href="…" aria-current="page">Идеи интерьеров</a></li>…</ul>  <!-- js/z-subnav.js: на телефоне текущий — в видимой части ленты -->
  <div class="z-catalog-head__title"><h1 class="z-h1">…</h1><p class="z-text-md z-muted">…</p></div>
  <div class="z-filters" data-z-filters data-z-filters-target="#list" data-z-filters-more="#more" data-z-filters-empty="#empty" data-z-filters-page="12">
    <div class="z-filters__bar"><div class="z-filters__list"> …фильтры… </div><p class="z-filters__found">Найдено идей: <span data-z-found>15</span></p></div>
    <div class="z-filters__tags" aria-label="Выбранные фильтры" hidden></div>  <!-- метки и «Сбросить все» рисует скрипт -->
    <div class="z-filters__scrim"></div>  <!-- затемнение под шторкой на телефоне -->
  </div>
</div></section>
<div class="z-cards" id="list"> …z-concept… </div>   <!-- 5/4/3/2/1 в ряд -->
<div class="z-cards-empty" id="empty" hidden><p>…</p><button type="button" class="z-btn z-btn--neutral" data-z-filters-reset>Сбросить фильтры</button></div>
<div class="z-cards-more" id="more"><button type="button" class="z-btn z-btn--neutral z-btn--lg z-btn--block">Показать ещё …</button></div>
```
**Фильтр:** `div.z-filter[data-z-filter="<ключ = data-* карточки>"][data-z-type="single|multi|range"]` >
`button.z-filter__btn[aria-expanded][aria-controls]` (текст + `span.z-filter__num`) + `div.z-filter__panel[role=dialog][tabindex=-1]`
(`--wide` — шире) > `div.z-filter__head` (заголовок и `button.z-filter__close`, видны на телефоне) + `div.z-filter__body` (прокрутка) +
`div.z-filter__foot` > `button.z-btn.z-btn--secondary.z-btn--block[data-z-filter-apply]` «Применить».
Пункт: `label.z-option` > `input` (radio с общим name или checkbox, `value`) + `span.z-radio__mark | span.z-check__mark` +
`span.z-option__label` + `span.z-option__num` (число ставит скрипт). У single первый пункт — «Все…» с `value=""` и `checked`.
Палитра: `label.z-option.z-option--palette` + в конце `span.z-palette[aria-hidden]` > `span[style="--c:…"]`.
Диапазон (`range`, у фильтра `data-z-label`, `data-z-unit`): `div.z-range[data-min][data-max]` > `div.z-range__fields` > 2 × `label.z-range__field`
(«от/до» + `input[type=number]` + единица) + `div.z-range__track` > `span.z-range__fill` + 2 × `input[type=range]`.
Несколько значений у карточки — через «|» (`data-style="Минимализм|Джапанди"`), для range — число (`data-area="49.29"`).

**Две плашки:** `div.z-grid.z-duo` > 2 × `div.z-duo__item` > `h2|h3.z-h3` + `p.z-text-md.z-muted` + `a.z-btn`; ≤1023 — друг под другом. «Есть свой дизайн-проект?» — кнопка с `data-z-form-open="project"`, открывает боковую форму.


## Иллюстрации проекта — z-project-art

Класс `is-live` на родителе запускает раскрытие паспорта или приёмку этапа.

```html
<span class="z-project-art" aria-hidden="true">
	<span class="z-pass">
		<span class="z-pass__back"></span>
		<span class="z-pass__sheet z-pass__sheet--2"></span>
		<span class="z-pass__sheet z-pass__sheet--1">
			<span class="z-pass__sheet-title">Состав работ</span>
			<span class="z-pass__row is-done">Демонтаж</span>
			<span class="z-pass__row is-done">Электрика</span>
			<span class="z-pass__row is-done">Подготовка стен</span>
			<span class="z-pass__row">Чистовая отделка</span>
		</span>
		<span class="z-pass__cover">
			<span class="z-pass__band z-pass__band--top">
				<!-- обмерный план квартиры — линии -->
				<svg class="z-pass__plan" viewBox="0 0 120 90" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"><path d="M4 4h112v82H4z"/><path d="M4 50h38v36M42 50V4M76 4v30h40M76 34v18h-14v34M90 52h26" stroke-width=".8"/><circle cx="23" cy="25" r="7" stroke-width=".7"/><path d="M53 60h18v14H53z" stroke-width=".7"/><path d="M82 12h26v14H82z" stroke-width=".6"/></svg>
			</span>
			<span class="z-pass__band z-pass__band--bottom"></span>
			<img class="z-pass__logo" src="../shared/icons/logo-zetta-home-dark.svg" alt="" width="250" height="42">
			<span class="z-pass__title">Цифровой<br>паспорт<br><span>ремонта</span></span>
			<span class="z-pass__object">Объект: квартира</span>
		</span>
	</span>
</span>
```

```html
<span class="z-project-art" aria-hidden="true">
	<span class="z-lk">
		<span class="z-lk__head"><span class="z-lk__name">Моя квартира</span><span class="z-lk__badge">Идёт ремонт</span></span>
		<span class="z-lk__progress">
			<span class="z-lk__label"><span>Ход ремонта</span><span class="z-lk__steps"><span class="z-lk__was">Этап 3 из&nbsp;4</span><span class="z-lk__now">Этап 4 из&nbsp;4</span></span></span>
			<span class="z-lk__bar"><span class="z-lk__fill"></span></span>
		</span>
		<span class="z-lk__row"><span class="z-lk__item">Демонтаж</span><span class="z-lk__status is-ok">Принят</span></span>
		<span class="z-lk__row"><span class="z-lk__item">Электрика</span><span class="z-lk__status is-ok">Принят</span></span>
		<span class="z-lk__row z-lk__row--current">
			<span class="z-lk__item">Подготовка стен</span>
			<span class="z-lk__swap">
				<span class="z-lk__accept">Принять этап</span>
				<span class="z-lk__status is-ok">Принят</span>
			</span>
		</span>
	</span>
</span>
```
