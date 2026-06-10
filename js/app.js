const API_KEY = '68b4734ff9cc76f2af2833e45e2e20b9';
const BASE_URL = 'https://api.themoviedb.org/3';
const IMG_URL = 'https://image.tmdb.org/t/p/w500';

const moviesGrid = document.getElementById('moviesGrid');
const sectionTitle = document.getElementById('sectionTitle');

async function getPopulares() {
  const respuesta = await fetch(`${BASE_URL}/movie/popular?api_key=${API_KEY}&language=es-ES`);
  const datos = await respuesta.json();
  mostrarPeliculas(datos.results);
  sectionTitle.textContent = 'Películas populares';
}

function mostrarPeliculas(peliculas) {
  moviesGrid.innerHTML = '';

  peliculas.forEach(pelicula => {
    const card = document.createElement('div');
    card.classList.add('movie-card');

    const poster = pelicula.poster_path
      ? `<img src="${IMG_URL}${pelicula.poster_path}" alt="${pelicula.title}">`
      : `<div class="no-poster">🎬</div>`;

    card.innerHTML = `
      ${poster}
      <div class="movie-info">
        <div class="movie-title">${pelicula.title}</div>
        <div class="movie-rating">⭐ ${pelicula.vote_average.toFixed(1)}</div>
      </div>
    `;
    card.addEventListener('click', () => abrirModal(pelicula));
    moviesGrid.appendChild(card);
  });
}


const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');

async function buscarPeliculas(query) {
  const respuesta = await fetch(`${BASE_URL}/search/movie?api_key=${API_KEY}&language=es-ES&query=${query}`);
  const datos = await respuesta.json();
  mostrarPeliculas(datos.results);
  sectionTitle.textContent = `Resultados de: ${query}`;
}

searchBtn.addEventListener('click', () => {
  const query = searchInput.value.trim();
  if (query) buscarPeliculas(query);
});

searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    const query = searchInput.value.trim();
    if (query) buscarPeliculas(query);
  }
});

const modal = document.getElementById('modal');
const modalClose = document.getElementById('modalClose');

function abrirModal(pelicula) {
  document.getElementById('modalPoster').src = pelicula.poster_path
    ? `${IMG_URL}${pelicula.poster_path}`
    : '';
  document.getElementById('modalTitle').textContent = pelicula.title;
  document.getElementById('modalDate').textContent = `📅 ${pelicula.release_date}`;
  document.getElementById('modalRating').textContent = `⭐ ${pelicula.vote_average.toFixed(1)} / 10`;
  document.getElementById('modalOverview').textContent = pelicula.overview || 'Sin descripción disponible.';
  modal.classList.remove('hidden');
}

modalClose.addEventListener('click', () => modal.classList.add('hidden'));
modal.querySelector('.modal-overlay').addEventListener('click', () => modal.classList.add('hidden'));

searchInput.addEventListener('input', () => {
  if (searchInput.value.trim() === '') {
    getPopulares();
  }
});

getPopulares();