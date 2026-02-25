// Profile Screen with Lucide icons
import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { User, Bell, Download, Palette, Settings, HelpCircle, FileText, LogOut, ChevronRight } from 'lucide-react-native';
import { colors, spacing, borderRadius, fontSize } from '../theme';

const ProfileScreen = ({ navigation }) => {
    const insets = useSafeAreaInsets();

    const menuItems = [
        { icon: User, label: 'Edit Profile', onPress: () => { } },
        { icon: Bell, label: 'Notifications', onPress: () => { } },
        { icon: Download, label: 'Downloads', onPress: () => { } },
        { icon: Palette, label: 'Appearance', onPress: () => { } },
        { icon: Settings, label: 'Settings', onPress: () => { } },
        { icon: HelpCircle, label: 'Help & Support', onPress: () => { } },
        { icon: FileText, label: 'Terms & Privacy', onPress: () => { } },
    ];

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={[styles.header, { paddingTop: insets.top + spacing.lg }]}>
                <Text style={styles.headerTitle}>Profile</Text>
            </View>

            <ScrollView
                style={styles.scrollView}
                showsVerticalScrollIndicator={false}
            >
                {/* Profile Card */}
                <View style={styles.profileCard}>
                    <View style={styles.avatarContainer}>
                        <View style={styles.avatar}>
                            <User size={40} color={colors.text} />
                        </View>
                        <View style={styles.premiumBadge}>
                            <Text style={styles.premiumText}>FREE</Text>
                        </View>
                    </View>
                    <Text style={styles.userName}>Anime Fan</Text>
                    <Text style={styles.userEmail}>user@example.com</Text>

                    <View style={styles.statsContainer}>
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>12</Text>
                            <Text style={styles.statLabel}>Watching</Text>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>48</Text>
                            <Text style={styles.statLabel}>Completed</Text>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>156</Text>
                            <Text style={styles.statLabel}>Hours</Text>
                        </View>
                    </View>
                </View>

                {/* Menu Items */}
                <View style={styles.menuContainer}>
                    {menuItems.map((item, index) => {
                        const IconComponent = item.icon;
                        return (
                            <TouchableOpacity
                                key={index}
                                style={styles.menuItem}
                                onPress={item.onPress}
                            >
                                <View style={styles.menuIconContainer}>
                                    <IconComponent size={18} color={colors.textMuted} />
                                </View>
                                <Text style={styles.menuLabel}>{item.label}</Text>
                                <ChevronRight size={20} color={colors.textMuted} />
                            </TouchableOpacity>
                        );
                    })}
                </View>

                {/* Logout Button */}
                <TouchableOpacity style={styles.logoutButton}>
                    <LogOut size={18} color={colors.error} />
                    <Text style={styles.logoutText}>Sign Out</Text>
                </TouchableOpacity>

                <Text style={styles.versionText}>Kaelnime v1.0.0</Text>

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
    scrollView: {
        flex: 1,
    },
    profileCard: {
        alignItems: 'center',
        padding: spacing['2xl'],
        marginHorizontal: spacing.lg,
        marginTop: spacing.lg,
        backgroundColor: colors.surface,
        borderRadius: borderRadius.xl,
        borderWidth: 1,
        borderColor: colors.border,
    },
    avatarContainer: {
        position: 'relative',
        marginBottom: spacing.lg,
    },
    avatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: colors.surfaceLight,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
        borderColor: colors.primary + '50',
    },
    premiumBadge: {
        position: 'absolute',
        bottom: -4,
        right: -4,
        backgroundColor: colors.surfaceLight,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.full,
        borderWidth: 2,
        borderColor: colors.surface,
    },
    premiumText: {
        color: colors.textMuted,
        fontSize: fontSize.xs,
        fontWeight: '700',
    },
    userName: {
        color: colors.text,
        fontSize: fontSize['2xl'],
        fontWeight: '700',
        marginBottom: spacing.xs,
    },
    userEmail: {
        color: colors.textMuted,
        fontSize: fontSize.sm,
        marginBottom: spacing.xl,
    },
    statsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '100%',
        justifyContent: 'center',
    },
    statItem: {
        alignItems: 'center',
        paddingHorizontal: spacing.xl,
    },
    statValue: {
        color: colors.text,
        fontSize: fontSize['2xl'],
        fontWeight: '700',
    },
    statLabel: {
        color: colors.textMuted,
        fontSize: fontSize.xs,
        marginTop: spacing.xs,
    },
    statDivider: {
        width: 1,
        height: 40,
        backgroundColor: colors.border,
    },
    menuContainer: {
        margin: spacing.lg,
        backgroundColor: colors.surface,
        borderRadius: borderRadius.xl,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: colors.border,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: spacing.lg,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    menuIconContainer: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: colors.surfaceLight,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: spacing.md,
    },
    menuLabel: {
        flex: 1,
        color: colors.text,
        fontSize: fontSize.md,
        fontWeight: '500',
    },
    logoutButton: {
        marginHorizontal: spacing.lg,
        marginTop: spacing.sm,
        padding: spacing.lg,
        backgroundColor: colors.surface,
        borderRadius: borderRadius.lg,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.md,
        borderWidth: 1,
        borderColor: colors.error + '30',
    },
    logoutText: {
        color: colors.error,
        fontSize: fontSize.md,
        fontWeight: '600',
    },
    versionText: {
        color: colors.textMuted,
        fontSize: fontSize.xs,
        textAlign: 'center',
        marginTop: spacing.xl,
    },
});

export default ProfileScreen;
