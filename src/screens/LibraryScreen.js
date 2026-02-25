// Library Screen - Watch History, Favorites, and Watchlist
import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Image,
    RefreshControl,
    Dimensions,
    Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Search, Play, BookOpen, Trash2, X } from 'lucide-react-native';
import { colors, spacing, borderRadius, fontSize } from '../theme';
import StorageService from '../services/storage';

const { width } = Dimensions.get('window');

const TABS = [
    { id: 'watching', label: 'Watching' },
    { id: 'planToWatch', label: 'Plan to Watch' },
];

const LibraryScreen = ({ navigation }) => {
    const insets = useSafeAreaInsets();
    const [activeTab, setActiveTab] = useState('watching');
    const [watchHistory, setWatchHistory] = useState([]);
    const [watchlist, setWatchlist] = useState([]);
    const [refreshing, setRefreshing] = useState(false);

    const loadData = useCallback(async () => {
        try {
            const [history, list] = await Promise.all([
                StorageService.getWatchHistory(),
                StorageService.getWatchlist(),
            ]);
            setWatchHistory(history);
            setWatchlist(list);
        } catch (error) {
            console.error('Error loading library data:', error);
        } finally {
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

    const handleDeleteItem = async (animeId) => {
        try {
            switch (activeTab) {
                case 'watching':
                    const updatedHistory = await StorageService.removeFromWatchHistory(animeId);
                    setWatchHistory(updatedHistory);
                    break;
                case 'planToWatch':
                    const updatedList = await StorageService.removeFromWatchlist(animeId);
                    setWatchlist(updatedList);
                    break;
            }
        } catch (error) {
            console.error('Error deleting item:', error);
        }
    };

    const handleClearAll = () => {
        const tabLabel = activeTab === 'watching' ? 'watch history'
            : activeTab === 'completed' ? 'favorites' : 'watchlist';

        Alert.alert(
            'Clear All',
            `Are you sure you want to clear all ${tabLabel}? This cannot be undone.`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Clear All',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            switch (activeTab) {
                                case 'watching':
                                    await StorageService.clearWatchHistory();
                                    setWatchHistory([]);
                                    break;
                                case 'planToWatch':
                                    // Clear watchlist
                                    const list = await StorageService.getWatchlist();
                                    for (const item of list) {
                                        await StorageService.removeFromWatchlist(item.animeId);
                                    }
                                    setWatchlist([]);
                                    break;
                            }
                        } catch (error) {
                            console.error('Error clearing all:', error);
                        }
                    },
                },
            ]
        );
    };

    const getCurrentData = () => {
        switch (activeTab) {
            case 'watching':
                return watchHistory;
            case 'planToWatch':
                return watchlist;
            default:
                return [];
        }
    };

    const getProgressLabel = (progress) => {
        if (progress >= 95) return 'Credits rolling';
        if (progress >= 80) return 'Almost finished';
        if (progress <= 10) return 'Just started';
        return `${Math.round(progress)}% watched`;
    };

    // Anime Card with Progress
    const AnimeCard = ({ item }) => {
        const progress = item.progress || Math.random() * 100; // Demo progress

        return (
            <TouchableOpacity
                style={styles.animeCard}
                activeOpacity={0.8}
                onPress={() => navigateToAnime(item.animeId)}
            >
                <View style={styles.animeImageContainer}>
                    <Image
                        source={{ uri: item.poster }}
                        style={styles.animeImage}
                        resizeMode="cover"
                    />
                </View>
                <View style={styles.animeInfo}>
                    <View style={styles.animeHeader}>
                        <Text style={styles.animeTitle} numberOfLines={1}>
                            {item.animeTitle || item.title}
                        </Text>
                    </View>
                    <Text style={styles.episodeInfo}>
                        Ep {item.currentEpisode || '1'}/{item.totalEpisodes || '?'}
                    </Text>
                    <View style={styles.progressContainer}>
                        <View style={styles.progressBar}>
                            <View
                                style={[styles.progressFill, { width: `${progress}%` }]}
                            />
                        </View>
                        <Text style={styles.progressLabel}>{getProgressLabel(progress)}</Text>
                    </View>
                </View>
                <View style={styles.cardActions}>
                    <TouchableOpacity
                        style={styles.deleteButton}
                        onPress={() => {
                            Alert.alert(
                                'Remove',
                                `Remove "${item.animeTitle || item.title}" from your list?`,
                                [
                                    { text: 'Cancel', style: 'cancel' },
                                    { text: 'Remove', style: 'destructive', onPress: () => handleDeleteItem(item.animeId) },
                                ]
                            );
                        }}
                    >
                        <X size={18} color={colors.textMuted} />
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.playButton}
                        onPress={() => navigateToAnime(item.animeId)}
                    >
                        <Play size={20} color={colors.primary} fill={colors.primary} />
                    </TouchableOpacity>
                </View>
            </TouchableOpacity>
        );
    };

    // Empty State
    const EmptyState = () => (
        <View style={styles.emptyState}>
            <BookOpen size={64} color={colors.textMuted} />
            <Text style={styles.emptyTitle}>Nothing here yet</Text>
            <Text style={styles.emptySubtext}>
                {activeTab === 'watching'
                    ? 'Start watching anime to see them here'
                    : 'Add anime to your watchlist'}
            </Text>
            <TouchableOpacity
                style={styles.browseButton}
                onPress={() => navigation.navigate('Discovery')}
            >
                <Text style={styles.browseButtonText}>Browse Anime</Text>
            </TouchableOpacity>
        </View>
    );

    const displayData = getCurrentData();

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={[styles.header, { paddingTop: insets.top + spacing.lg }]}>
                <Text style={styles.headerTitle}>My Library</Text>
                <View style={styles.headerActions}>
                    {getCurrentData().length > 0 && (
                        <TouchableOpacity
                            style={styles.clearButton}
                            onPress={handleClearAll}
                        >
                            <Trash2 size={18} color={colors.error || '#EF4444'} />
                        </TouchableOpacity>
                    )}
                    <TouchableOpacity style={styles.searchButton}>
                        <Search size={20} color={colors.text} />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Tabs */}
            <View style={styles.tabContainer}>
                <View style={styles.tabBar}>
                    {TABS.map((tab) => (
                        <TouchableOpacity
                            key={tab.id}
                            style={[
                                styles.tab,
                                activeTab === tab.id && styles.tabActive,
                            ]}
                            onPress={() => setActiveTab(tab.id)}
                        >
                            <Text
                                style={[
                                    styles.tabText,
                                    activeTab === tab.id && styles.tabTextActive,
                                ]}
                            >
                                {tab.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            {/* Content */}
            <ScrollView
                style={styles.scrollView}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor={colors.primary}
                        colors={[colors.primary]}
                    />
                }
            >
                {displayData.length === 0 ? (
                    <EmptyState />
                ) : (
                    <View style={styles.cardList}>
                        {displayData.map((item) => (
                            <AnimeCard key={item.animeId} item={item} />
                        ))}
                    </View>
                )}
                <View style={{ height: 100 }} />
            </ScrollView>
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
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    headerTitle: {
        color: colors.text,
        fontSize: fontSize['3xl'],
        fontWeight: '700',
    },
    searchButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: colors.surface,
        justifyContent: 'center',
        alignItems: 'center',
    },
    searchIcon: {
        fontSize: 18,
    },
    // Tabs
    tabContainer: {
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
        backgroundColor: colors.glass,
    },
    tabBar: {
        flexDirection: 'row',
        backgroundColor: colors.surfaceLight,
        borderRadius: borderRadius.full,
        padding: 4,
    },
    tab: {
        flex: 1,
        paddingVertical: spacing.md,
        alignItems: 'center',
        borderRadius: borderRadius.full,
    },
    tabActive: {
        backgroundColor: colors.primary,
    },
    tabText: {
        color: colors.textMuted,
        fontSize: fontSize.sm,
        fontWeight: '500',
    },
    tabTextActive: {
        color: colors.text,
        fontWeight: '600',
    },
    // Content
    scrollView: {
        flex: 1,
    },
    cardList: {
        padding: spacing.lg,
        gap: spacing.md,
    },
    // Anime Card
    animeCard: {
        flexDirection: 'row',
        backgroundColor: colors.surface,
        borderRadius: borderRadius.lg,
        padding: spacing.md,
        borderWidth: 1,
        borderColor: colors.border,
    },
    animeImageContainer: {
        width: 80,
        height: 112,
        borderRadius: borderRadius.md,
        overflow: 'hidden',
    },
    animeImage: {
        width: '100%',
        height: '100%',
    },
    animeInfo: {
        flex: 1,
        marginLeft: spacing.lg,
        justifyContent: 'center',
    },
    animeHeader: {
        marginBottom: spacing.xs,
    },
    animeTitle: {
        color: colors.text,
        fontSize: fontSize.lg,
        fontWeight: '700',
    },
    episodeInfo: {
        color: colors.primary,
        fontSize: fontSize.sm,
        fontWeight: '500',
        opacity: 0.8,
        marginBottom: spacing.md,
    },
    progressContainer: {
        marginRight: spacing.lg,
    },
    progressBar: {
        height: 6,
        backgroundColor: colors.surfaceLight,
        borderRadius: 3,
        overflow: 'hidden',
        marginBottom: spacing.xs,
    },
    progressFill: {
        height: '100%',
        backgroundColor: colors.primary,
        borderRadius: 3,
    },
    progressLabel: {
        color: colors.textMuted,
        fontSize: fontSize.xs,
    },
    playButton: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: colors.primary + '20',
        justifyContent: 'center',
        alignItems: 'center',
        alignSelf: 'center',
    },
    playIcon: {
        color: colors.primary,
        fontSize: 20,
    },
    // Empty State
    emptyState: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: spacing['4xl'],
        marginTop: spacing['4xl'],
    },
    emptyIcon: {
        fontSize: 64,
        marginBottom: spacing.lg,
    },
    emptyTitle: {
        color: colors.text,
        fontSize: fontSize.xl,
        fontWeight: '700',
        marginBottom: spacing.sm,
    },
    emptySubtext: {
        color: colors.textMuted,
        fontSize: fontSize.sm,
        textAlign: 'center',
        marginBottom: spacing.xl,
    },
    browseButton: {
        backgroundColor: colors.primary,
        paddingHorizontal: spacing.xl,
        paddingVertical: spacing.md,
        borderRadius: borderRadius.full,
    },
    browseButtonText: {
        color: colors.text,
        fontSize: fontSize.md,
        fontWeight: '600',
    },
    // Header Actions
    headerActions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },
    clearButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(239, 68, 68, 0.15)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    // Card Actions
    cardActions: {
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingLeft: spacing.sm,
    },
    deleteButton: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: colors.surfaceLight,
        justifyContent: 'center',
        alignItems: 'center',
    },
});

export default LibraryScreen;
