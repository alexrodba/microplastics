# microplastics.cat

Lloc web informatiu sobre microplàstics en català. Sense ànim de lucre, basat en evidència científica.

Generat amb [Eleventy](https://www.11ty.dev/) i publicat a GitHub Pages.

## Estructura

```
microplastics/
├── src/                          # Fonts del lloc (input d'Eleventy)
│   ├── _layouts/base.njk         # Plantilla comuna: <head>, SEO, nav, footer
│   ├── _includes/                # Peces compartides: JSON-LD, fil d'Ariadna, targetes i formulari
│   ├── _data/site.json           # Adreça del lloc
│   ├── index.html                # Pàgina principal
│   ├── <seccio>/index.html       # Pàgines principals (què són, salut, regulació…)
│   ├── blog/                     # Índex del blog i un directori per article
│   ├── referencies/              # Bibliografia consolidada
│   ├── 404.html                  # Pàgina d'error
│   ├── feed.njk                  # Genera /feed.xml (Atom)
│   ├── sitemap.njk               # Genera /sitemap.xml
│   ├── llms.txt, robots.txt, favicon.ico
│   └── assets/                   # CSS, JavaScript, fonts, imatges, icones i la guia PDF
├── drafts/                       # Esborranys d'articles (no es publiquen)
├── scripts/
│   ├── check_site.py             # Comprovacions del lloc generat
│   └── serve-site.mjs            # Servidor del lloc generat, per a les proves
├── tests/e2e/                    # Proves de navegador (Playwright) sobre el lloc generat
├── mise.toml, lefthook.yml       # Tasques de desenvolupament i hooks de Git
├── CLAUDE.md, .claude/           # Normes del projecte per a Claude Code
└── .github/workflows/
    ├── static.yml                # Build + desplegament a GitHub Pages (push a main)
    └── check.yml                 # Lint, build, comprovacions i proves a cada pull request
```

## Desenvolupament local

Cal tenir [mise](https://mise.jdx.dev/), que instal·la les versions exactes de Node (`.nvmrc`), Python (`.python-version`) i lefthook. Si fas servir Claude Code, també cal [jq](https://jqlang.org/). El primer cop:

```bash
mise trust
mise install
mise run setup       # dependències, navegador de proves i hooks de Git
```

I per treballar-hi:

```bash
mise run dev         # servidor local a http://localhost:8080 amb recàrrega
mise run lint        # revisa el JavaScript i l'HTML
mise run test        # genera el lloc i passa totes les comprovacions i proves
```

Altres tasques:

| Tasca | Què fa |
| --- | --- |
| `mise run build` | Genera el lloc a `_site/`, sense publicar-lo |
| `mise run preview` | Serveix el lloc generat a http://localhost:4173 |
| `mise run check` | Genera el lloc i en comprova l'HTML, els enllaços, el JSON-LD i els XML, en pocs segons |
| `mise run lint:fix` | Corregeix el format del JavaScript |
| `mise run ci` | El mateix que la CI |

En fer un commit es revisen els fitxers modificats, i en fer un push es genera i es comprova el lloc. Si `mise run setup` avisa que no ha pogut instal·lar els hooks perquè Git té configurat `core.hooksPath`, la resta funciona igual.

Sense mise, amb la versió de Node de `.nvmrc`: `npm ci`, `npm start`, `npm run build`, `npm run check` i `npm test`.

## Desplegament

- Cada push a `main` executa `static.yml`: construeix el lloc amb Eleventy i publica `_site/` a GitHub Pages.
- Cada pull request a `main` executa `check.yml`, que no publica res:
  - revisa el JavaScript i l'HTML, també amb regles d'accessibilitat;
  - construeix el lloc i comprova que el JSON-LD és vàlid, que no hi ha enllaços interns trencats ni àncores inexistents, que cada pàgina té un sol `<main>` i que `feed.xml` i `sitemap.xml` són XML vàlid;
  - prova el lloc generat en un navegador, en pantalla d'escriptori i de mòbil.
- Treballa sempre en una branca i obre un pull request; no facis push directe a `main`.

## Publicar un article del blog

L'índex del blog es manté a mà. Per publicar un esborrany de `drafts/`:

1. Verifica totes les marques `[VERIFICAR]` i les fonts de l'esborrany.
2. Crea `src/blog/<slug>/index.html` seguint l'estructura d'un article existent. Al front matter, afegeix-hi `breadcrumb` (el fil d'Ariadna), `date`, `date_published` (format `"AAAA-MM-DD"`), `tags: post` i `schema_type: "Article"` perquè aparegui al feed, al sitemap i a l'esquema `BlogPosting`.
3. Afegeix l'article a `src/blog/index.html` i a `src/llms.txt`.
4. Si cita estudis nous, afegeix-los a `src/referencies/index.html`.
5. Executa `mise run test`.

## Newsletter

El formulari de subscripció és a `src/_includes/newsletter-form.njk`, surt a la pàgina principal i al blog, i envia les dades a [Acumbamail](https://acumbamail.com) (llista amb doble opt-in). La Content-Security-Policy de `base.njk` permet `form-action` i `connect-src` cap a `acumbamail.com`; si canvies de proveïdor, actualitza-la.

## Domini

- El domini personalitzat configurat a GitHub Pages és `www.microplastics.cat` (Settings → Pages), amb HTTPS forçat. Com que el desplegament es fa amb GitHub Actions, no cal cap fitxer `CNAME` al repositori.
- DNS al registrador:
  - `www` → CNAME `alexrodba.github.io`
  - Domini arrel `microplastics.cat` → registres A de GitHub Pages: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` (i els AAAA `2606:50c0:8000::153` a `2606:50c0:8003::153`). Així GitHub redirigeix el domini arrel cap a `www`, però només per HTTP: el certificat HTTPS només cobreix `www`. Per això totes les adreces del lloc (`src/_data/site.json`, `robots.txt` i `llms.txt`) porten `www`.
