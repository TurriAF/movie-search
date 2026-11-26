# 🎬 Butaca · buscador de películas

[![Tests y despliegue](https://github.com/TurriAF/movie-search/actions/workflows/deploy.yml/badge.svg)](https://github.com/TurriAF/movie-search/actions/workflows/deploy.yml)

Busca películas, filtra por género y año, mira el tráiler y descubre **en qué plataforma verlas en España**. Hecho con **JavaScript sin frameworks**, Vite y la API de [TMDB](https://www.themoviedb.org/).

🔗 **Demo:** https://turriaf.github.io/movie-search/

![Captura de Butaca](docs/captura.webp)

## Funcionalidades

- **Portada** con la película nº 1 en tendencias y el **top 10 de la semana**.
- **Descubrir** con filtros por **género**, **año o década** y **orden** (populares, mejor valoradas, estrenos).
- **Búsqueda mientras escribes**, con *debounce* y cancelación de peticiones antiguas (`AbortController`). Atajo: `/`.
- **Paginación** con «Cargar más» y contador de resultados.
- **Ficha completa** en un `<dialog>` nativo: tráiler, reparto, director, clasificación por edad, **dónde verla en España** (suscripción, alquiler o compra) y películas similares.
- **Favoritas** guardadas en el navegador (`localStorage`).
- **URL compartible**: búsquedas, filtros y fichas viven en la URL (`?q=dune`, `?pelicula=550`), y los botones atrás y adelante funcionan.
- Estados de **carga** (esqueletos), **sin resultados** y **error con reintento**.
- **Tema claro y oscuro**, **responsive** y **accesible** (teclado, foco visible, textos alternativos y `prefers-reduced-motion`).

## Tecnologías

| | |
|---|---|
| Lenguaje | JavaScript (ES modules), HTML y CSS |
| Herramientas | Vite, Vitest + jsdom |
| API | TMDB (REST): `discover`, `search`, `trending` y `movie` con `append_to_response` |
| CI/CD | GitHub Actions: tests → build → GitHub Pages |

## Decisiones técnicas

- **Sin frameworks**, a propósito: el estado, el enrutado por URL y el renderizado están hechos a mano para entender bien lo que hacen las librerías por debajo.
- **Seguridad:** todo el texto que llega de la API se pinta con `textContent` (helper `h()` en `src/dom.js`), nunca con `innerHTML`.
- **Una sola petición por ficha:** `append_to_response=videos,credits,watch/providers,similar,release_dates`. Además, las respuestas se guardan en una caché en memoria.
- **Rendimiento:** imágenes con `srcset` y `loading="lazy"`, y fuentes alojadas en la propia web. El tráiler de YouTube (`youtube-nocookie`) solo se carga al pulsarlo.
- **Lógica pura y probada:** formatos, estado ⇄ URL y favoritos tienen tests (`tests/`).

## Cómo ejecutarlo

1. Consigue una clave gratuita de la API en [TMDB](https://www.themoviedb.org/settings/api).
2. Instala y arranca:

```bash
npm install
cp .env.example .env    # y pon tu clave en VITE_TMDB_KEY
npm run dev             # http://localhost:5173/movie-search/
npm test                # tests
npm run build           # genera dist/
```

> **Sobre la clave:** en una app que solo funciona en el navegador, la clave de TMDB acaba visible en el código publicado. TMDB lo permite porque es una clave de solo lectura. Ocultarla del todo requiere un pequeño servidor intermedio: está en los próximos pasos.

## Estructura

```
src/
  main.js        arranque, estado y enrutado por URL
  api.js         cliente de TMDB (caché, errores, cancelación)
  state.js       estado ⇄ URL
  favorites.js   favoritas en localStorage
  utils.js       formatos y utilidades puras
  dom.js         helper h() e iconos
  ui/            portada, filtros, tarjetas, ficha y estados
  styles/        tokens, base y componentes
tests/           Vitest
```

## Próximos pasos

- [ ] Proxy (función serverless) para no exponer la clave de la API.
- [ ] Series de TV además de películas.
- [ ] Versión en inglés.

## Versión anterior

La primera versión, un buscador sencillo en un solo archivo, sigue disponible en la etiqueta [`v1`](https://github.com/TurriAF/movie-search/tree/v1).

---
Hecho por [David Aguilar](https://davidaguilar.netlify.app). Este producto usa la API de TMDB, pero no está respaldado ni certificado por TMDB.
