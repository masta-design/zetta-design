#!/usr/bin/env bash
# Сборка сайта GitHub Pages: рабочие версии страниц + замороженные этапы из тегов.
#   bash tools/build-pages.sh [папка-вывода]   (по умолчанию _site)
#
# Рабочая версия страницы <p>  → /<p>/            (текущее состояние ветки main)
# Этап <p>-vN (аннотированный тег) → /<p>/vN/ — перенаправление на /v/<p>-vN/<p>/,
#   где лежит <p>, shared и preview ровно в том виде, какими они были в момент тега.
set -euo pipefail
OUT="${1:-_site}"
ROOT="$(git rev-parse --show-toplevel)"
cd "$ROOT"
rm -rf "$OUT"; mkdir -p "$OUT"
touch "$OUT/.nojekyll"

is_page() { [ -f "$1/index.html" ] && case "$1" in shared|preview|tools|v|_*|.*) return 1;; esac; }

# --- рабочие версии ---
PAGES=()
for d in */; do d="${d%/}"; is_page "$d" && PAGES+=("$d"); done
for d in shared preview "${PAGES[@]}"; do
  [ -d "$d" ] || continue
  git ls-files -z -- "$d" | while IFS= read -r -d '' f; do
    mkdir -p "$OUT/$(dirname "$f")"; cp "$f" "$OUT/$f"
  done
done

# --- этапы ---
redirect() { # $1 — файл, $2 — куда
  cat > "$1" <<HTML
<!doctype html><meta charset="utf-8"><title>Переход…</title>
<meta http-equiv="refresh" content="0; url=$2">
<script>location.replace('$2' + location.hash);</script>
<a href="$2">Открыть</a>
HTML
}
ROWS=""
for tag in $(git tag -l '*-v[0-9]*' --sort=version:refname); do
  page="${tag%-v*}"; n="${tag##*-v}"
  dest="$OUT/v/$tag"; mkdir -p "$dest"
  paths=()
  for p in "$page" shared preview; do
    git cat-file -e "$tag:$p" 2>/dev/null && paths+=("$p")
  done
  git archive "$tag" -- "${paths[@]}" | tar -x -C "$dest"
  rm -f "$dest"/*/NOTES.md
  mkdir -p "$OUT/$page/v$n"
  redirect "$OUT/$page/v$n/index.html" "../../v/$tag/$page/"
  msg="$(git tag -l --format='%(contents:subject)' "$tag")"
  date="$(git tag -l --format='%(taggerdate:short)' "$tag")"
  ROWS="$ROWS<li><a href=\"$page/v$n/\">$page/v$n</a> — $msg <span>$date</span></li>"$'\n'
done

# --- оглавление ---
CUR=""
for p in "${PAGES[@]}"; do CUR="$CUR<li><a href=\"$p/\">$p</a> — рабочая версия</li>"$'\n'; done
cat > "$OUT/index.html" <<HTML
<!doctype html><html lang="ru"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>ZETTA — дизайн страниц</title>
<style>body{font:16px/1.6 system-ui,sans-serif;max-width:720px;margin:48px auto;padding:0 16px;color:#16181c}
h1{font-weight:500}h2{font-weight:500;margin-top:32px}li{margin:4px 0}span{color:#888;font-size:14px}a{color:#e84330}</style>
<h1>ZETTA — дизайн страниц</h1>
<h2>Рабочие версии</h2><ul>
$CUR</ul>
<h2>Этапы согласования</h2><ul>
$ROWS</ul>
</html>
HTML
echo "built $OUT: ${#PAGES[@]} page(s), stages: $(git tag -l '*-v[0-9]*' | wc -l)"
