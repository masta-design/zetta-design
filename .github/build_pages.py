"""
Сборка сайта GitHub Pages из репозитория design/ (запускает .github/workflows/pages.yml).

    python .github/build_pages.py [папка-вывода]      (по умолчанию _site)

- рабочая версия страницы <стр>          → /<стр>/          (текущее состояние main)
- этап <стр>-vN (аннотированный тег)     → /<стр>/vN/       → перенаправление на /v/<стр>-vN/<стр>/,
  где лежат страница, shared и preview ровно такими, какими были в момент тега; ссылки оттуда на другие
  страницы сайта (../<другая>/) ведут на их рабочие версии;
- оглавление всех ссылок                 → /
- во все HTML добавляется noindex, к локальным .css/.js — ?v=<хеш содержимого> (сброс кэша);
- *.md и *.py не публикуются.
Этот файл приходит из метода (скилл design-project): руками не править.
"""
import hashlib
import html
import io
import json
import re
import shutil
import subprocess
import sys
import tarfile
from pathlib import Path

for _s in (sys.stdout, sys.stderr):
    try:
        _s.reconfigure(encoding='utf-8')
    except Exception:
        pass

ROOT = Path(__file__).resolve().parents[1]
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / '_site'
if not OUT.is_absolute():
    OUT = ROOT / OUT
SKIP_EXT = {'.md', '.py', '.pyc'}
NOT_PAGES = {'shared', 'preview', 'v', '_site'}
TAG_RE = re.compile(r'^(.+)-v(\d+)$')


def git(*args, binary=False):
    r = subprocess.run(['git', '-C', str(ROOT), *args], capture_output=True, check=True)
    return r.stdout if binary else r.stdout.decode('utf-8').strip()


def is_page(name):
    return (ROOT / name / 'index.html').exists() and name not in NOT_PAGES \
        and not name.startswith(('_', '.')) and not re.fullmatch(r'v\d+', name)


def publishable(rel):
    parts = rel.split('/')
    return not any(p.startswith(('_', '.')) for p in parts) and Path(rel).suffix.lower() not in SKIP_EXT


def page_title(path: Path, fallback):
    try:
        m = re.search(r'<title>(.*?)</title>', path.read_text('utf-8', errors='replace'), re.S | re.I)
    except OSError:
        return fallback
    return re.sub(r'\s+', ' ', html.unescape(m.group(1))).strip().split(' — ')[0] if m else fallback


def redirect(file: Path, to):
    file.parent.mkdir(parents=True, exist_ok=True)
    file.write_text(f'<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex">'
                    f'<title>Переход…</title><meta http-equiv="refresh" content="0; url={to}">'
                    f'<script>location.replace({json.dumps(to)} + location.hash);</script>'
                    f'<a href="{to}">Открыть</a>\n', 'utf-8')


def postprocess(out: Path):
    ref_re = re.compile(r'''((?:href|src)\s*=\s*["'])([^"'?#:]+\.(?:css|js))(["'])''', re.I)
    for f in out.rglob('*.html'):
        text = f.read_text('utf-8', errors='replace')

        def bust(m):
            target = (f.parent / m.group(2)).resolve()
            if not target.exists():
                return m.group(0)
            h = hashlib.sha1(target.read_bytes()).hexdigest()[:8]
            return f'{m.group(1)}{m.group(2)}?v={h}{m.group(3)}'
        text = ref_re.sub(bust, text)
        if 'name="robots"' not in text:
            text = re.sub(r'(<head[^>]*>)', r'\1\n<meta name="robots" content="noindex, nofollow">', text, count=1, flags=re.I)
        f.write_text(text, 'utf-8')


def main():
    shutil.rmtree(OUT, ignore_errors=True)
    OUT.mkdir(parents=True)
    (OUT / '.nojekyll').touch()
    (OUT / 'robots.txt').write_text('User-agent: *\nDisallow: /\n', 'utf-8')
    site = {}
    if (ROOT / '.github' / 'site.json').exists():
        site = json.loads((ROOT / '.github' / 'site.json').read_text('utf-8'))
    name = site.get('name', ROOT.name)

    # рабочие версии
    tracked = [f for f in git('ls-files', '-z').split('\0') if f]
    page_names = sorted({f.split('/')[0] for f in tracked if '/' in f and is_page(f.split('/')[0])})
    for f in tracked:
        top = f.split('/')[0]
        if '/' in f and (top in page_names or top in ('shared', 'preview')) and publishable(f):
            dst = OUT / f
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(ROOT / f, dst)

    # этапы
    stages = []
    tags = [t for t in git('tag', '-l', '--sort=version:refname').splitlines() if TAG_RE.match(t)]
    for tag in tags:
        page, n = TAG_RE.match(tag).groups()
        dest = OUT / 'v' / tag
        paths = [p for p in (page, 'shared', 'preview')
                 if subprocess.run(['git', '-C', str(ROOT), 'cat-file', '-e', f'{tag}:{p}'], capture_output=True).returncode == 0]
        if page not in paths:
            continue
        data = git('archive', '--format=tar', tag, '--', *paths, binary=True)
        with tarfile.open(fileobj=io.BytesIO(data)) as tar:
            members = [m for m in tar.getmembers() if publishable(m.name)]
            tar.extractall(dest, members=members, filter='data')
        for other in page_names:  # в этапе одна страница: меню сайта не должно вести на 404
            if other != page and not (dest / other).exists():
                redirect(dest / other / 'index.html', f'../../../{other}/')
        redirect(OUT / page / f'v{n}' / 'index.html', f'../../v/{tag}/{page}/')
        subject = git('tag', '-l', '--format=%(contents:subject)', tag)
        date = git('tag', '-l', '--format=%(taggerdate:short)', tag)
        stages.append((page, n, subject, date))

    postprocess(OUT)

    # оглавление
    rows = ''.join(f'<li><a href="{p}/">{html.escape(page_title(OUT / p / "index.html", p))}</a> <span>/{p}/</span></li>\n'
                   for p in page_names)
    srows = ''.join(f'<li><a href="{p}/v{n}/">{p}/v{n}</a> — {html.escape(s)} <span>{d}</span></li>\n'
                    for p, n, s, d in reversed(stages))
    (OUT / 'index.html').write_text(f'''<!doctype html><html lang="ru"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>{html.escape(name)} — дизайн</title>
<style>body{{font:16px/1.6 system-ui,sans-serif;max-width:760px;margin:48px auto;padding:0 16px;color:#16181c}}
h1,h2{{font-weight:600}}h2{{margin-top:32px}}li{{margin:4px 0}}span{{color:#888;font-size:14px}}</style>
<h1>{html.escape(name)} — дизайн</h1>
<h2>Рабочие версии</h2><ul>
{rows}</ul>
<h2>Этапы согласования</h2><ul>
{srows or '<li>пока нет</li>'}</ul>
</html>
''', 'utf-8')
    print(f'Собрано {OUT}: страниц {len(page_names)}, этапов {len(stages)}')


if __name__ == '__main__':
    main()
