// App Navigator - Main navigation structure with Lucide icons
import React, { useEffect, useRef } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, StyleSheet, Platform, TouchableOpacity, Animated, Easing } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Home, Search, Library, User } from 'lucide-react-native';

import { colors } from '../theme';

// Screens
import HomeScreen from '../screens/HomeScreen';
import DiscoveryScreen from '../screens/DiscoveryScreen';
import LibraryScreen from '../screens/LibraryScreen';
import ProfileScreen from '../screens/ProfileScreen';
import AnimeDetailScreen from '../screens/AnimeDetailScreen';
import VideoPlayerScreen from '../screens/VideoPlayerScreen';
import SplashScreen from '../screens/SplashScreen';

import GenreListScreen from '../screens/GenreListScreen';
import EpisodeListScreen from '../screens/EpisodeListScreen';
import AnimeListScreen from '../screens/AnimeListScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Tab Item Component with animated scale and dot
const TabItem = ({ route, isFocused, onPress }) => {
    const iconSize = 24;
    // Animation value: 0 for inactive, 1 for active
    const animatedValue = useRef(new Animated.Value(isFocused ? 1 : 0)).current;

    useEffect(() => {
        Animated.timing(animatedValue, {
            toValue: isFocused ? 1 : 0,
            duration: 300,
            easing: Easing.out(Easing.back(1.5)), // Bouncy effect
            useNativeDriver: true,
        }).start();
    }, [isFocused]);

    const iconColor = isFocused ? colors.primary : colors.textMuted;

    const icons = {
        Home: <Home size={iconSize} color={iconColor} strokeWidth={2.5} />,
        Discovery: <Search size={iconSize} color={iconColor} strokeWidth={2.5} />,
        Library: <Library size={iconSize} color={iconColor} strokeWidth={2.5} />,
        Profile: <User size={iconSize} color={iconColor} strokeWidth={2.5} />,
    };

    // Interpolations
    const scale = animatedValue.interpolate({
        inputRange: [0, 1],
        outputRange: [1, 1.2],
    });

    const translateY = animatedValue.interpolate({
        inputRange: [0, 1],
        outputRange: [0, -2], // Slight lift
    });

    const dotScale = animatedValue.interpolate({
        inputRange: [0, 1],
        outputRange: [0, 1],
    });

    return (
        <TouchableOpacity
            style={styles.tabItem}
            onPress={onPress}
            activeOpacity={0.7}
        >
            <View style={styles.iconContainer}>
                {/* Dot Indicator */}
                <Animated.View
                    style={[
                        styles.activeDot,
                        {
                            transform: [{ scale: dotScale }],
                            opacity: dotScale,
                        },
                    ]}
                />

                {/* Icon */}
                <Animated.View
                    style={{
                        transform: [{ scale }, { translateY }],
                    }}
                >
                    {icons[route.name]}
                </Animated.View>
            </View>
        </TouchableOpacity>
    );
};

// Custom Tab Bar
const CustomTabBar = ({ state, navigation }) => {
    const insets = useSafeAreaInsets();

    return (
        <View style={[styles.tabBarContainer, { paddingBottom: Math.max(insets.bottom, 8) }]}>
            <View style={styles.tabBar}>
                {state.routes.map((route, index) => {
                    const isFocused = state.index === index;

                    const onPress = () => {
                        const event = navigation.emit({
                            type: 'tabPress',
                            target: route.key,
                            canPreventDefault: true,
                        });

                        if (!isFocused && !event.defaultPrevented) {
                            navigation.navigate(route.name);
                        }
                    };

                    return (
                        <TabItem
                            key={route.key}
                            route={route}
                            isFocused={isFocused}
                            onPress={onPress}
                        />
                    );
                })}
            </View>
        </View>
    );
};

// Bottom Tab Navigator
const MainTabs = () => {
    return (
        <Tab.Navigator
            tabBar={(props) => <CustomTabBar {...props} />}
            screenOptions={{
                headerShown: false,
            }}
        >
            <Tab.Screen name="Home" component={HomeScreen} />
            <Tab.Screen name="Discovery" component={DiscoveryScreen} />
            <Tab.Screen name="Library" component={LibraryScreen} />
            <Tab.Screen name="Profile" component={ProfileScreen} />
        </Tab.Navigator>
    );
};

// Main Stack Navigator
const AppNavigator = () => {
    return (
        <NavigationContainer>
            <Stack.Navigator
                screenOptions={{
                    headerShown: false,
                    contentStyle: { backgroundColor: colors.background },
                    animation: 'slide_from_right',
                }}
            >
                <Stack.Screen name="Splash" component={SplashScreen} />
                <Stack.Screen name="MainTabs" component={MainTabs} />
                <Stack.Screen
                    name="AnimeDetail"
                    component={AnimeDetailScreen}
                    options={{ animation: 'slide_from_right' }}
                />
                <Stack.Screen
                    name="VideoPlayer"
                    component={VideoPlayerScreen}
                    options={{ animation: 'fade', presentation: 'fullScreenModal' }}
                />
                <Stack.Screen
                    name="GenreList"
                    component={GenreListScreen}
                    options={{ animation: 'slide_from_right' }}
                />
                <Stack.Screen
                    name="EpisodeList"
                    component={EpisodeListScreen}
                    options={{ animation: 'slide_from_right' }}
                />
                <Stack.Screen
                    name="AnimeList"
                    component={AnimeListScreen}
                    options={{ animation: 'slide_from_right' }}
                />
            </Stack.Navigator>
        </NavigationContainer>
    );
};

const styles = StyleSheet.create({
    tabBarContainer: {
        backgroundColor: colors.surface,
        borderTopWidth: 1,
        borderTopColor: colors.border,
        ...Platform.select({
            ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: -4 },
                shadowOpacity: 0.1,
                shadowRadius: 8,
            },
            android: {
                elevation: 16,
            },
        }),
        height: 70, // Fixed height for consistency
        justifyContent: 'center',
    },
    tabBar: {
        flexDirection: 'row',
        height: '100%',
    },
    tabItem: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    iconContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        height: 50,
        width: 50,
    },
    activeDot: {
        position: 'absolute',
        top: -8, // Position above the icon
        width: 5,
        height: 5,
        borderRadius: 2.5,
        backgroundColor: colors.primary,
    },
});

export default AppNavigator;
