// Discovery Screen - Search and Browse by Genre
import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TextInput,
    TouchableOpacity,
    Image,
    FlatList,
    ActivityIndicator,
    Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Search, Bell, SearchX } from 'lucide-react-native';
import { colors, spacing, borderRadius, fontSize } from '../theme';
import ApiService from '../services/api';
import AnimeCard from '../components/AnimeCard';

const { width } = Dimensions.get('window');
const GENRE_CARD_WIDTH = (width - spacing.lg * 3) / 2;

// Genre images (placeholder gradients or images)
const genreImages = {
    action: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=400',
    romance: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?w=400',
    fantasy: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=400',
    comedy: 'https://images.unsplash.com/photo-1527224538127-2104bb71c51b?w=400',
    drama: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=400',
    horror: 'https://images.unsplash.com/photo-1509248961895-b8a80b5e3b2d?w=400',
    'sci-fi': 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=400',
    'slice-of-life': 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400',
};

const DiscoveryScreen = ({ navigation }) => {
    const insets = useSafeAreaInsets();
    const [searchQuery, setSearchQuery] = useState('');
    const [genres, setGenres] = useState([]);
    const [searchResults, setSearchResults] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searching, setSearching] = useState(false);

    useEffect(() => {
        loadGenres();
    }, []);

    const loadGenres = async () => {
        try {
            const data = await ApiService.getGenres();
            const genreList = data?.genreList || [];

            // Fetch representative image for each genre
            const genresWithImages = await Promise.all(genreList.map(async (genre) => {
                try {
                    // Fetch first page of anime for this genre
                    const animeData = await ApiService.getAnimeByGenre(genre.genreId);
                    const firstAnime = animeData?.animeList?.[0];
                    return {
                        ...genre,
                        image: firstAnime?.poster || null
                    };
                } catch (e) {
                    console.warn(`Failed to load image for genre ${genre.genreId}`, e);
                    return genre;
                }
            }));

            setGenres(genresWithImages);
        } catch (error) {
            console.error('Error loading genres:', error);
        } finally {
            setLoading(false);
        }
    };

    // Debounce ref for search
    const searchTimeoutRef = React.useRef(null);

    const handleSearchInput = useCallback((query) => {
        setSearchQuery(query);

        // Clear previous timeout
        if (searchTimeoutRef.current) {
            clearTimeout(searchTimeoutRef.current);
        }

        // If query is too short, clear results immediately
        if (query.length < 3) {
            setSearchResults([]);
            setSearching(false);
            return;
        }

        // Set searching state for UI feedback
        setSearching(true);

        // Debounce: wait 500ms after user stops typing
        searchTimeoutRef.current = setTimeout(async () => {
            try {
                const data = await ApiService.searchAnime(query);
                setSearchResults(data?.animeList || []);
            } catch (error) {
                console.error('Error searching:', error);
                setSearchResults([]);
            } finally {
                setSearching(false);
            }
        }, 500);
    }, []);

    // Cleanup timeout on unmount
    React.useEffect(() => {
        return () => {
            if (searchTimeoutRef.current) {
                clearTimeout(searchTimeoutRef.current);
            }
        };
    }, []);

    const navigateToAnime = (animeId) => {
        navigation.navigate('AnimeDetail', { animeId });
    };

    const navigateToGenre = (genreId, genreTitle) => {
        navigation.navigate('GenreList', { genreId, genreTitle });
    };

    // Genre Card
    const GenreCard = ({ item, index }) => {
        const genreKey = item.genreId?.toLowerCase() || '';
        // Use fetched image if available, otherwise fallback to placeholder
        const imageUrl = item.image || genreImages[genreKey] || genreImages.action;

        return (
            <TouchableOpacity
                style={styles.genreCard}
                activeOpacity={0.8}
                onPress={() => navigateToGenre(item.genreId, item.title || item.genreName)}
            >
                <Image
                    source={{ uri: imageUrl }}
                    style={styles.genreImage}
                    resizeMode="cover"
                />
                <LinearGradient
                    colors={['transparent', 'rgba(0,0,0,0.8)']}
                    style={styles.genreGradient}
                />
                <View style={styles.genreContent}>
                    <Text style={styles.genreName}>{item.title || item.genreName}</Text>
                    <View style={styles.genreTitleCount}>
                        <Text style={styles.genreCount}>Explore</Text>
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    const gridItemStyle = {
        width: (width - spacing.lg * 3) / 2,
        marginRight: 0,
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={[styles.header, { paddingTop: insets.top + spacing.lg }]}>
                <Text style={styles.headerTitle}>Discovery</Text>
                <TouchableOpacity style={styles.notificationButton}>
                    <Bell size={20} color={colors.text} />
                </TouchableOpacity>
            </View>

            {/* Search Bar */}
            <View style={styles.searchContainer}>
                <View style={styles.searchBar}>
                    <Search size={20} color={colors.textMuted} style={{ marginRight: spacing.md }} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search anime, characters..."
                        placeholderTextColor={colors.textMuted}
                        value={searchQuery}
                        onChangeText={handleSearchInput}
                    />
                    {searchQuery.length > 0 && (
                        <TouchableOpacity onPress={() => handleSearchInput('')} style={{ marginRight: spacing.sm }}>
                            <SearchX size={18} color={colors.textMuted} />
                        </TouchableOpacity>
                    )}

                </View>
            </View>

            {/* Search Results */}
            {searchQuery.length >= 3 ? (
                <View style={styles.searchResultsContainer}>
                    {searching ? (
                        <ActivityIndicator size="large" color={colors.primary} style={styles.loader} />
                    ) : searchResults.length > 0 ? (
                        <FlatList
                            data={searchResults}
                            numColumns={2}
                            keyExtractor={(item) => item.animeId}
                            renderItem={({ item, index }) => (
                                <AnimeCard
                                    item={item}
                                    style={gridItemStyle}
                                    rank={null}
                                    onPress={() => navigateToAnime(item.animeId)}
                                />
                            )}
                            contentContainerStyle={styles.searchResultsList}
                            columnWrapperStyle={styles.columnWrapper}
                            showsVerticalScrollIndicator={false}
                        />
                    ) : (
                        <View style={styles.noResults}>
                            <SearchX size={48} color={colors.textMuted} />
                            <Text style={styles.noResultsText}>No anime found</Text>
                            <Text style={styles.noResultsSubtext}>Try a different search term</Text>
                        </View>
                    )}
                </View>
            ) : (
                <ScrollView
                    style={styles.scrollView}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Browse by Genre */}
                    <View style={styles.section}>
                        <View style={styles.sectionHeaderGenre}>
                            <Text style={styles.sectionTitle}>Browse by Genre</Text>
                            <Text style={styles.sectionSubtitle}>
                                Explore new worlds through categories
                            </Text>
                        </View>
                        {loading ? (
                            <ActivityIndicator size="large" color={colors.primary} style={styles.loader} />
                        ) : (
                            <View style={styles.genreGrid}>
                                {genres.map((genre, index) => (
                                    <GenreCard key={genre.genreId} item={genre} index={index} />
                                ))}
                            </View>
                        )}
                    </View>

                    <View style={{ height: 100 }} />
                </ScrollView>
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
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: spacing.lg,
        paddingBottom: spacing.md,
        backgroundColor: colors.glass,
        zIndex: 10,
    },
    headerTitle: {
        color: colors.text,
        fontSize: fontSize['3xl'],
        fontWeight: '700',
    },
    notificationButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: colors.surface,
        justifyContent: 'center',
        alignItems: 'center',
    },
    // Search
    searchContainer: {
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
        backgroundColor: colors.glass,
        // borderBottomWidth: 1,
        // borderBottomColor: colors.border,
        zIndex: 9,
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surfaceLight,
        borderRadius: borderRadius.md, // slightly more rounded but not pill
        height: 50,
        paddingHorizontal: spacing.lg,
        borderWidth: 1,
        borderColor: colors.border,
    },
    searchInput: {
        flex: 1,
        color: colors.text,
        fontSize: fontSize.md,
        height: '100%',
    },
    // Search Results
    searchResultsContainer: {
        flex: 1,
    },
    searchResultsList: {
        padding: spacing.lg,
        paddingBottom: 100,
    },
    columnWrapper: {
        justifyContent: 'space-between',
    },
    noResults: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: spacing['3xl'],
    },
    noResultsText: {
        color: colors.text,
        fontSize: fontSize.xl,
        fontWeight: '600',
        marginTop: spacing.md,
    },
    noResultsSubtext: {
        color: colors.textMuted,
        fontSize: fontSize.sm,
        marginTop: spacing.xs,
    },
    loader: {
        padding: spacing['3xl'],
    },
    // Scroll
    scrollView: {
        flex: 1,
    },
    // Section
    section: {
        marginTop: spacing.xl,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: spacing.lg,
        marginBottom: spacing.md,
    },
    sectionHeaderGenre: {
        paddingHorizontal: spacing.lg,
        marginBottom: spacing.lg,
    },
    sectionTitle: {
        color: colors.text,
        fontSize: fontSize.xl,
        fontWeight: '700',
    },
    sectionSubtitle: {
        color: colors.textMuted,
        fontSize: fontSize.sm,
        marginTop: spacing.xs,
    },
    seeAllText: {
        color: colors.primary,
        fontSize: fontSize.sm,
        fontWeight: '600',
    },
    // Trending
    trendingList: {
        paddingHorizontal: spacing.lg,
        gap: spacing.md,
    },
    trendingTag: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 36,
        paddingHorizontal: spacing.lg,
        backgroundColor: colors.surfaceLight,
        borderRadius: borderRadius.full,
        borderWidth: 1,
        borderColor: colors.border,
        gap: spacing.xs,
    },
    trendingTagActive: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
    },
    trendingTagText: {
        color: colors.textMuted,
        fontSize: fontSize.sm,
        fontWeight: '500',
    },
    trendingTagTextActive: {
        color: colors.text,
        fontWeight: '600',
    },
    // Genre Grid
    genreGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        paddingHorizontal: spacing.lg,
        gap: spacing.lg,
    },
    genreCard: {
        width: GENRE_CARD_WIDTH,
        height: 120, // Reduced height for better fit
        borderRadius: borderRadius.md,
        overflow: 'hidden',
        marginBottom: spacing.lg,
        // Shadow
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 5,
        elevation: 4,
    },
    genreImage: {
        width: '100%',
        height: '100%',
    },
    genreGradient: {
        ...StyleSheet.absoluteFillObject,
    },
    genreContent: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: spacing.md,
        alignItems: 'flex-start',
    },
    genreName: {
        color: colors.text,
        fontSize: fontSize.lg,
        fontWeight: 'bold',
        marginBottom: 4,
        textShadowColor: 'rgba(0,0,0,0.5)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 4,
    },
    genreTitleCount: {
        backgroundColor: colors.primary,
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: borderRadius.xs,
    },
    genreCount: {
        color: colors.text,
        fontSize: 10,
        fontWeight: '700',
        textTransform: 'uppercase',
    },
});

export default DiscoveryScreen;
