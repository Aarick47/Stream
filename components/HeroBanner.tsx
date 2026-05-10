import React from 'react';
import { StyleSheet, View, Text, Pressable, useWindowDimensions, Platform } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, BorderRadius, Spacing } from '@/constants/theme';
import { getImageUrl, getPosterUrl } from '@/services/tmdb';
import { Play, Info } from 'lucide-react-native';
import { Link, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import Animated, { useAnimatedStyle, interpolate, Extrapolate, FadeInDown } from 'react-native-reanimated';
import { useTheme } from '@/context/ThemeContext';

interface HeroBannerProps {
  movie: any;
  scrollY?: Animated.SharedValue<number>;
}

import LanguageToggle from './LanguageToggle';

import { useTranslation } from 'react-i18next';

export const HeroBanner: React.FC<HeroBannerProps> = ({ movie, scrollY }) => {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { width } = useWindowDimensions();
  const { t } = useTranslation();

  if (!movie) return null;

  // Parallax and Scale effect for the backdrop image only
  const imageTransform = useAnimatedStyle(() => {
    if (!scrollY) return {};
    return {
      transform: [
        {
          translateY: interpolate(
            scrollY.value,
            [-width, 0, width],
            [-width / 2, 0, width / 2],
            Extrapolate.CLAMP
          ),
        },
        {
          scale: interpolate(
            scrollY.value,
            [-width, 0],
            [1.3, 1],
            Extrapolate.CLAMP
          ),
        },
      ],
    };
  });

  return (
    <View style={styles.container}>
      {/* 1. ANIMATED BACKDROP LAYER */}
      <Animated.View style={[styles.backdropContainer, imageTransform]}>
        <Image
          source={getImageUrl(movie.backdrop_path)}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={1000}
        />
        <LinearGradient
          colors={[
            'transparent',
            isDark ? 'rgba(11, 15, 26, 0.4)' : 'rgba(255, 255, 255, 0.4)',
            colors.background
          ]}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      {/* Top Header with Language Toggle */}
      <View style={styles.topHeader}>
        <LanguageToggle variant="compact" />
      </View>

      {/* 2. STATIC CONTENT LAYER (LIFTED) */}
      <View style={styles.contentOverlay}>
        <Animated.View 
          entering={FadeInDown.delay(200).duration(800)} 
          style={[styles.posterCard, { shadowColor: colors.cardShadow }]}
        >
          <Image 
            source={getPosterUrl(movie.poster_path)} 
            style={StyleSheet.absoluteFill} 
            contentFit="cover"
          />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(400).duration(800)} style={styles.infoBox}>
          <Text style={[styles.mainTitle, { color: colors.text }]}>{movie.title}</Text>
          <Text style={[styles.description, { color: isDark ? colors.textSecondary : 'rgba(0,0,0,0.6)' }]} numberOfLines={2}>
            {movie.overview}
          </Text>

          <View style={styles.buttonContainer}>
            <Pressable 
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                router.push({ pathname: '/movie/[id]', params: { id: movie.id } });
              }}
              style={({ pressed }) => [
                styles.btn, 
                styles.btnPrimary,
                { backgroundColor: Colors.primary, opacity: pressed ? 0.9 : 1 }
              ]}
            >
              <Text style={styles.btnLabel}>{t('common.watchNow')}</Text>
              <Play size={20} color="#000" fill="#000" />
            </Pressable>
            
            <Pressable 
              onPress={() => router.push({ pathname: '/movie/[id]', params: { id: movie.id } })}
              style={({ pressed }) => [
                styles.btn, 
                styles.btnSecondary,
                { backgroundColor: '#FFFFFF', opacity: pressed ? 0.9 : 1 }
              ]}
            >
              <Text style={styles.btnLabel}>{t('common.details')}</Text>
              <Info size={20} color="#000" />
            </Pressable>
          </View>
        </Animated.View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 620,
    backgroundColor: '#000',
    overflow: 'hidden',
  },
  backdropContainer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1,
  },
  topHeader: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 60 : 40,
    right: 20,
    zIndex: 200,
  },
  contentOverlay: {
    position: 'absolute',
    bottom: 50,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: 20,
    zIndex: 100, // Very high to ensure it stays on top
    elevation: 20, // Maximum elevation for Android
  },
  posterCard: {
    width: 120,
    height: 180,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 20,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.2)',
    elevation: 15,
  },
  infoBox: {
    alignItems: 'center',
    width: '100%',
  },
  mainTitle: {
    fontSize: 30,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 25,
    lineHeight: 20,
    maxWidth: '90%',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 15,
    justifyContent: 'center',
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    paddingVertical: 18,
    borderRadius: BorderRadius.full,
    minWidth: 165,
    gap: 12,
    elevation: 8,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 15,
  },
  btnPrimary: {
    shadowColor: Colors.primary,
  },
  btnSecondary: {
    shadowColor: '#000',
  },
  btnLabel: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 18,
  },
});