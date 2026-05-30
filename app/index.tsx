import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, Pressable, Dimensions } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withTiming, 
  withDelay,
  withRepeat,
  withSequence,
  Easing 
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, BorderRadius, Spacing } from '@/constants/theme';
import { Play } from 'lucide-react-native';

const { width } = Dimensions.get('window');

import LanguageToggle from '@/components/LanguageToggle';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/context/ThemeContext';

export default function LandingScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { colors, isDark } = useTheme();
  
  const [isReady, setIsReady] = useState(false);
  
  const logoOpacity = useSharedValue(0);
  const logoScale = useSharedValue(0.8);
  const contentOpacity = useSharedValue(0);
  const glowOpacity = useSharedValue(0);

  useEffect(() => {
    const checkFirstLaunch = async () => {
      try {
        const hasSeenWelcome = await AsyncStorage.getItem('@has_seen_welcome');
        if (hasSeenWelcome === 'true') {
          router.replace('/(tabs)/home');
        } else {
          setIsReady(true);
          startAnimations();
        }
      } catch (error) {
        setIsReady(true);
        startAnimations();
      }
    };
    
    checkFirstLaunch();
  }, []);

  const startAnimations = () => {
    logoOpacity.value = withTiming(1, { duration: 1500 });
    logoScale.value = withTiming(1, { duration: 1500, easing: Easing.out(Easing.back(1.5)) });
    glowOpacity.value = withRepeat(
      withSequence(
        withTiming(0.6, { duration: 2000 }),
        withTiming(0.3, { duration: 2000 })
      ),
      -1,
      true
    );
    contentOpacity.value = withDelay(1000, withTiming(1, { duration: 1000 }));
  };

  const handleGetStarted = async () => {
    try {
      await AsyncStorage.setItem('@has_seen_welcome', 'true');
    } catch (e) {}
    router.replace('/(tabs)/home');
  };

  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  const contentStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.value,
    transform: [{ translateY: withTiming(contentOpacity.value === 1 ? 0 : 20) }],
  }));

  if (!isReady) {
    return <View style={[styles.container, { backgroundColor: colors.background }]} />;
  }


  return (
    <View style={styles.container}>
      <Image 
        source={require('@/assets/images/stream-home.png')} 
        style={StyleSheet.absoluteFill} 
        contentFit="cover"
      />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.background, opacity: 0.7 }]} />
      
      <View style={styles.centerSection}>
        <Animated.View style={[styles.logoContainer, logoStyle]}>
          <Text style={styles.logoText}>STREAM</Text>
          <View style={styles.logoDot} />
        </Animated.View>
      </View>

      <Animated.View style={[styles.footer, contentStyle]}>
        <Text style={styles.headline}>{t('landing.welcome')}</Text>
        <Text style={styles.subline}>{t('landing.subtitle')}</Text>
        
        <View style={styles.toggleWrapper}>
          <LanguageToggle variant="large" />
        </View>

        <Pressable 
          style={styles.button}
          onPress={handleGetStarted}
        >
          <Text style={styles.buttonText}>{t('common.getStarted')}</Text>
          <Play size={20} color="#000" fill="#000" />
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: 100,
  },
  centerSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  logoText: {
    color: Colors.primary,
    fontSize: 56,
    fontWeight: '900',
    letterSpacing: -2,
    textShadowColor: Colors.primary,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  logoDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.secondary,
    marginLeft: 4,
  },
  glow: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: Colors.primary,
    opacity: 0.2,
  },
  footer: {
    paddingHorizontal: Spacing.xl,
    alignItems: 'center',
  },
  headline: {
    color: Colors.text,
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  subline: {
    color: Colors.textSecondary,
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
  },
  toggleWrapper: {
    width: '100%',
    marginBottom: 20,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    paddingHorizontal: 40,
    paddingVertical: 18,
    borderRadius: BorderRadius.full,
    gap: 12,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 15,
    elevation: 8,
  },
  buttonText: {
    color: '#000',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
