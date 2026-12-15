# ZETTA — дизайн страниц zettahome.ru

Макеты новых страниц сайта в коде: по ним согласуется дизайн. Шапка — наша (`shared/header.html`, состояния —
страница `header/`), футер на сайте шаблонный.

**Pages:** https://masta-design.github.io/zetta-design/ (оглавление: рабочие версии и этапы согласования)

## Структура

```
shared/          общий слой: tokens.css, base.css, components.css, js/ (z-*.js), icons/
<страница>/      index.html, <страница>.css, <страница>.js, images/, video/, icons/
preview/         только для просмотра: стили сайта после правок (docs/site-styles.md), вставка шапки header.js, заглушка подвала, nav.js
.github/         сборка сайта Pages: build_pages.py и pages.yml
```

Страница подключает `../shared/tokens.css`, `base.css`, `components.css`, затем свои стили; скрипты страницы —
до `../shared/js/z-reveal.js`. Контейнер: `<main class="z-page <страница>">`. Общие классы — `z-*`,
классы страницы — со своим префиксом (`home-*`).

## Версии и ссылки

- **Рабочая версия** — ветка `main`, ссылка `…/zetta-design/<страница>/`. Все правки идут сюда.
- **Этап согласования** — аннотированный тег `<страница>-vN` (например, `home-v2`).
  Сборка выкладывает его по ссылке `…/zetta-design/<страница>/vN/` в том виде, каким были страница
  и общий слой в момент тега. Последующие правки на этап не влияют.

```
git tag -a home-v3 -m "Главная — этап 3, <что изменилось>"
git push origin main home-v3
```

Сборка — GitHub Actions (`.github/workflows/pages.yml`) при пуше в `main` и тегов. Локально:
`python .github/build_pages.py _site`.

## Просмотр локально

Сервер превью — из метода проекта (конфигурация `preview` в `.claude/launch.json` корня проекта):

```
python <метод>/tools/serve.py 8090 <папка проекта>
```

http://localhost:8090/home/ — сервер с поддержкой Range (нужна для перемотки видео).
