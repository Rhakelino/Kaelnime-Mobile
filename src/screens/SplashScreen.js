// Custom Splash Screen with Lottie Animation
import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Dimensions, StatusBar, Text } from 'react-native';
import LottieView from 'lottie-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../theme';

const { width, height } = Dimensions.get('window');

const SplashScreen = ({ navigation }) => {
    const animationRef = useRef(null);

    useEffect(() => {
        // Play animation
        if (animationRef.current) {
            animationRef.current.play();
        }

        // Navigate to MainTabs after animation or timeout
        // Adjust duration to match your Lottie file length
        const timer = setTimeout(() => {
            navigation.replace('MainTabs');
        }, 3000); // 3 seconds timeout

        return () => clearTimeout(timer);
    }, [navigation]);

    return (
        <View style={styles.container}>
            <StatusBar hidden />
            <LinearGradient
                colors={[colors.background, '#1a1a1a']}
                style={styles.background}
            />

            <View style={styles.content}>
                {/* 
                    Lottie Animation 
                    Replace 'require' path with your actual Lottie JSON file.
                */}
                <LottieView
                    ref={animationRef}
                    source={require('../assets/animations/splash.json')}
                    style={styles.lottie}
                    resizeMode="contain"
                    loop={false}
                    autoPlay
                    onAnimationFinish={() => {
                        // Optional: Navigate immediately when animation ends
                        // navigation.replace('MainTabs');
                    }}
                />

                {/* Tagline or Loading Text (Optional) */}
                <Text style={styles.tagline}>Kaelnime</Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
        justifyContent: 'center',
        alignItems: 'center',
    },
    background: {
        ...StyleSheet.absoluteFillObject,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
    },
    lottie: {
        width: width,
        height: height,
    },
    tagline: {
        position: 'absolute',
        bottom: 50,
        color: colors.primary,
        fontSize: 24,
        fontWeight: 'bold',
        letterSpacing: 4,
        opacity: 0.8,
    },
});

export default SplashScreen;
