// Episode List Screen
import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Image,
    TextInput,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, Play, Search, Download } from 'lucide-react-native';
import { colors, spacing, borderRadius, fontSize } from '../theme';

const EpisodeListScreen = ({ navigation, route }) => {
    const { animeTitle, episodeList, animePoster, animeId } = route.params;
    const insets = useSafeAreaInsets();
    const [searchQuery, setSearchQuery] = useState('');

    const filteredEpisodes = episodeList?.filter(ep =>
        (ep.title?.toString() || '').includes(searchQuery)
    ) || [];

    const handlePlayEpisode = (episodeId) => {
        navigation.navigate('VideoPlayer', {
            episodeId,
            animeId,
            animeTitle,
        });
    };

    const renderEpisodeItem = ({ item, index }) => (
        <TouchableOpacity
            style={styles.episodeItem}
            onPress={() => handlePlayEpisode(item.episodeId)}
            activeOpacity={0.7}
        >
            <View style={styles.episodeThumbnail}>
                <Image
                    source={{ uri: animePoster }}
                    style={styles.episodeThumbnailImage}
                    resizeMode="cover"
                />
                <View style={styles.episodePlayOverlay}>
                    <Play size={20} color={colors.text} fill={colors.text} />
                </View>
            </View>
            <View style={styles.episodeInfo}>
                <Text style={styles.episodeTitle} numberOfLines={1}>
                    Episode {item.title}
                </Text>
                <Text style={styles.episodeSubtitle} numberOfLines={1}>

                </Text>
                <Text style={styles.episodeMeta}>
                    {item.releasedOn || 'Released'}
                </Text>
            </View>
            <TouchableOpacity style={styles.downloadButton}>
                <Download size={20} color={colors.textMuted} />
            </TouchableOpacity>
        </TouchableOpacity>
    );

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <ArrowLeft size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle} numberOfLines={1}>
                    {animeTitle}
                </Text>
            </View>

            {/* Search Bar */}
            <View style={styles.searchContainer}>
                <View style={styles.searchBar}>
                    <Search size={20} color={colors.textMuted} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search episode number..."
                        placeholderTextColor={colors.textMuted}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        keyboardType="numeric"
                    />
                </View>
            </View>

            {/* List */}
            <FlatList
                data={filteredEpisodes}
                renderItem={renderEpisodeItem}
                keyExtractor={(item) => item.episodeId}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                getItemLayout={(data, index) => (
                    { length: 100, offset: 100 * index, index }
                )}
                initialNumToRender={10}
            />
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
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    backButton: {
        marginRight: spacing.md,
        padding: spacing.xs,
    },
    headerTitle: {
        flex: 1,
        color: colors.text,
        fontSize: fontSize.lg,
        fontWeight: '700',
    },
    searchContainer: {
        padding: spacing.lg,
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surface,
        borderRadius: borderRadius.md,
        paddingHorizontal: spacing.md,
        height: 48,
        borderWidth: 1,
        borderColor: colors.border,
        gap: spacing.sm,
    },
    searchInput: {
        flex: 1,
        color: colors.text,
        fontSize: fontSize.md,
        height: '100%',
    },
    listContent: {
        paddingHorizontal: spacing.lg,
        paddingBottom: spacing.xl,
    },
    episodeItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: spacing.md,
        backgroundColor: colors.surface,
        borderRadius: borderRadius.md,
        padding: spacing.sm,
        borderWidth: 1,
        borderColor: colors.border,
    },
    episodeThumbnail: {
        width: 100,
        aspectRatio: 16 / 9,
        borderRadius: borderRadius.sm,
        overflow: 'hidden',
        position: 'relative',
        backgroundColor: colors.background,
    },
    episodeThumbnailImage: {
        width: '100%',
        height: '100%',
        opacity: 0.7,
    },
    episodePlayOverlay: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'center',
        alignItems: 'center',
    },
    episodeInfo: {
        flex: 1,
        marginLeft: spacing.md,
        justifyContent: 'center',
    },
    episodeTitle: {
        color: colors.text,
        fontSize: fontSize.md,
        fontWeight: '700',
        marginBottom: 2,
    },
    episodeSubtitle: {
        color: colors.textSecondary,
        fontSize: fontSize.sm,
        marginBottom: 4,
    },
    episodeMeta: {
        color: colors.textMuted,
        fontSize: fontSize.xs,
    },
    downloadButton: {
        padding: spacing.sm,
    },
});

export default EpisodeListScreen;
