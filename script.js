// Movie App with OMDb API
class MovieApp {
    constructor() {
        this.apiKey = '9ae5e0a8'; // OMDb API key (free tier)
        this.baseUrl = 'https://www.omdbapi.com/';
        this.currentQuery = '';
        this.currentPage = 1;
        this.totalResults = 0;
        this.currentView = 'grid';
        this.currentType = '';
        this.currentYear = '';
        
        this.init();
    }
    
    init() {
        // DOM Elements
        this.searchInput = document.getElementById('searchInput');
        this.searchBtn = document.getElementById('searchBtn');
        this.movieGrid = document.getElementById('movieGrid');
        this.loadingSpinner = document.getElementById('loadingSpinner');
        this.errorMessage = document.getElementById('errorMessage');
        this.noResults = document.getElementById('noResults');
        this.loadMoreContainer = document.getElementById('loadMoreContainer');
        this.loadMoreBtn = document.getElementById('loadMoreBtn');
        this.resultsTitle = document.getElementById('resultsTitle');
        this.themeToggle = document.getElementById('themeToggle');
        this.yearFilter = document.getElementById('yearFilter');
        this.typeFilter = document.getElementById('typeFilter');
        this.gridViewBtn = document.getElementById('gridViewBtn');
        this.listViewBtn = document.getElementById('listViewBtn');
        this.modal = document.getElementById('movieModal');
        this.closeModal = document.querySelector('.close-modal');
        
        // Load default movies
        this.loadDefaultMovies();
        
        // Event Listeners
        this.searchBtn.addEventListener('click', () => this.searchMovies());
        this.searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.searchMovies();
        });
        this.loadMoreBtn.addEventListener('click', () => this.loadMoreMovies());
        this.themeToggle.addEventListener('click', () => this.toggleTheme());
        this.yearFilter.addEventListener('change', () => this.searchMovies());
        this.typeFilter.addEventListener('change', () => this.searchMovies());
        this.gridViewBtn.addEventListener('click', () => this.setView('grid'));
        this.listViewBtn.addEventListener('click', () => this.setView('list'));
        this.closeModal.addEventListener('click', () => this.closeModalWindow());
        
        // Close modal on outside click
        window.addEventListener('click', (e) => {
            if (e.target === this.modal) this.closeModalWindow();
        });
        
        // Load theme preference
        this.loadTheme();
    }
    
    async loadDefaultMovies() {
        const defaultQueries = ['marvel', 'batman', 'star wars'];
        const randomQuery = defaultQueries[Math.floor(Math.random() * defaultQueries.length)];
        this.currentQuery = randomQuery;
        this.searchInput.value = randomQuery;
        await this.searchMovies();
    }
    
    async searchMovies(reset = true) {
        const query = this.searchInput.value.trim();
        if (!query) {
            this.showError('Please enter a movie title');
            return;
        }
        
        this.currentQuery = query;
        this.currentPage = reset ? 1 : this.currentPage;
        this.currentType = this.typeFilter.value;
        this.currentYear = this.yearFilter.value;
        
        if (reset) {
            this.showLoading();
            this.movieGrid.innerHTML = '';
        }
        
        try {
            const params = new URLSearchParams({
                apikey: this.apiKey,
                s: this.currentQuery,
                page: this.currentPage,
                type: this.currentType,
                y: this.currentYear
            });
            
            const response = await fetch(`${this.baseUrl}?${params}`);
            const data = await response.json();
            
            if (data.Response === 'True') {
                this.totalResults = parseInt(data.totalResults);
                this.displayMovies(data.Search);
                this.resultsTitle.textContent = `Results for "${this.currentQuery}" (${this.totalResults} movies)`;
                this.hideError();
                this.hideNoResults();
                
                // Show/hide load more button
                if (this.currentPage * 10 < this.totalResults) {
                    this.loadMoreContainer.style.display = 'block';
                } else {
                    this.loadMoreContainer.style.display = 'none';
                }
            } else {
                this.showNoResults();
                this.resultsTitle.textContent = 'No Results Found';
            }
        } catch (error) {
            console.error('Error fetching movies:', error);
            this.showError('Failed to fetch movies. Please try again.');
        } finally {
            this.hideLoading();
        }
    }
    
    async loadMoreMovies() {
        this.currentPage++;
        await this.searchMovies(false);
    }
    
    displayMovies(movies) {
        movies.forEach(movie => {
            const movieCard = this.createMovieCard(movie);
            this.movieGrid.appendChild(movieCard);
        });
    }
    
    createMovieCard(movie) {
        const card = document.createElement('div');
        card.className = 'movie-card';
        card.addEventListener('click', () => this.showMovieDetails(movie.imdbID));
        
        const posterUrl = movie.Poster !== 'N/A' ? movie.Poster : null;
        
        card.innerHTML = `
            <div class="movie-poster">
                ${posterUrl ? 
                    `<img src="${posterUrl}" alt="${movie.Title}" loading="lazy">` : 
                    `<div class="poster-placeholder">
                        <i class="fas fa-film"></i>
                    </div>`
                }
                ${movie.imdbRating ? `<div class="movie-rating"><i class="fas fa-star"></i> ${movie.imdbRating}</div>` : ''}
            </div>
            <div class="movie-info">
                <h3 class="movie-title">${movie.Title}</h3>
                <p class="movie-year">${movie.Year}</p>
                <span class="movie-type">${movie.Type}</span>
            </div>
        `;
        
        return card;
    }
    
    async showMovieDetails(imdbId) {
        try {
            const response = await fetch(`${this.baseUrl}?apikey=${this.apiKey}&i=${imdbId}&plot=full`);
            const movie = await response.json();
            
            if (movie.Response === 'True') {
                this.displayModalDetails(movie);
                this.modal.style.display = 'block';
                document.body.style.overflow = 'hidden';
            }
        } catch (error) {
            console.error('Error fetching movie details:', error);
            this.showError('Failed to load movie details');
        }
    }
    
    displayModalDetails(movie) {
        const modalDetails = document.getElementById('modalDetails');
        const posterUrl = movie.Poster !== 'N/A' ? movie.Poster : null;
        
        modalDetails.innerHTML = `
            <div class="modal-movie">
                <div class="modal-poster">
                    ${posterUrl ? 
                        `<img src="${posterUrl}" alt="${movie.Title}">` : 
                        `<div class="poster-placeholder" style="height: 400px;">
                            <i class="fas fa-film"></i>
                        </div>`
                    }
                </div>
                <div class="modal-info">
                    <h2>${movie.Title}</h2>
                    <div class="modal-meta">
                        <span><i class="fas fa-calendar"></i> ${movie.Year}</span>
                        <span><i class="fas fa-clock"></i> ${movie.Runtime}</span>
                        <span><i class="fas fa-star" style="color: gold;"></i> ${movie.imdbRating}/10</span>
                    </div>
                    <div class="modal-plot">
                        <strong>Plot:</strong>
                        <p>${movie.Plot}</p>
                    </div>
                    <div class="modal-details">
                        <p><strong>Director:</strong> ${movie.Director}</p>
                        <p><strong>Cast:</strong> ${movie.Actors}</p>
                        <p><strong>Genre:</strong> ${movie.Genre}</p>
                        <p><strong>Country:</strong> ${movie.Country}</p>
                        <p><strong>Box Office:</strong> ${movie.BoxOffice || 'N/A'}</p>
                        <p><strong>Awards:</strong> ${movie.Awards}</p>
                    </div>
                </div>
            </div>
        `;
    }
    
    closeModalWindow() {
        this.modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
    
    setView(view) {
        this.currentView = view;
        this.movieGrid.className = `movie-grid ${view}-view`;
        
        if (view === 'grid') {
            this.gridViewBtn.classList.add('active');
            this.listViewBtn.classList.remove('active');
        } else {
            this.listViewBtn.classList.add('active');
            this.gridViewBtn.classList.remove('active');
        }
    }
    
    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        if (currentTheme === 'dark') {
            document.documentElement.removeAttribute('data-theme');
            localStorage.setItem('theme', 'light');
            this.themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
        } else {
            document.documentElement.setAttribute('data-theme', 'dark');
            localStorage.setItem('theme', 'dark');
            this.themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        }
    }
    
    loadTheme() {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'dark') {
            document.documentElement.setAttribute('data-theme', 'dark');
            this.themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        } else {
            this.themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
        }
    }
    
    showLoading() {
        this.loadingSpinner.style.display = 'block';
        this.movieGrid.style.display = 'none';
    }
    
    hideLoading() {
        this.loadingSpinner.style.display = 'none';
        this.movieGrid.style.display = 'grid';
    }
    
    showError(message) {
        this.errorMessage.style.display = 'block';
        this.errorMessage.querySelector('p').textContent = message;
        setTimeout(() => this.hideError(), 3000);
    }
    
    hideError() {
        this.errorMessage.style.display = 'none';
    }
    
    showNoResults() {
        this.noResults.style.display = 'block';
        this.movieGrid.style.display = 'none';
        this.loadMoreContainer.style.display = 'none';
    }
    
    hideNoResults() {
        this.noResults.style.display = 'none';
        this.movieGrid.style.display = 'grid';
    }
}

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
    new MovieApp();
});



