// Typography styles for Kaelnime

import { Platform } from 'react-native';

export const fontFamily = {
    regular: Platform.select({
        ios: 'System',
        android: 'Roboto',
    }),
    medium: Platform.select({
        ios: 'System',
        android: 'Roboto',
    }),
    bold: Platform.select({
        ios: 'System',
        android: 'Roboto',
    }),
};

export const fontSize = {
    xs: 10,
    sm: 12,
    md: 14,
    lg: 16,
    xl: 18,
    '2xl': 20,
    '3xl': 24,
    '4xl': 30,
    '5xl': 36,
};

export const fontWeight = {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
};

export const lineHeight = {
    tight: 1.1,
    normal: 1.4,
    relaxed: 1.6,
};

export const typography = {
    // Headings
    h1: {
        fontSize: fontSize['4xl'],
        fontWeight: fontWeight.bold,
        lineHeight: fontSize['4xl'] * lineHeight.tight,
    },
    h2: {
        fontSize: fontSize['3xl'],
        fontWeight: fontWeight.bold,
        lineHeight: fontSize['3xl'] * lineHeight.tight,
    },
    h3: {
        fontSize: fontSize.xl,
        fontWeight: fontWeight.bold,
        lineHeight: fontSize.xl * lineHeight.tight,
    },
    h4: {
        fontSize: fontSize.lg,
        fontWeight: fontWeight.semibold,
        lineHeight: fontSize.lg * lineHeight.normal,
    },

    // Body text
    body: {
        fontSize: fontSize.md,
        fontWeight: fontWeight.regular,
        lineHeight: fontSize.md * lineHeight.normal,
    },
    bodySmall: {
        fontSize: fontSize.sm,
        fontWeight: fontWeight.regular,
        lineHeight: fontSize.sm * lineHeight.normal,
    },

    // Labels
    label: {
        fontSize: fontSize.sm,
        fontWeight: fontWeight.medium,
        lineHeight: fontSize.sm * lineHeight.normal,
    },
    labelSmall: {
        fontSize: fontSize.xs,
        fontWeight: fontWeight.medium,
        lineHeight: fontSize.xs * lineHeight.normal,
    },

    // Button text
    button: {
        fontSize: fontSize.md,
        fontWeight: fontWeight.bold,
        lineHeight: fontSize.md * lineHeight.normal,
    },
};

export default typography;
