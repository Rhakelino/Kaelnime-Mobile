import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { colors, spacing, borderRadius, fontSize } from '../theme';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width * 0.4;

const AnimeCard = ({ item, type = 'standard', rank, onPress, style }) => {
    // Helper for Recent titles or fallback
    let title = item.title || item.animeTitle || item.name;
    if (!title && item.episodeId) {
        const parts = item.episodeId.split('-episode-')[0] || item.episodeId.split('-ep-')[0];
        title = parts?.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) || 'Unknown Title';
    }

    // Subtitle logic
    let subtitle = item.releasedOn;
    if (item.episodeNumber) {
        subtitle = `Episode ${item.episodeNumber}`;
    } else if (item.score) {
        // Handle score object or string
        const scoreVal = typeof item.score === 'object' ? item.score.value : item.score;
        subtitle = `Score: ${scoreVal}`;
    }

    // Determine poster (sometimes API gives different field names)
    const posterUri = item.poster || item.imgUrl || item.thumb;

    return (
        <TouchableOpacity
            style={[styles.card, style]}
            onPress={onPress}
            activeOpacity={0.7}
        >
            <View style={styles.cardImageContainer}>
                <Image
                    source={{ uri: posterUri }}
                    style={styles.cardImage}
                    resizeMode="cover"
                />

                {/* Episode Badge for Ongoing/Recent */}
                {/* (logic: if type is ongoing/recent OR if item clearly has episodeNumber) */}
                {(type === 'ongoing' || type === 'recent') && item.episodeNumber && (
                    <View style={styles.episodeBadge}>
                        <Text style={styles.episodeBadgeText}>EP {item.episodeNumber}</Text>
                    </View>
                )}

                {/* Rank Badge */}
                {(rank || item.rank) && (
                    <View style={styles.rankBadge}>
                        <Text style={styles.rankBadgeText}>{rank || item.rank}</Text>
                    </View>
                )}
            </View>
            <Text style={styles.cardTitle} numberOfLines={1}>{title}</Text>
            {subtitle && <Text style={styles.cardSubtitle} numberOfLines={1}>{subtitle}</Text>}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    card: {
        width: CARD_WIDTH,
        marginRight: spacing.md,
        marginBottom: spacing.md,
    },
    cardImageContainer: {
        width: '100%',
        aspectRatio: 2 / 3,
        borderRadius: borderRadius.lg,
        backgroundColor: colors.surface,
        overflow: 'hidden',
        marginBottom: spacing.sm,
        // Shadow
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 5,
        elevation: 3,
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
        // Shadow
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
});

export default AnimeCard;
