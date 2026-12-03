# l3kimroot — portfolio

Portfolio de seguridad ofensiva de l3kimroot (Iruñea / Pamplona): hallazgos en entornos reales y
write-ups de CTF.

Sitio estático hecho con TanStack Start (React 19), Tailwind CSS 4 y TypeScript.

## Desarrollo

```sh
bun install   # o: npm install
bun run dev   # o: npm run dev
```

## Publicar en GitHub Pages

El repositorio `l3kimroot.github.io` contiene **el código fuente**, y GitHub lo compila y publica
solo cada vez que se hace push a `main` (`.github/workflows/deploy.yml`).

Configuración única: en el repo, **Settings → Pages → Build and deployment → Source: GitHub Actions**.

- Compilar en local es opcional: `bun run build` deja el sitio en `.output/public`.
- La configuración está preparada para la raíz del dominio (`https://l3kimroot.github.io/`).

## Write-ups de CTF

Cada nota es un `.md` dentro de `src/content/ctf/<Plataforma>/`:

```
src/content/ctf/
  HTB/        Handler.md   img/captura.png
  VulnHub/
  Otros/      PrisionBreak.py.md   img/Pasted image 2026….png
```

- La carpeta decide la plataforma (`HTB`, `VulnHub`, `Otros`; `Otras` cuenta como `Otros`). Una
  carpeta nueva crea una plataforma nueva.
- La URL sale del nombre del archivo: `HTB/Handler.md` → `/ctf/htb/handler/`.
- Frontmatter opcional. Sin él, el título es el nombre del archivo:

```yaml
---
title: Handler
os: Linux
difficulty: Media
date: 2026-12-02
tags: [web, privesc]
summary: Una línea para el buscador y las redes
draft: true # no se publica ni se copian sus imágenes
---
```

- Dentro de la nota, `#` es una sección, `##` una subsección y `###` un tercer nivel. El título de
  la página sale del frontmatter, no de un `#`.
- Soporta sintaxis de Obsidian: `![[captura.png]]` (también con `|400` o `|texto alternativo`),
  `==subrayado==` y `[[enlaces]]` (se muestran como texto). Las imágenes pueden tener espacios en el
  nombre: se buscan por nombre dentro de la carpeta de la plataforma, normalmente en `img/`, y se
  copian solas a la web. Si una imagen no existe, la compilación avisa con `[ctf] … no encuentro la
imagen`.

### Obsidian

Abre `src/content/ctf` como vault en Obsidian. Ya trae `attachmentFolderPath: ./img`, así que las
capturas pegadas caen en `img/` junto a la nota. Con el plugin **Obsidian Git** (Backup con
auto-commit) o con `git push`, cada nota guardada se publica sola.

## Pruebas y estilo

```sh
bun run test
bun run lint
bun run format
```
