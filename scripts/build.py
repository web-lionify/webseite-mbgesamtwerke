#!/usr/bin/env python3
"""Baut die Webseite aus content/ (JSON, im CMS bearbeitbar), templates/ (Jinja2)
und static/ nach _site/.

    .venv/bin/python scripts/build.py          # einmal bauen
    .venv/bin/python scripts/serve.py          # bauen, lokal zeigen, bei Aenderungen neu bauen
"""
import hashlib
import html
import json
import re
import shutil
import sys
import tempfile
from datetime import date
from pathlib import Path

from jinja2 import Environment, FileSystemLoader, StrictUndefined
from markupsafe import Markup

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "content"
STATIC = ROOT / "static"
OUT = ROOT / "_site"

MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli",
          "August", "September", "Oktober", "November", "Dezember"]


def load(name):
    return json.loads((CONTENT / name).read_text(encoding="utf-8"))


def load_dir(name):
    items = []
    for f in sorted((CONTENT / name).glob("*.json")):
        d = json.loads(f.read_text(encoding="utf-8"))
        d["slug"] = re.sub(r"^\d{4}-\d{2}-\d{2}-", "", f.stem)
        items.append(d)
    return items


# ---------- Filter ----------

def richtext(value):
    """CMS-Text: HTML wird uebernommen, einfacher Markdown-Text wird umgewandelt."""
    value = (value or "").strip()
    if not value:
        return Markup("")
    if re.search(r"<(p|h[1-6]|ul|ol|div|address|br)\b", value):
        return Markup(value)
    out, para, items = [], [], []

    def inline(t):
        t = html.escape(t)
        t = re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", r'<a href="\2">\1</a>', t)
        return t.replace("**", "")

    def flush():
        if para:
            out.append("<p>" + "<br>".join(inline(x) for x in para) + "</p>")
            para.clear()
        if items:
            out.append("<ul>" + "".join(f"<li>{inline(x)}</li>" for x in items) + "</ul>")
            items.clear()

    for line in value.splitlines():
        s = line.strip()
        if not s:
            flush()
        elif s.startswith("#"):
            flush()
            level = min(len(s) - len(s.lstrip("#")) + 1, 4)
            out.append(f"<h{level}>{inline(s.lstrip('#').strip())}</h{level}>")
        elif s[:2] in ("- ", "* "):
            if para:
                flush()
            items.append(s[2:])
        else:
            if items:
                flush()
            para.append(s)
    flush()
    return Markup("\n".join(out))


def tel(nummer):
    digits = re.sub(r"[^\d+]", "", nummer or "")
    if digits.startswith("0"):
        digits = "+49" + digits[1:]
    return "tel:" + digits


def datum_de(value):
    try:
        d = date.fromisoformat(str(value)[:10])
    except ValueError:
        return value
    return f"{d.day}. {MONATE[d.month - 1]} {d.year}"


def kursiv(text):
    """*Wort* wird kursiv (Akzentfarbe) dargestellt, alles andere escaped."""
    t = html.escape(str(text or ""))
    return Markup(re.sub(r"\*([^*]+)\*", r"<em>\1</em>", t))


def initialen(name):
    return "".join(p[0] for p in name.split() if p)[:2].upper()


_hash_cache = {}


def asset(path):
    """Haengt ?v=<Inhalts-Hash> an, damit Browser lange cachen duerfen."""
    if path not in _hash_cache:
        f = STATIC / path.lstrip("/")
        _hash_cache[path] = hashlib.md5(f.read_bytes()).hexdigest()[:8] if f.is_file() else ""
    h = _hash_cache[path]
    return f"{path}?v={h}" if h else path


# ---------- Build ----------

def build():
    _hash_cache.clear()
    site = load("site.json")
    news = [n for n in load_dir("news") if n.get("veroeffentlicht", True)]
    news.sort(key=lambda n: str(n.get("datum", "")), reverse=True)
    jobs = [j for j in load_dir("karriere") if j.get("aktiv", True)]
    jobs.sort(key=lambda j: (j.get("reihenfolge") or 99, j.get("titel", "")))

    env = Environment(loader=FileSystemLoader(ROOT / "templates"), autoescape=True,
                      undefined=StrictUndefined, trim_blocks=True, lstrip_blocks=True)
    env.filters.update(richtext=richtext, tel=tel, datum_de=datum_de, initialen=initialen, kursiv=kursiv)
    env.globals.update(
        site=site, asset=asset, jahr=date.today().year, news=news, jobs=jobs,
        nav=[
            ("/unternehmen/", "Unternehmen"),
            ("/leistungen/", "Leistungen"),
            ("/team/", "Team"),
            ("/karriere/", "Karriere"),
            ("/aktuelles/", "Aktuelles"),
            ("/mediathek/", "Mediathek"),
        ],
    )

    # In einen eigenen Ordner bauen und erst am Ende austauschen,
    # damit parallele Builds (Vorschau + manuell) sich nicht stoeren.
    tmp = Path(tempfile.mkdtemp(prefix="_site-", dir=ROOT))
    dest = tmp / "site"
    shutil.copytree(STATIC, dest)

    def render(template, url, **ctx):
        target = dest / url.strip("/") / "index.html" if url != "/" else dest / "index.html"
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(env.get_template(template).render(url=url, **ctx), encoding="utf-8")

    rechtliches = load("rechtliches.json")
    render("start.html", "/", start=load("startseite.json"), leistungen=load("leistungen.json"),
           team=load("team.json"))
    render("unternehmen.html", "/unternehmen/", seite=load("unternehmen.json"))
    render("leistungen.html", "/leistungen/", seite=load("leistungen.json"))
    render("team.html", "/team/", seite=load("team.json"))
    render("karriere.html", "/karriere/", seite=load("karriere-seite.json"))
    for job in jobs:
        render("stelle.html", f"/karriere/{job['slug']}/", job=job, seite=load("karriere-seite.json"))
    render("aktuelles.html", "/aktuelles/")
    for n in news:
        render("artikel.html", f"/aktuelles/{n['slug']}/", artikel=n)
    render("mediathek.html", "/mediathek/", seite=load("mediathek.json"))
    render("kontakt.html", "/kontakt/")
    render("rechtlich.html", "/impressum/", titel="Impressum", inhalt=rechtliches["impressum"], impressum=True)
    render("rechtlich.html", "/datenschutz/", titel="Datenschutzerklärung", inhalt=rechtliches["datenschutz"], impressum=False)
    render("404.html", "/404/")
    shutil.move(str(dest / "404" / "index.html"), str(dest / "404.html"))
    (dest / "404").rmdir()

    robots = "User-agent: *\n" + ("Allow: /\n" if site.get("suchmaschinen_erlauben") else "Disallow: /\n")
    (dest / "robots.txt").write_text(robots, encoding="utf-8")
    pages = len(list(dest.rglob("*.html")))

    old = None
    if OUT.exists():
        old = tmp / "alt"
        OUT.rename(old)
    dest.rename(OUT)
    shutil.rmtree(tmp, ignore_errors=True)
    print(f"Gebaut: {pages} Seiten -> {OUT.relative_to(ROOT)}/")


if __name__ == "__main__":
    try:
        build()
    except Exception as e:  # klare Meldung fuer den Deploy-Log
        print(f"Build fehlgeschlagen: {e}", file=sys.stderr)
        raise
