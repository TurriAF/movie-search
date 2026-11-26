# Movie Search

Buscador de películas hecho con **JavaScript sin frameworks** que consume la API de [TMDB](https://www.themoviedb.org/).

🔗 **Demo:** https://turriaf.github.io/movie-search/

![Captura de Movie Search](docs/captura.webp)

## Qué hace

- Muestra las **películas populares** nada más entrar.
- **Busca por título** (con el botón o pulsando Enter).
- Abre una **ficha de detalle** con póster, fecha de estreno, valoración y sinopsis.
- Guarda tus **favoritas** en el navegador (`localStorage`) y las muestra con el botón «Favoritos».
- Indicador de carga mientras llegan los datos.

## Tecnologías

HTML, CSS y JavaScript (`fetch`, `async/await`, manipulación del DOM y `localStorage`), con la API REST de TMDB.

## Cómo ejecutarlo

No necesita instalación: clona el repositorio y abre `index.html` en el navegador, o usa una extensión tipo Live Server.

```bash
git clone https://github.com/TurriAF/movie-search.git
```

## Qué aprendí

- Consumir una API REST y gestionar respuestas asíncronas.
- Pintar listas y modales a partir de datos con JavaScript.
- Persistir datos del usuario en el navegador.

## Próximos pasos

- [ ] Paginación y filtros por género o año.
- [ ] Mensajes de error y de «sin resultados».
- [ ] Diseño adaptado a móvil.
