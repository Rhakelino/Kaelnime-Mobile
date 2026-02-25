// Genre List Screen - Display anime by genre
import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    Image,
    TouchableOpacity,
    ActivityIndicator,
    Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, Star, RefreshCw } from 'lucide-react-native';
import { colors, spacing, borderRadius, fontSize } from '../theme';
import ApiService from '../services/api';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - spacing.lg * 3) / 2;

const GenreListScreen = ({ navigation, route }) => {
    const { genreId, genreTitle } = route.params;
    const insets = useSafeAreaInsets();

    const [animeList, setAnimeList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [error, setError] = useState(null);
    const [page, setPage] = useState(1);
    const [hasNextPage, setHasNextPage] = useState(true);

    const loadAnime = useCallback(async (pageNum = 1, append = false) => {
        try {
            if (pageNum === 1) {
                setLoading(true);
            } else {
                setLoadingMore(true);
            }
            setError(null);

            const data = await ApiService.getAnimeByGenre(genreId, pageNum);
            const newList = data?.animeList || [];

            if (append) {
                setAnimeList(prev => [...prev, ...newList]);
            } else {
                setAnimeList(newList);
            }

            setHasNextPage(data?.pagination?.hasNextPage || false);
            setPage(pageNum);
        } catch (err) {
            setError(err.message);
            console.error('Error loading anime by genre:', err);
        } finally {
            setLoading(false);
            setLoadingMore(false);
        }
    }, [genreId]);

    useEffect(() => {
        loadAnime(1);
    }, [loadAnime]);

    const handleLoadMore = () => {
        if (!loadingMore && hasNextPage) {
            loadAnime(page + 1, true);
        }
    };

    const navigateToAnime = (animeId) => {
        navigation.navigate('AnimeDetail', { animeId });
    };

    // Anime Card
    const AnimeCard = ({ item }) => {
        const title = item.title || item.animeTitle || 'Unknown';
        const score = typeof item.score === 'object' ? item.score?.value : item.score;

        return (
            <TouchableOpacity
                style={styles.animeCard}
                activeOpacity={0.8}
                onPress={() => navigateToAnime(item.animeId)}
            >
                <View style={styles.imageContainer}>
                    <Image
                        source={{ uri: item.poster }}
                        style={styles.animeImage}
                        resizeMode="cover"
                    />
                    {score && score !== '' && (
                        <View style={styles.scoreBadge}>
                            <Star size={10} color={colors.star} fill={colors.star} />
                            <Text style={styles.scoreText}>{score}</Text>
                        </View>
                    )}
                    {item.status && (
                        <View style={[
                            styles.statusBadge,
                            item.status === 'Ongoing' && styles.statusOngoing
                        ]}>
                            <Text style={styles.statusText}>{item.status}</Text>
                        </View>
                    )}
                </View>
                <Text style={styles.animeTitle} numberOfLines={2}>{title}</Text>
                <Text style={styles.animeType}>{item.type}</Text>
            </TouchableOpacity>
        );
    };

    // Header
    const Header = () => (
        <View style={[styles.header, { paddingTop: insets.top + spacing.md }]}>
            <TouchableOpacity
                style={styles.backButton}
                onPress={() => navigation.goBack()}
            >
                <ArrowLeft size={20} color={colors.text} />
            </TouchableOpacity>
            <View style={styles.headerTitleContainer}>
                <Text style={styles.headerTitle}>{genreTitle}</Text>
                <Text style={styles.headerSubtitle}>
                    {animeList.length} anime found
                </Text>
            </View>
        </View>
    );

    // Footer Loading
    const FooterLoading = () => {
        if (!loadingMore) return null;
        return (
            <View style={styles.footerLoading}>
                <ActivityIndicator size="small" color={colors.primary} />
            </View>
        );
    };

    // Error State
    if (error && animeList.length === 0) {
        return (
            <View style={styles.container}>
                <Header />
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>Failed to load anime</Text>
                    <Text style={styles.errorSubtext}>{error}</Text>
                    <TouchableOpacity
                        style={styles.retryButton}
                        onPress={() => loadAnime(1)}
                    >
                        <RefreshCw size={16} color={colors.text} />
                        <Text style={styles.retryButtonText}>Retry</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Header />

            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={colors.primary} />
                </View>
            ) : (
                <FlatList
                    data={animeList}
                    keyExtractor={(item, index) => `${item.animeId}-${index}`}
                    renderItem={({ item }) => <AnimeCard item={item} />}
                    numColumns={2}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.listContent}
                    columnWrapperStyle={styles.columnWrapper}
                    onEndReached={handleLoadMore}
                    onEndReachedThreshold={0.5}
                    ListFooterComponent={FooterLoading}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyText}>No anime found</Text>
                        </View>
                    }
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing.lg,
        paddingBottom: spacing.md,
        backgroundColor: colors.glass,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: colors.surface,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: spacing.md,
    },
    headerTitleContainer: {
        flex: 1,
    },
    headerTitle: {
        color: colors.text,
        fontSize: fontSize['2xl'],
        fontWeight: '700',
    },
    headerSubtitle: {
        color: colors.textMuted,
        fontSize: fontSize.sm,
        marginTop: 2,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    listContent: {
        padding: spacing.lg,
    },
    columnWrapper: {
        justifyContent: 'space-between',
        marginBottom: spacing.lg,
    },
    animeCard: {
        width: CARD_WIDTH,
    },
    imageContainer: {
        width: '100%',
        aspectRatio: 2 / 3,
        borderRadius: borderRadius.md,
        overflow: 'hidden',
        marginBottom: spacing.sm,
        position: 'relative',
    },
    animeImage: {
        width: '100%',
        height: '100%',
    },
    scoreBadge: {
        position: 'absolute',
        top: spacing.sm,
        left: spacing.sm,
        backgroundColor: colors.overlay,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
        paddingHorizontal: spacing.sm,
        paddingVertical: 4,
        borderRadius: borderRadius.sm,
    },
    scoreText: {
        color: colors.text,
        fontSize: 11,
        fontWeight: '700',
    },
    statusBadge: {
        position: 'absolute',
        top: spacing.sm,
        right: spacing.sm,
        backgroundColor: colors.surface,
        paddingHorizontal: spacing.sm,
        paddingVertical: 4,
        borderRadius: borderRadius.sm,
    },
    statusOngoing: {
        backgroundColor: colors.primary,
    },
    statusText: {
        color: colors.text,
        fontSize: 10,
        fontWeight: '600',
    },
    animeTitle: {
        color: colors.text,
        fontSize: fontSize.sm,
        fontWeight: '600',
        marginBottom: 2,
    },
    animeType: {
        color: colors.textMuted,
        fontSize: fontSize.xs,
    },
    footerLoading: {
        paddingVertical: spacing.xl,
        alignItems: 'center',
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: spacing['3xl'],
    },
    errorText: {
        color: colors.text,
        fontSize: fontSize.xl,
        fontWeight: '600',
        marginBottom: spacing.sm,
    },
    errorSubtext: {
        color: colors.textMuted,
        fontSize: fontSize.sm,
        marginBottom: spacing.xl,
        textAlign: 'center',
    },
    retryButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.primary,
        paddingHorizontal: spacing.xl,
        paddingVertical: spacing.md,
        borderRadius: borderRadius.full,
        gap: spacing.sm,
    },
    retryButtonText: {
        color: colors.text,
        fontSize: fontSize.md,
        fontWeight: '600',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: spacing['3xl'],
    },
    emptyText: {
        color: colors.textMuted,
        fontSize: fontSize.lg,
    },
});

export default GenreListScreen;
