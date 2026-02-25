import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    ActivityIndicator,
    TouchableOpacity,
    Dimensions
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';
import { colors, spacing, fontSize } from '../theme';
import ApiService from '../services/api';
import AnimeCard from '../components/AnimeCard';

const { width } = Dimensions.get('window');

const AnimeListScreen = ({ navigation, route }) => {
    const { type, title, genreId } = route.params;
    const insets = useSafeAreaInsets();

    const [data, setData] = useState([]);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const [error, setError] = useState(null);

    const loadData = useCallback(async (pageNum) => {
        try {
            if (pageNum === 1) setLoading(true);
            else setLoadingMore(true);

            setError(null);
            let result;

            // Determine API call based on type
            switch (type) {
                case 'ongoing':
                    result = await ApiService.getOngoing(pageNum);
                    break;
                case 'recent':
                    result = await ApiService.getRecent(pageNum);
                    break;
                case 'popular':
                    result = await ApiService.getPopular(pageNum);
                    break;
                case 'genre':
                    result = await ApiService.getAnimeByGenre(genreId, pageNum);
                    break;
                case 'movies':
                    result = await ApiService.getMovies(pageNum);
                    break;
                default:
                    throw new Error('Invalid list type');
            }

            const newList = result?.animeList || [];

            // If no data returned or empty list, assume no more pages
            if (!newList || newList.length === 0) {
                setHasMore(false);
            } else {
                setData(prev => pageNum === 1 ? newList : [...prev, ...newList]);
                // Some APIs indicate max page, if not we check if list is full/standard size? 
                // For now just assume if list > 0 we might have more.
            }

        } catch (err) {
            console.log(`Error loading page ${pageNum}:`, err.message);
            // If it's a pagination error (page > 1), assume we reached the end
            if (pageNum > 1) {
                setHasMore(false);
            } else {
                setError(err.message);
            }
        } finally {
            setLoading(false);
            setLoadingMore(false);
        }
    }, [type, genreId]);

    useEffect(() => {
        loadData(1);
    }, [loadData]);

    const handleLoadMore = () => {
        if (!loadingMore && hasMore && !loading) {
            const nextPage = page + 1;
            setPage(nextPage);
            loadData(nextPage);
        }
    };

    const handleRefresh = () => {
        setPage(1);
        setHasMore(true);
        loadData(1);
    };

    const renderFooter = () => {
        if (!loadingMore) return <View style={{ height: 20 }} />;
        return (
            <View style={styles.footerLoader}>
                <ActivityIndicator size="small" color={colors.primary} />
            </View>
        );
    };

    // Card width calculation for grid (2 cols)
    // Screen width - padding / 2
    // Actually AnimeCard has fixed width. Let's override style or let FlatList handle it via columnWrapperStyle
    const gridItemStyle = {
        width: (width - spacing.lg * 3) / 2, // 2 items with 3 gaps (left, middle, right)
        marginRight: 0, // Reset default margin
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <ArrowLeft size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{title}</Text>
                <View style={{ width: 40 }} />
            </View>

            {loading ? (
                <View style={styles.centered}>
                    <ActivityIndicator size="large" color={colors.primary} />
                </View>
            ) : (
                <FlatList
                    data={data}
                    numColumns={2}
                    keyExtractor={(item, index) => item.animeId + index.toString()} // Ensure uniqueness
                    renderItem={({ item, index }) => (
                        <AnimeCard
                            item={item}
                            type={type === 'ongoing' ? 'ongoing' : 'standard'}
                            rank={type === 'popular' ? index + 1 : null} // Rough rank logic for popular list
                            style={gridItemStyle}
                            onPress={() => navigation.navigate('AnimeDetail', { animeId: item.animeId })}
                        />
                    )}
                    contentContainerStyle={styles.listContent}
                    columnWrapperStyle={styles.columnWrapper}
                    onEndReached={handleLoadMore}
                    onEndReachedThreshold={0.5}
                    ListFooterComponent={renderFooter}
                    onRefresh={handleRefresh}
                    refreshing={loading}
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
        justifyContent: 'space-between',
        paddingHorizontal: spacing.lg,
        paddingBottom: spacing.md,
        backgroundColor: colors.background,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    backButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 20,
    },
    headerTitle: {
        color: colors.text,
        fontSize: fontSize.lg,
        fontWeight: 'bold',
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    listContent: {
        padding: spacing.lg,
        paddingBottom: 100,
    },
    columnWrapper: {
        justifyContent: 'space-between',
        marginBottom: spacing.md,
    },
    footerLoader: {
        paddingVertical: spacing.md,
        alignItems: 'center',
    },
});

export default AnimeListScreen;
