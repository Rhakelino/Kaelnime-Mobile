// Home Screen - Simple & Elegant Redesign
import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Image,
    TouchableOpacity,
    FlatList,
    RefreshControl,
    Dimensions,
    ActivityIndicator,
    StatusBar,
    Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Search, Bell, Play } from 'lucide-react-native';
import { colors, spacing, borderRadius, fontSize } from '../theme';
import ApiService from '../services/api';

const { width } = Dimensions.get('window');
const FEATURED_HEIGHT = width * 1.2;
const CARD_WIDTH = width * 0.4;

import AnimeCard from '../components/AnimeCard';

// ... (keep top part imports/constants if not changed, but I see I need to replace the whole logic for using AnimeCard and navigation)
// Let's replace the whole file content to be safe and clean or just cut out the AnimeCard definition and update imports/usage?
// The tool supports replacement. I will replace the component logic parts.

const HomeScreen = ({ navigation }) => {
    const insets = useSafeAreaInsets();
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [homeData, setHomeData] = useState(null);
    const [ongoingData, setOngoingData] = useState([]);
    const [recentData, setRecentData] = useState([]);
    const [error, setError] = useState(null);

    const loadData = useCallback(async () => {
        try {
            setError(null);
            const [home, ongoing, recent] = await Promise.all([
                ApiService.getHome(),
                ApiService.getOngoing(1),
                ApiService.getRecent(1),
            ]);
            setHomeData(home);
            setOngoingData(ongoing?.animeList || []);
            setRecentData(recent?.animeList || []);
        } catch (err) {
            setError(err.message);
            console.error('Error loading home data:', err);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        loadData();
    }, [loadData]);

    const navigateToAnime = (animeId) => {
        navigation.navigate('AnimeDetail', { animeId });
    };

    // --- Components ---

    const Header = () => (
        <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
            <View>
                <Text style={styles.headerTitle}>Kaelnime</Text>
                <Text style={styles.headerSubtitle}>Discover your next favorite</Text>
            </View>
            <View style={styles.headerActions}>
                <TouchableOpacity
                    style={styles.iconButton}
                    onPress={() => navigation.navigate('Discovery')}
                >
                    <Search size={22} color={colors.text} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.iconButton}>
                    <Bell size={22} color={colors.text} />
                </TouchableOpacity>
            </View>
        </View>
    );

    const SectionHeader = ({ title, activeAction }) => (
        <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{title}</Text>
            {activeAction && (
                <TouchableOpacity onPress={activeAction}>
                    <Text style={styles.sectionAction}>Explore</Text>
                </TouchableOpacity>
            )}
        </View>
    );

    const FeaturedCarousel = ({ data }) => {
        if (!data || data.length === 0) return null;
        const scrollX = useRef(new Animated.Value(0)).current;

        return (
            <View style={styles.carouselContainer}>
                <Animated.FlatList
                    data={data}
                    horizontal
                    pagingEnabled
                    showsHorizontalScrollIndicator={false}
                    keyExtractor={(item) => item.animeId}
                    snapToInterval={width}
                    decelerationRate="fast"
                    onScroll={Animated.event(
                        [{ nativeEvent: { contentOffset: { x: scrollX } } }],
                        { useNativeDriver: true }
                    )}
                    renderItem={({ item, index }) => {
                        const inputRange = [(index - 1) * width, index * width, (index + 1) * width];
                        const scale = scrollX.interpolate({
                            inputRange,
                            outputRange: [0.92, 1, 0.92],
                            extrapolate: 'clamp',
                        });

                        return (
                            <TouchableOpacity activeOpacity={0.9} onPress={() => navigateToAnime(item.animeId)}>
                                <View style={{ width, alignItems: 'center', paddingVertical: spacing.md }}>
                                    <Animated.View style={[styles.featuredCard, { transform: [{ scale }] }]}>
                                        <Image source={{ uri: item.poster }} style={styles.featuredImage} resizeMode="cover" />
                                        <LinearGradient colors={['transparent', 'rgba(0,0,0,0.2)', 'rgba(0,0,0,0.8)']} style={styles.featuredGradient} />
                                        <View style={styles.featuredContent}>
                                            <Text style={styles.featuredRank}>#{index + 1} Trending</Text>
                                            <Text style={styles.featuredTitle} numberOfLines={2}>{item.title || item.animeTitle}</Text>
                                            <Text style={styles.featuredSubtitle}>
                                                {item.type} • {typeof item.score === 'object' ? item.score?.value : item.score}
                                            </Text>
                                        </View>
                                    </Animated.View>
                                </View>
                            </TouchableOpacity>
                        );
                    }}
                />
            </View>
        );
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    const featuredData = homeData?.top10?.animeList?.slice(0, 5) || [];

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={colors.background} />
            <ScrollView
                showsVerticalScrollIndicator={false}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
                contentContainerStyle={{ paddingBottom: 100 }}
            >
                <Header />
                <FeaturedCarousel data={featuredData} />

                {/* Section: Ongoing */}
                <View style={styles.section}>
                    <SectionHeader
                        title="Ongoing Series"
                        activeAction={() => navigation.navigate('AnimeList', { type: 'ongoing', title: 'Ongoing Series' })}
                    />
                    <FlatList
                        data={ongoingData.slice(0, 10)}
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        keyExtractor={(item) => item.animeId}
                        renderItem={({ item }) => (
                            <AnimeCard
                                item={item}
                                type="ongoing"
                                onPress={() => navigateToAnime(item.animeId)}
                            />
                        )}
                        contentContainerStyle={styles.horizontalList}
                    />
                </View>

                {/* Section: Recent */}
                <View style={styles.section}>
                    <SectionHeader
                        title="Recently Updated"
                        activeAction={() => navigation.navigate('AnimeList', { type: 'recent', title: 'Recently Updated' })}
                    />
                    <FlatList
                        data={recentData.slice(0, 10)}
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        keyExtractor={(item, index) => item.episodeId || index.toString()}
                        renderItem={({ item }) => (
                            <AnimeCard
                                item={item}
                                type="recent"
                                onPress={() => navigateToAnime(item.animeId)}
                            />
                        )}
                        contentContainerStyle={styles.horizontalList}
                    />
                </View>

                {/* Section: Top 10 Anime */}
                <View style={styles.section}>
                    <SectionHeader
                        title="Top 10 Anime"
                        activeAction={() => navigation.navigate('AnimeList', { type: 'popular', title: 'Top Anime' })}
                    />
                    <View style={styles.grid}>
                        {(homeData?.top10?.animeList || []).map((item, index) => (
                            <AnimeCard
                                key={item.animeId}
                                item={item}
                                type="standard"
                                rank={index + 1}
                                onPress={() => navigateToAnime(item.animeId)}
                            />
                        ))}
                    </View>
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

    // Header
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        paddingHorizontal: spacing.lg,
        marginBottom: spacing.md,
    },
    headerTitle: {
        color: colors.text,
        fontSize: 28, // Large, clean font
        fontWeight: 'bold',
        letterSpacing: -0.5,
    },
    headerSubtitle: {
        color: colors.textMuted,
        fontSize: fontSize.sm,
        marginTop: 2,
    },
    headerActions: {
        flexDirection: 'row',
        gap: spacing.sm,
    },
    iconButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: borderRadius.full,
        backgroundColor: colors.surface,
    },
    badge: {
        position: 'absolute',
        top: 10,
        right: 10,
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: colors.primary,
    },

    // Carousel
    carouselContainer: {
        marginBottom: spacing.xl,
    },
    featuredCard: {
        width: width - spacing.lg * 2,
        height: (width - spacing.lg * 2) * 1.3, // Aspect ratio roughly 3:4 for poster feel
        borderRadius: borderRadius.xl,
        overflow: 'hidden',
        backgroundColor: colors.surface,
        // Shadow
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 10,
    },
    featuredImage: {
        width: '100%',
        height: '100%',
    },
    featuredGradient: {
        ...StyleSheet.absoluteFillObject,
    },
    featuredContent: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: spacing.xl,
    },
    featuredRank: {
        color: colors.primary,
        fontSize: fontSize.xs,
        fontWeight: '800',
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: spacing.xs,
    },
    featuredTitle: {
        color: colors.text,
        fontSize: fontSize['2xl'],
        fontWeight: 'bold',
        marginBottom: spacing.xs,
        textShadowColor: 'rgba(0,0,0,0.5)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 4,
    },
    featuredSubtitle: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: fontSize.sm,
        fontWeight: '500',
    },

    // Sections
    section: {
        marginBottom: spacing.xl + spacing.sm,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'baseline',
        paddingHorizontal: spacing.lg,
        marginBottom: spacing.md,
    },
    sectionTitle: {
        color: colors.text,
        fontSize: fontSize.xl,
        fontWeight: '700',
        letterSpacing: -0.5,
    },
    sectionAction: {
        color: colors.primary,
        fontSize: fontSize.sm,
        fontWeight: '600',
    },
    horizontalList: {
        paddingHorizontal: spacing.lg,
        gap: spacing.md,
    },

    // Standard Card
    card: {
        width: CARD_WIDTH,
        marginRight: spacing.md, // For grid spacing if wrapped, or handling horizontal item spacing manually if not using gap
        marginBottom: spacing.md,
    },
    cardImageContainer: {
        width: '100%',
        aspectRatio: 2 / 3,
        borderRadius: borderRadius.lg,
        backgroundColor: colors.surface,
        overflow: 'hidden',
        marginBottom: spacing.sm,
    },
    cardImage: {
        width: '100%',
        height: '100%',
    },
    episodeBadge: {
        position: 'absolute',
        top: 8,
        right: 8,
        backgroundColor: 'rgba(0,0,0,0.7)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: borderRadius.sm,
        backdropFilter: 'blur(10px)', // iOS only
    },
    episodeBadgeText: {
        color: colors.text,
        fontSize: 10,
        fontWeight: 'bold',
    },
    rankBadge: {
        position: 'absolute',
        top: 0,
        left: 8,
        backgroundColor: colors.primary,
        width: 24,
        height: 30,
        justifyContent: 'center',
        alignItems: 'center',
        borderBottomLeftRadius: borderRadius.sm,
        borderBottomRightRadius: borderRadius.sm,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 4,
    },
    rankBadgeText: {
        color: colors.text,
        fontSize: 14,
        fontWeight: '900',
    },
    cardTitle: {
        color: colors.text,
        fontSize: fontSize.md,
        fontWeight: '600',
        marginBottom: 2,
    },
    cardSubtitle: {
        color: colors.textMuted,
        fontSize: fontSize.xs,
    },

    // Grid
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        paddingHorizontal: spacing.lg,
        gap: spacing.md, // Works for row and column gap
        justifyContent: 'space-between', // Distribute items
    },
});

export default HomeScreen;
