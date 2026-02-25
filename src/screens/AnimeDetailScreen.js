// Anime Detail Screen - Simple & Elegant Redesign
import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Image,
    TouchableOpacity,
    Dimensions,
    ActivityIndicator,
    StatusBar,
    Share,
    Alert
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, Play, Plus, Check, Heart, Star, Download, ChevronRight, Tv, Share2, Info } from 'lucide-react-native';
import { colors, spacing, borderRadius, fontSize } from '../theme';
import ApiService from '../services/api';
import StorageService from '../services/storage';

const { width, height } = Dimensions.get('window');

const AnimeDetailScreen = ({ navigation, route }) => {
    const { animeId } = route.params;
    const insets = useSafeAreaInsets();

    const [loading, setLoading] = useState(true);
    const [anime, setAnime] = useState(null);
    const [error, setError] = useState(null);
    const [isFavorite, setIsFavorite] = useState(false);
    const [isInWatchlist, setIsInWatchlist] = useState(false);
    const [showFullSynopsis, setShowFullSynopsis] = useState(false);

    const loadAnimeDetail = useCallback(async () => {
        try {
            setError(null);
            const data = await ApiService.getAnimeDetail(animeId);
            setAnime(data);

            const [fav, inList] = await Promise.all([
                StorageService.isFavorite(animeId),
                StorageService.isInWatchlist(animeId)
            ]);

            setIsFavorite(fav);
            setIsInWatchlist(inList);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [animeId]);

    useEffect(() => {
        loadAnimeDetail();
    }, [loadAnimeDetail]);

    // Helper to get display title
    const getAnimeTitle = () => {
        if (anime?.title && anime.title !== '') return anime.title;
        if (anime?.english && anime.english !== '') return anime.english;
        if (anime?.japanese && anime.japanese !== '') return anime.japanese;
        return animeId?.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) || 'Unknown';
    };

    const handlePlayEpisode = (episodeId) => {
        navigation.navigate('VideoPlayer', {
            episodeId,
            animeId,
            animeTitle: getAnimeTitle(),
        });
    };

    const handleToggleFavorite = async () => {
        try {
            const result = await StorageService.toggleFavorite({
                animeId: anime.animeId || animeId,
                animeTitle: getAnimeTitle(),
                poster: anime.poster,
            });
            setIsFavorite(result.isFavorite);
        } catch (error) {
            console.error('Error toggling favorite:', error);
        }
    };

    const handleToggleWatchlist = async () => {
        try {
            const result = await StorageService.toggleWatchlist({
                animeId: anime.animeId || animeId,
                animeTitle: getAnimeTitle(),
                poster: anime.poster,
            });
            setIsInWatchlist(result.inWatchlist);

            if (result.inWatchlist) {
                Alert.alert('Added to Watchlist', 'This anime is now in your Plan to Watch list.');
            }
        } catch (error) {
            console.error('Error toggling watchlist:', error);
        }
    };

    // --- Components ---

    const GenreTag = ({ name }) => (
        <View style={styles.genreTag}>
            <Text style={styles.genreText}>{name}</Text>
        </View>
    );

    const EpisodeItem = ({ episode, index }) => (
        <TouchableOpacity
            style={styles.episodeCard}
            onPress={() => handlePlayEpisode(episode.episodeId)}
            activeOpacity={0.7}
        >
            <View style={styles.episodeThumbnailContainer}>
                <Image
                    source={{ uri: anime.poster }}
                    style={styles.episodeThumbnail}
                    resizeMode="cover"
                />
                <View style={styles.playOverlay}>
                    <Play size={16} color={colors.text} fill={colors.text} />
                </View>
            </View>
            <View style={styles.episodeContent}>
                <Text style={styles.episodeNum}>Episode {episode.title}</Text>
                <Text style={styles.episodeDate}>{episode.releasedOn || 'Available Now'}</Text>
            </View>
            <TouchableOpacity style={styles.downloadBtn}>
                <Download size={20} color={colors.textMuted} />
            </TouchableOpacity>
        </TouchableOpacity>
    );

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    if (error || !anime) {
        return (
            <View style={styles.errorContainer}>
                <Text style={styles.errorText}>Failed to load anime</Text>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Text style={styles.backButtonText}>Go Back</Text>
                </TouchableOpacity>
            </View>
        );
    }

    const firstEpisodeId = anime.episodeList && anime.episodeList.length > 0
        ? anime.episodeList[anime.episodeList.length - 1].episodeId // Usually list is descending, first ep is last? API specific. Assuming reversed based on previous code.
        : null; // Actually API list often Descending (latest first). So "Start watching" usually means Ep 1, causing us to need to find Ep 1 or just play latest?
    // Let's assume play LATEST (first in list) is common, OR play FIRST (last in list). 
    // Logic from previous code: `anime.episodeList?.[anime.episodeList.length - 1];` -> implying last item is Ep 1.

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
                {/* Hero Section */}
                <View style={styles.hero}>
                    <Image source={{ uri: anime.poster }} style={styles.heroImage} resizeMode="cover" />
                    <LinearGradient
                        colors={['rgba(0,0,0,0.3)', 'transparent', colors.background]}
                        style={styles.heroGradient}
                    />

                    {/* Navbar (Absolute) */}
                    <View style={[styles.navbar, { top: insets.top }]}>
                        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.navBtn}>
                            <ArrowLeft size={24} color={colors.text} />
                        </TouchableOpacity>
                        <View style={styles.navActions}>
                            <TouchableOpacity style={styles.navBtn}>
                                <Share2 size={22} color={colors.text} />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Hero Content */}
                    <View style={styles.heroContent}>
                        <View style={styles.heroMeta}>
                            <View style={styles.badge}>
                                <Star size={12} color={colors.text} fill={colors.text} />
                                <Text style={styles.badgeText}>
                                    {typeof anime.score === 'object' ? anime.score?.value : anime.score}
                                </Text>
                            </View>
                            <Text style={styles.metaDot}>•</Text>
                            <Text style={styles.metaText}>{anime.type}</Text>
                            <Text style={styles.metaDot}>•</Text>
                            <Text style={styles.metaText}>{anime.status}</Text>
                            <Text style={styles.metaDot}>•</Text>
                            <Text style={styles.metaText}>{anime.releasedOn?.split(' ')[0] || '2025'}</Text>
                        </View>
                        <Text style={styles.title}>{getAnimeTitle()}</Text>

                        {/* Genres */}
                        <View style={styles.genreRow}>
                            {anime.genres?.slice(0, 3).map((g) => (
                                <GenreTag key={g.genreId} name={g.genreName} />
                            ))}
                        </View>
                    </View>
                </View>

                {/* Actions */}
                <View style={styles.actions}>
                    <TouchableOpacity
                        style={styles.watchBtn}
                        onPress={() => {
                            // Find Episode 1 (assuming last in list based on previous logic, or first if undefined)
                            // If user wants "Watch Now" usually means continue or start. 
                            // Using logic: Last item in list (often Ep 1 for reverse sorted lists)
                            const epToPlay = anime.episodeList?.[anime.episodeList.length - 1];
                            if (epToPlay) handlePlayEpisode(epToPlay.episodeId);
                        }}
                    >
                        <Play size={20} color={colors.text} fill={colors.text} />
                        <Text style={styles.watchBtnText}>Start Watching</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.iconActionBtn} onPress={handleToggleFavorite}>
                        <Heart
                            size={24}
                            color={isFavorite ? colors.primary : colors.text}
                            fill={isFavorite ? colors.primary : 'transparent'}
                        />
                        <Text style={styles.iconActionText}>Favorite</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.iconActionBtn} onPress={handleToggleWatchlist}>
                        {isInWatchlist ? (
                            <Check size={24} color={colors.primary} />
                        ) : (
                            <Plus size={24} color={colors.text} />
                        )}
                        <Text style={[styles.iconActionText, isInWatchlist && { color: colors.primary }]}>
                            {isInWatchlist ? 'Added' : 'My List'}
                        </Text>
                    </TouchableOpacity>
                    {/* Share/More could go here */}
                </View>

                {/* Synopsis */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Story</Text>
                    <Text style={styles.synopsis} numberOfLines={showFullSynopsis ? undefined : 3}>
                        {typeof anime.synopsis === 'object'
                            ? (anime.synopsis?.paragraphs?.join('\n\n') || 'No synopsis.')
                            : (anime.synopsis || 'No synopsis.')}
                    </Text>
                    <TouchableOpacity onPress={() => setShowFullSynopsis(!showFullSynopsis)}>
                        <Text style={styles.readMore}>{showFullSynopsis ? 'Show Less' : 'Read More'}</Text>
                    </TouchableOpacity>
                </View>

                {/* Related (Connections) */}
                {anime.synopsis?.connections && anime.synopsis.connections.length > 0 && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Related</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.md, paddingHorizontal: spacing.lg }}>
                            {anime.synopsis.connections.map((conn, idx) => (
                                <TouchableOpacity
                                    key={idx}
                                    style={styles.relatedCard}
                                    onPress={() => navigation.push('AnimeDetail', { animeId: conn.animeId })}
                                >
                                    <View style={styles.relatedImage}>
                                        <View style={{ flex: 1, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}>
                                            <Tv size={20} color={colors.textMuted} />
                                        </View>
                                    </View>
                                    <Text style={styles.relatedTitle} numberOfLines={2}>{conn.title}</Text>
                                    <View style={styles.relatedType}>
                                        <Text style={styles.relatedTypeText}>Anime</Text>
                                    </View>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>
                )}

                {/* Episodes */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Episodes</Text>
                        <Text style={styles.episodeCount}>{anime.episodeList?.length || 0} eps</Text>
                    </View>

                    <View style={styles.episodeList}>
                        {anime.episodeList?.slice(0, 5).map((ep, idx) => (
                            <EpisodeItem key={ep.episodeId} episode={ep} index={idx} />
                        ))}
                    </View>

                    {anime.episodeList?.length > 5 && (
                        <TouchableOpacity
                            style={styles.viewAllBtn}
                            onPress={() => navigation.navigate('EpisodeList', {
                                animeTitle: getAnimeTitle(),
                                episodeList: anime.episodeList,
                                animePoster: anime.poster,
                                animeId: animeId
                            })}
                        >
                            <Text style={styles.viewAllText}>View All Episodes</Text>
                            <ChevronRight size={16} color={colors.textMuted} />
                        </TouchableOpacity>
                    )}
                </View>

            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    loadingContainer: {
        flex: 1,
        backgroundColor: colors.background,
        justifyContent: 'center',
        alignItems: 'center',
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.background,
    },
    errorText: {
        color: colors.text,
        fontSize: fontSize.lg,
        fontWeight: 'bold',
        marginBottom: spacing.md,
    },
    backButtonText: {
        color: colors.primary,
        fontSize: fontSize.md,
    },

    // Hero
    hero: {
        height: height * 0.55,
        width: '100%',
        position: 'relative',
        justifyContent: 'flex-end',
    },
    heroImage: {
        ...StyleSheet.absoluteFillObject,
    },
    heroGradient: {
        ...StyleSheet.absoluteFillObject,
    },
    navbar: {
        position: 'absolute',
        left: 0,
        right: 0,
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.sm,
        zIndex: 10,
    },
    navBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(0,0,0,0.3)',
        justifyContent: 'center',
        alignItems: 'center',
        backdropFilter: 'blur(10px)',
    },
    navActions: {
        flexDirection: 'row',
        gap: spacing.md,
    },
    heroContent: {
        padding: spacing.lg,
        paddingBottom: spacing.lg,
    },
    title: {
        color: colors.text,
        fontSize: 32,
        fontWeight: 'bold',
        marginBottom: spacing.sm,
        lineHeight: 38,
        textShadowColor: 'rgba(0,0,0,0.5)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 4,
    },
    heroMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: spacing.sm,
    },
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.primary,
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
        gap: 4,
    },
    badgeText: {
        color: colors.text,
        fontSize: 12,
        fontWeight: 'bold',
    },
    metaText: {
        color: '#ccc',
        fontSize: 13,
        fontWeight: '500',
    },
    metaDot: {
        color: '#ccc',
        marginHorizontal: 8,
    },
    genreRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.sm,
        marginTop: spacing.xs,
    },
    genreTag: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 100,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.3)',
        backgroundColor: 'rgba(0,0,0,0.2)',
    },
    genreText: {
        color: '#eee',
        fontSize: 11,
        fontWeight: '500',
    },

    // Actions
    actions: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
        gap: spacing.lg,
    },
    watchBtn: {
        flex: 1,
        backgroundColor: colors.primary,
        height: 52,
        borderRadius: 26,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: spacing.sm,
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    watchBtnText: {
        color: colors.text,
        fontSize: 16,
        fontWeight: 'bold',
    },
    iconActionBtn: {
        alignItems: 'center',
        gap: 4,
    },
    iconActionText: {
        color: colors.text,
        fontSize: 10,
        fontWeight: '500',
    },

    // Sections common
    section: {
        paddingHorizontal: spacing.lg,
        marginBottom: spacing.xl,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'baseline',
        marginBottom: spacing.md,
    },
    sectionTitle: {
        color: colors.text,
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: spacing.sm,
    },
    synopsis: {
        color: colors.textSecondary,
        fontSize: 14,
        lineHeight: 22,
    },
    readMore: {
        color: colors.primary,
        fontSize: 14,
        fontWeight: '600',
        marginTop: spacing.xs,
    },

    // Related
    relatedCard: {
        width: 140,
        gap: spacing.xs,
    },
    relatedImage: {
        width: '100%',
        aspectRatio: 16 / 9,
        borderRadius: borderRadius.md,
        overflow: 'hidden',
    },
    relatedTitle: {
        color: colors.text,
        fontSize: 12,
        fontWeight: '600',
    },
    relatedType: {
        position: 'absolute',
        top: 4,
        left: 4,
        backgroundColor: 'rgba(0,0,0,0.6)',
        paddingHorizontal: 4,
        paddingVertical: 2,
        borderRadius: 4,
    },
    relatedTypeText: {
        color: colors.text,
        fontSize: 8,
        fontWeight: 'bold',
    },

    // Episodes
    episodeCount: {
        color: colors.textMuted,
        fontSize: 14,
    },
    episodeList: {
        gap: spacing.md,
    },
    episodeCard: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },
    episodeThumbnailContainer: {
        width: 90,
        height: 56, // roughly 16:10
        borderRadius: borderRadius.sm,
        overflow: 'hidden',
        position: 'relative',
    },
    episodeThumbnail: {
        width: '100%',
        height: '100%',
        opacity: 0.7,
    },
    playOverlay: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'center',
        alignItems: 'center',
    },
    episodeContent: {
        flex: 1,
        gap: 2,
    },
    episodeNum: {
        color: colors.text,
        fontSize: 15,
        fontWeight: '600',
    },
    episodeDate: {
        color: colors.textMuted,
        fontSize: 12,
    },
    downloadBtn: {
        padding: spacing.sm,
    },
    viewAllBtn: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: spacing.md,
        marginTop: spacing.sm,
        gap: spacing.xs,
    },
    viewAllText: {
        color: colors.textMuted,
        fontSize: 14,
        fontWeight: '600',
    },
});

export default AnimeDetailScreen;
