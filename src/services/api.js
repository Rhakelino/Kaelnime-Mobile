// Kaelnime API Service
// Integrates with Samehadaku API

const BASE_URL = 'https://www.sankavollerei.com/anime/samehadaku';

class ApiService {
    static async request(endpoint, options = {}) {
        const url = `${BASE_URL}${endpoint}`;

        try {
            const response = await fetch(url, {
                ...options,
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers,
                },
            });

            if (!response.ok) {
                throw new Error(`HTTP Error: ${response.status}`);
            }

            const data = await response.json();

            if (!data.status) {
                throw new Error(data.error || 'API Error');
            }

            return data.data;
        } catch (error) {
            console.error(`API Error [${endpoint}]:`, error);
            throw error;
        }
    }

    // ============ HOME ============
    static getHome() {
        return this.request('/home');
    }

    // ============ ANIME LISTS ============
    static getOngoing(page = 1) {
        return this.request(`/ongoing?page=${page}`);
    }

    static getRecent(page = 1) {
        return this.request(`/recent?page=${page}`);
    }

    static getPopular(page = 1) {
        return this.request(`/popular?page=${page}`);
    }

    static getMovies(page = 1) {
        return this.request(`/movies?page=${page}`);
    }

    // ============ DETAIL ============
    static getAnimeDetail(animeId) {
        return this.request(`/anime/${animeId}`);
    }

    static getEpisodeDetail(episodeId) {
        return this.request(`/episode/${episodeId}`);
    }

    static getServerUrl(serverId) {
        return this.request(`/server/${serverId}`);
    }

    static getBatchDetail(batchId) {
        return this.request(`/batch/${batchId}`);
    }

    // ============ SEARCH ============
    static searchAnime(query) {
        return this.request(`/search?q=${encodeURIComponent(query)}`);
    }

    // ============ SCHEDULE ============
    static getSchedule() {
        return this.request('/schedule');
    }

    // ============ GENRES ============
    static getGenres() {
        return this.request('/genres');
    }

    static getAnimeByGenre(genreId, page = 1) {
        return this.request(`/genres/${genreId}?page=${page}`);
    }
}

export default ApiService;
