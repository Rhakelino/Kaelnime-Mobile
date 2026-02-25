// Video Player Screen - Simple & Elegant Redesign
import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ActivityIndicator,
    Dimensions,
    ScrollView,
    StatusBar,
    Linking,
    Platform
} from 'react-native';
import { WebView } from 'react-native-webview';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
    ArrowLeft,
    ChevronLeft,
    ChevronRight,
    AlertCircle,
    Download,
    Share2,
    ThumbsUp,
    List,
    Settings,
    Play,
    ExternalLink,
    Tv
} from 'lucide-react-native';
import { colors, spacing, borderRadius, fontSize } from '../theme';
import ApiService from '../services/api';
import StorageService from '../services/storage';

const { width, height } = Dimensions.get('window');

const VideoPlayerScreen = ({ navigation, route }) => {
    const { episodeId, animeId, animeTitle } = route.params;
    const insets = useSafeAreaInsets();

    const [loading, setLoading] = useState(true);
    const [episode, setEpisode] = useState(null);
    const [serverUrl, setServerUrl] = useState(null);
    const [selectedServer, setSelectedServer] = useState(null);
    const [selectedQuality, setSelectedQuality] = useState(null);
    const [error, setError] = useState(null);
    const [videoLoading, setVideoLoading] = useState(false);

    // Extract all servers from qualities structure
    const extractServers = (data) => {
        const servers = [];
        const qualities = data?.server?.qualities || [];

        qualities.forEach(quality => {
            if (quality.serverList && quality.serverList.length > 0) {
                quality.serverList.forEach(server => {
                    servers.push({
                        ...server,
                        quality: quality.title,
                        serverName: server.title,
                    });
                });
            }
        });

        return servers;
    };

    const loadEpisodeDetail = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            const data = await ApiService.getEpisodeDetail(episodeId);
            setEpisode(data);

            // Use defaultStreamingUrl if available
            if (data?.defaultStreamingUrl) {
                setServerUrl(data.defaultStreamingUrl);
                setSelectedQuality('Default');
            } else {
                // Otherwise, try to load first available server
                const servers = extractServers(data);
                if (servers.length > 0) {
                    const firstServer = servers[0];
                    setSelectedServer(firstServer);
                    setSelectedQuality(firstServer.quality);
                    await loadServerUrl(firstServer.serverId);
                }
            }

            // Save to watch history
            await StorageService.addToWatchHistory({
                animeId,
                animeTitle: animeTitle || data?.animeId,
                currentEpisodeId: episodeId,
                poster: data?.poster,
            });
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [episodeId]);

    const loadServerUrl = async (serverId) => {
        try {
            setVideoLoading(true);
            const data = await ApiService.getServerUrl(serverId);
            const url = data?.url || data;
            if (typeof url === 'string') {
                setServerUrl(url);
            }
        } catch (err) {
            console.error('Error loading server URL:', err);
            setError('Failed to load video server');
        } finally {
            setVideoLoading(false);
        }
    };

    useEffect(() => {
        loadEpisodeDetail();
    }, [loadEpisodeDetail]);

    const handleServerChange = async (server) => {
        setSelectedServer(server);
        setSelectedQuality(server.quality);
        setServerUrl(null);
        await loadServerUrl(server.serverId);
    };

    const handleUseDefaultStream = () => {
        if (episode?.defaultStreamingUrl) {
            setServerUrl(episode.defaultStreamingUrl);
            setSelectedServer(null);
            setSelectedQuality('Default');
        }
    };

    const handlePrevEpisode = () => {
        const prevEp = episode?.prevEpisode;
        if (prevEp) {
            navigation.replace('VideoPlayer', {
                episodeId: prevEp.episodeId,
                animeId,
                animeTitle,
            });
        }
    };

    const handleNextEpisode = () => {
        const nextEp = episode?.nextEpisode;
        if (nextEp) {
            navigation.replace('VideoPlayer', {
                episodeId: nextEp.episodeId,
                animeId,
                animeTitle,
            });
        }
    };

    const handleOpenDownload = (url) => {
        Linking.openURL(url);
    };

    // Ad Blocker JS (Same as before, kept for functionality)
    const injectedJS = `
    (function() {
      const adSelectors = ['.ads', '.ad', '[class*="ads"]', '[id*="ads"]', 'iframe[src*="ads"]'];
      function removeAds() {
        adSelectors.forEach(sel => {
          try { document.querySelectorAll(sel).forEach(el => el.style.display = 'none'); } catch(e) {}
        });
      }
      setInterval(removeAds, 1000);
      const style = document.createElement('style');
      style.textContent = '.ads, .ad { display: none !important; }';
      document.head.appendChild(style);
      
      // Video full width
      const video = document.querySelector('video');
      if (video) {
        video.style.cssText = 'width: 100% !important; height: 100% !important; object-fit: contain !important;';
      }
      document.body.style.backgroundColor = '#000';
    })();
    true;
  `;

    const servers = extractServers(episode);
    const hasPrev = episode?.hasPrevEpisode;
    const hasNext = episode?.hasNextEpisode;
    const downloadFormats = episode?.downloadUrl?.formats || [];

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <StatusBar barStyle="light-content" backgroundColor="#000" />
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    if (error && !episode) {
        return (
            <View style={styles.errorContainer}>
                <StatusBar barStyle="light-content" backgroundColor="#000" />
                <Text style={styles.errorText}>Failed to load episode</Text>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButtonError}>
                    <Text style={styles.backButtonText}>Go Back</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#000" />

            {/* Video Player Header */}
            <View style={[styles.header, { top: insets.top }]}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <ArrowLeft size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle} numberOfLines={1}>
                    {animeTitle} - Ep {episode?.title}
                </Text>
                <View style={{ width: 40 }} />
            </View>

            {/* Video Player Container */}
            <View style={styles.playerContainer}>
                {serverUrl && !videoLoading ? (
                    <WebView
                        source={{ uri: serverUrl }}
                        style={styles.webview}
                        allowsFullscreenVideo={true}
                        allowsInlineMediaPlayback={true}
                        mediaPlaybackRequiresUserAction={false}
                        javaScriptEnabled={true}
                        domStorageEnabled={true}
                        injectedJavaScript={injectedJS}
                        startInLoadingState={true}
                        renderLoading={() => (
                            <View style={styles.webviewLoading}>
                                <ActivityIndicator size="large" color={colors.primary} />
                            </View>
                        )}
                    />
                ) : (
                    <View style={styles.noVideoContainer}>
                        {videoLoading ? (
                            <ActivityIndicator size="large" color={colors.primary} />
                        ) : (
                            <View style={{ alignItems: 'center', gap: 10 }}>
                                <AlertCircle size={40} color={colors.textMuted} />
                                <Text style={styles.noVideoText}>Select a server to play</Text>
                            </View>
                        )}
                    </View>
                )}
            </View>

            {/* Controls & Content */}
            <ScrollView style={styles.contentScroll} contentContainerStyle={{ paddingBottom: 100 }}>
                {/* Episode Nav Control */}
                <View style={styles.controlBar}>
                    <TouchableOpacity
                        style={[styles.navBtn, !hasPrev && styles.disabledBtn]}
                        onPress={handlePrevEpisode}
                        disabled={!hasPrev}
                    >
                        <ChevronLeft size={20} color={hasPrev ? colors.text : colors.textMuted} />
                        <Text style={[styles.navBtnText, !hasPrev && styles.navBtnTextDisabled]}>Prev</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.navBtn, !hasNext && styles.disabledBtn]}
                        onPress={handleNextEpisode}
                        disabled={!hasNext}
                    >
                        <Text style={[styles.navBtnText, !hasNext && styles.navBtnTextDisabled]}>Next</Text>
                        <ChevronRight size={20} color={hasNext ? colors.text : colors.textMuted} />
                    </TouchableOpacity>
                </View>

                {/* Meta Info */}
                <View style={styles.metaSection}>
                    <Text style={styles.animeTitle}>{episode?.title}</Text>
                    <Text style={styles.releaseDate}>{episode?.releasedOn || 'Recently Updated'}</Text>

                    <View style={styles.actionRow}>
                        <TouchableOpacity style={styles.actionItem}>
                            <ThumbsUp size={20} color={colors.textSecondary} />
                            <Text style={styles.actionText}>Like</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.actionItem}
                            onPress={() => navigation.navigate('AnimeDetail', { animeId: episode?.animeId || animeId })}
                        >
                            <List size={20} color={colors.textSecondary} />
                            <Text style={styles.actionText}>Episodes</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.actionItem}>
                            <Share2 size={20} color={colors.textSecondary} />
                            <Text style={styles.actionText}>Share</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Servers */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Settings size={18} color={colors.primary} />
                        <Text style={styles.sectionTitle}>Stream Server</Text>
                    </View>

                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
                        {episode?.defaultStreamingUrl && (
                            <TouchableOpacity
                                style={[
                                    styles.serverChip,
                                    selectedQuality === 'Default' && styles.serverChipActive
                                ]}
                                onPress={handleUseDefaultStream}
                            >
                                <Play size={14} color={selectedQuality === 'Default' ? colors.text : colors.textSecondary} fill={selectedQuality === 'Default' ? colors.text : 'transparent'} />
                                <Text style={[
                                    styles.serverChipText,
                                    selectedQuality === 'Default' && styles.serverChipTextActive
                                ]}>Auto (Fast)</Text>
                            </TouchableOpacity>
                        )}

                        {servers.map((server, idx) => {
                            const isActive = selectedServer?.serverId === server.serverId;
                            return (
                                <TouchableOpacity
                                    key={idx}
                                    style={[
                                        styles.serverChip,
                                        isActive && styles.serverChipActive
                                    ]}
                                    onPress={() => handleServerChange(server)}
                                >
                                    <Text style={[
                                        styles.serverChipText,
                                        isActive && styles.serverChipTextActive
                                    ]}>{server.serverName} - {server.quality}</Text>
                                </TouchableOpacity>
                            )
                        })}
                    </ScrollView>
                </View>

                {/* Downloads */}
                {downloadFormats.length > 0 && (
                    <View style={styles.section}>
                        <View style={styles.sectionHeader}>
                            <Download size={18} color={colors.primary} />
                            <Text style={styles.sectionTitle}>Download</Text>
                        </View>

                        {downloadFormats.map((fmt, idx) => (
                            <View key={idx} style={styles.dlGroup}>
                                <Text style={styles.dlRes}>{fmt.title}</Text>
                                <View style={styles.dlRow}>
                                    {fmt.qualities?.map((q, qIdx) => (
                                        <View key={qIdx} style={styles.dlItem}>
                                            <Text style={styles.dlQual}>{q.title}</Text>
                                            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                                                {q.urls?.map((link, lIdx) => (
                                                    <TouchableOpacity
                                                        key={lIdx}
                                                        style={styles.dlLink}
                                                        onPress={() => handleOpenDownload(link.url)}
                                                    >
                                                        <Text style={styles.dlLinkText}>{link.title}</Text>
                                                        <ExternalLink size={10} color={colors.primary} />
                                                    </TouchableOpacity>
                                                ))}
                                            </View>
                                        </View>
                                    ))}
                                </View>
                            </View>
                        ))}
                    </View>
                )}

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
        backgroundColor: '#000',
        justifyContent: 'center',
        alignItems: 'center',
    },
    errorContainer: {
        flex: 1,
        backgroundColor: '#000',
        justifyContent: 'center',
        alignItems: 'center',
    },
    errorText: {
        color: '#fff',
        fontSize: 16,
        marginBottom: 20,
    },
    backButtonError: {
        padding: 10,
    },
    backButtonText: {
        color: colors.primary,
    },

    // Header
    header: {
        position: 'absolute',
        zIndex: 50,
        left: 0,
        right: 0,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: spacing.lg,
        height: 60,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        backdropFilter: 'blur(10px)',
    },
    headerTitle: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
        textShadowColor: 'rgba(0,0,0,0.8)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 4,
        flex: 1,
        textAlign: 'center',
    },

    // Player
    playerContainer: {
        width: '100%',
        height: height * 0.35, // 35% height for player
        backgroundColor: '#000',
        marginTop: 0, // Should be top 0
    },
    webview: {
        flex: 1,
        backgroundColor: '#000',
    },
    webviewLoading: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: '#000',
        justifyContent: 'center',
        alignItems: 'center',
    },
    noVideoContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#111',
    },
    noVideoText: {
        color: colors.textMuted,
        marginTop: 10,
    },

    // Content
    contentScroll: {
        flex: 1,
    },
    controlBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between', // Changed to space-between for better alignment
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.lg,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    navBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        backgroundColor: colors.surface,
        borderRadius: borderRadius.full,
        gap: 4,
        minWidth: 90,
        justifyContent: 'center',
    },
    navBtnText: {
        color: colors.text,
        fontSize: fontSize.sm,
        fontWeight: '600',
    },
    navBtnTextDisabled: {
        color: colors.textMuted,
    },
    disabledBtn: {
        opacity: 0.5,
    },
    episodeTitleText: {
        color: colors.text,
        fontSize: fontSize.md,
        fontWeight: '700',
    },

    // Meta
    metaSection: {
        padding: spacing.lg,
    },
    animeTitle: {
        color: colors.text,
        fontSize: 20,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 4,
    },
    releaseDate: {
        color: colors.textMuted,
        fontSize: 12,
        textAlign: 'center',
        marginBottom: spacing.lg,
    },
    actionRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: spacing.xl,
    },
    actionItem: {
        alignItems: 'center',
        gap: 6,
    },
    actionText: {
        color: colors.textSecondary,
        fontSize: 11,
    },

    // Sections
    section: {
        paddingHorizontal: spacing.lg,
        marginBottom: spacing.xl,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        marginBottom: spacing.md,
    },
    sectionTitle: {
        color: colors.text,
        fontSize: 16,
        fontWeight: '600',
    },

    // Server Chips
    serverChip: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surface,
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 12,
        gap: 8,
        borderWidth: 1,
        borderColor: colors.border,
    },
    serverChipActive: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
    },
    serverChipText: {
        color: colors.textSecondary,
        fontSize: 13,
        fontWeight: '500',
    },
    serverChipTextActive: {
        color: colors.text,
        fontWeight: '700',
    },

    // Download
    dlGroup: {
        marginBottom: spacing.md,
        backgroundColor: colors.surface,
        padding: spacing.md,
        borderRadius: borderRadius.md,
    },
    dlRes: {
        color: colors.text,
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: spacing.sm,
    },
    dlQual: {
        color: colors.textMuted,
        fontSize: 12,
        marginBottom: 4,
    },
    dlLink: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.background,
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 6,
        gap: 6,
        borderWidth: 1,
        borderColor: colors.border,
        marginBottom: 8,
    },
    dlLinkText: {
        color: colors.primary,
        fontSize: 12,
        fontWeight: '600',
    },
});

export default VideoPlayerScreen;
