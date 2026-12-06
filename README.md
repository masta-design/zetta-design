# ZETTA — дизайн страниц zettahome.ru

Макеты новых страниц сайта в коде: по ним согласуется дизайн. Хэдер и футер на сайте шаблонные,
здесь только контент страниц.

**Pages:** https://masta-design.github.io/zetta-design/ (оглавление: рабочие версии и этапы согласования)

## Структура

```
shared/          общий слой: tokens.css, base.css, components.css, js/ (z-*.js), icons/
<страница>/      index.html, <страница>.css, <страница>.js, images/, video/, icons/
preview/         только для просмотра: эмуляция базы шаблона fresh-house, serve.py
tools/           build-pages.sh — сборка сайта Pages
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
`bash tools/build-pages.sh _site`.

## Просмотр локально

```
python preview/serve.py 8090
```

http://localhost:8090/home/ — сервер с поддержкой Range (нужна для перемотки видео).
