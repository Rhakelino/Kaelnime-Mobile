// Local Storage Service for Watch History & Favorites
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
    WATCH_HISTORY: '@kaelnime_watch_history',
    FAVORITES: '@kaelnime_favorites',
    WATCHLIST: '@kaelnime_watchlist',
    LAST_WATCHED: '@kaelnime_last_watched',
};

class StorageService {
    // ============ WATCH HISTORY ============
    static async getWatchHistory() {
        try {
            const data = await AsyncStorage.getItem(KEYS.WATCH_HISTORY);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('Error getting watch history:', error);
            return [];
        }
    }

    static async addToWatchHistory(anime) {
        try {
            const history = await this.getWatchHistory();

            // Remove if already exists and add to front
            const filtered = history.filter(item => item.animeId !== anime.animeId);
            const updated = [
                {
                    ...anime,
                    watchedAt: new Date().toISOString(),
                },
                ...filtered,
            ].slice(0, 50); // Keep last 50 items

            await AsyncStorage.setItem(KEYS.WATCH_HISTORY, JSON.stringify(updated));
            return updated;
        } catch (error) {
            console.error('Error adding to watch history:', error);
            throw error;
        }
    }

    static async updateWatchProgress(animeId, episodeId, progress) {
        try {
            const history = await this.getWatchHistory();
            const updated = history.map(item => {
                if (item.animeId === animeId) {
                    return {
                        ...item,
                        currentEpisodeId: episodeId,
                        progress: progress, // 0-100
                        watchedAt: new Date().toISOString(),
                    };
                }
                return item;
            });

            await AsyncStorage.setItem(KEYS.WATCH_HISTORY, JSON.stringify(updated));
            return updated;
        } catch (error) {
            console.error('Error updating watch progress:', error);
            throw error;
        }
    }

    static async removeFromWatchHistory(animeId) {
        try {
            const history = await this.getWatchHistory();
            const updated = history.filter(item => item.animeId !== animeId);
            await AsyncStorage.setItem(KEYS.WATCH_HISTORY, JSON.stringify(updated));
            return updated;
        } catch (error) {
            console.error('Error removing from watch history:', error);
            throw error;
        }
    }

    static async clearWatchHistory() {
        try {
            await AsyncStorage.setItem(KEYS.WATCH_HISTORY, JSON.stringify([]));
            return [];
        } catch (error) {
            console.error('Error clearing watch history:', error);
            throw error;
        }
    }

    static async removeFromFavorites(animeId) {
        try {
            const favorites = await this.getFavorites();
            const updated = favorites.filter(item => item.animeId !== animeId);
            await AsyncStorage.setItem(KEYS.FAVORITES, JSON.stringify(updated));
            return updated;
        } catch (error) {
            console.error('Error removing from favorites:', error);
            throw error;
        }
    }

    static async removeFromWatchlist(animeId) {
        try {
            const watchlist = await this.getWatchlist();
            const updated = watchlist.filter(item => item.animeId !== animeId);
            await AsyncStorage.setItem(KEYS.WATCHLIST, JSON.stringify(updated));
            return updated;
        } catch (error) {
            console.error('Error removing from watchlist:', error);
            throw error;
        }
    }

    // ============ FAVORITES ============
    static async getFavorites() {
        try {
            const data = await AsyncStorage.getItem(KEYS.FAVORITES);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('Error getting favorites:', error);
            return [];
        }
    }

    static async toggleFavorite(anime) {
        try {
            const favorites = await this.getFavorites();
            const exists = favorites.some(item => item.animeId === anime.animeId);

            let updated;
            if (exists) {
                updated = favorites.filter(item => item.animeId !== anime.animeId);
            } else {
                updated = [
                    {
                        ...anime,
                        favoritedAt: new Date().toISOString(),
                    },
                    ...favorites,
                ];
            }

            await AsyncStorage.setItem(KEYS.FAVORITES, JSON.stringify(updated));
            return { isFavorite: !exists, favorites: updated };
        } catch (error) {
            console.error('Error toggling favorite:', error);
            throw error;
        }
    }

    static async isFavorite(animeId) {
        const favorites = await this.getFavorites();
        return favorites.some(item => item.animeId === animeId);
    }

    // ============ WATCHLIST (Plan to Watch) ============
    static async getWatchlist() {
        try {
            const data = await AsyncStorage.getItem(KEYS.WATCHLIST);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('Error getting watchlist:', error);
            return [];
        }
    }

    static async toggleWatchlist(anime) {
        try {
            const watchlist = await this.getWatchlist();
            const exists = watchlist.some(item => item.animeId === anime.animeId);

            let updated;
            if (exists) {
                updated = watchlist.filter(item => item.animeId !== anime.animeId);
            } else {
                updated = [
                    {
                        ...anime,
                        addedAt: new Date().toISOString(),
                    },
                    ...watchlist,
                ];
            }

            await AsyncStorage.setItem(KEYS.WATCHLIST, JSON.stringify(updated));
            return { inWatchlist: !exists, watchlist: updated };
        } catch (error) {
            console.error('Error toggling watchlist:', error);
            throw error;
        }
    }

    static async isInWatchlist(animeId) {
        const watchlist = await this.getWatchlist();
        return watchlist.some(item => item.animeId === animeId);
    }

    // ============ LAST WATCHED ============
    static async setLastWatched(data) {
        try {
            await AsyncStorage.setItem(KEYS.LAST_WATCHED, JSON.stringify(data));
        } catch (error) {
            console.error('Error setting last watched:', error);
        }
    }

    static async getLastWatched() {
        try {
            const data = await AsyncStorage.getItem(KEYS.LAST_WATCHED);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Error getting last watched:', error);
            return null;
        }
    }

    // ============ CLEAR ALL ============
    static async clearAll() {
        try {
            await AsyncStorage.multiRemove(Object.values(KEYS));
        } catch (error) {
            console.error('Error clearing storage:', error);
        }
    }
}

export default StorageService;
