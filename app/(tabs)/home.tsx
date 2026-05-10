import React, { useEffect, useState, useCallback } from 'react';
import { StyleSheet, View, RefreshControl, Text } from 'react-native';
import Animated, { 
  useSharedValue, 
  useAnimatedScrollHandler, 
  FadeIn
} from 'react-native-reanimated';
import { Spacing } from '@/constants/theme';
import { HeroBanner } from '@/components/HeroBanner';
import { MovieRow } from '@/components/MovieRow';
import { Top10Row } from '@/components/Top10Row';
import { Skeleton } from '@/components/Skeleton';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import * as tmdb from '@/services/tmdb';
import { getImageUrl } from '@/services/tmdb';
import { useWatchlist } from '@/context/WatchlistContext';
import { useFocusEffect } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';

import { useTranslation } from 'react-i18next';

export default function HomeScreen() {
  const { colors, isDark } = useTheme();
  const { t, i18n } = useTranslation();
  const { watchlist, loadWatchlist } = useWatchlist();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [data, setData] = useState({
    trending: [] as any[],
    popular: [] as any[],
    topRated: [] as any[],
    upcoming: [] as any[],
    nowPlaying: [] as any[],
    action: [] as any[],
    comedy: [] as any[],
    drama: [] as any[],
  });

  const scrollY = useSharedValue(0);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  const fetchData = async (lang: string) => {
    const tmdbLang = lang === 'fr' ? 'fr-FR' : 'en-US';
    try {
      const [
        trending, 
        popular, 
        topRated, 
        upcoming, 
        nowPlaying,
        action,
        comedy,
        drama
      ] = await Promise.all([
        tmdb.fetchTrending(tmdbLang),
        tmdb.fetchPopular(tmdbLang),
        tmdb.fetchTopRated(tmdbLang),
        tmdb.fetchUpcoming(tmdbLang),
        tmdb.fetchNowPlaying(tmdbLang),
        tmdb.fetchMoviesByGenre(28, tmdbLang), // Action
        tmdb.fetchMoviesByGenre(35, tmdbLang), // Comedy
        tmdb.fetchMoviesByGenre(18, tmdbLang), // Drama
      ]);
      
      setData({ 
        trending, 
        popular, 
        topRated, 
        upcoming, 
        nowPlaying,
        action,
        comedy,
        drama 
      });
    } catch (error) {
      console.error('Error fetching movies:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData(i18n.language || 'en');
  }, [i18n.language]);

  useFocusEffect(
    useCallback(() => {
      loadWatchlist();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchData(i18n.language || 'en');
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <View style={styles.skeletonHero} />
        <View style={styles.skeletonRows}>
          {[1, 2, 3].map((i) => (
            <View key={i} style={styles.skeletonRow}>
              <Skeleton width={150} height={20} style={{ marginBottom: 16 }} />
              <View style={{ flexDirection: 'row', gap: 16 }}>
                {[1, 2, 3].map((j) => (
                  <Skeleton key={j} width={140} height={210} />
                ))}
              </View>
            </View>
          ))}
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      
      <Animated.ScrollView 
        style={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
      >
        <HeroBanner movie={data.trending[0]} scrollY={scrollY} />
        
        <Animated.View entering={FadeIn.duration(800)} style={styles.rows}>
          {watchlist.length > 0 && (
            <MovieRow title={t('common.watchlist')} movies={watchlist} />
          )}
          
          <MovieRow title={t('common.trending')} movies={data.trending.slice(1)} />
          
          <Top10Row movies={data.popular} />

          <MovieRow title={t('common.nowPlaying')} movies={data.nowPlaying} />
          <MovieRow title={t('common.action')} movies={data.action} />
          <MovieRow title={t('common.topRated')} movies={data.topRated} />
          <MovieRow title={t('common.comedy')} movies={data.comedy} />
          <MovieRow title={t('common.upcoming')} movies={data.upcoming} />
          <MovieRow title={t('common.drama')} movies={data.drama} />
        </Animated.View>
        
        <View style={{ height: 120 }} />
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContainer: {
    flex: 1,
  },
  rows: {
    marginTop: -60,
    paddingBottom: 20,
  },
  center: {
    flex: 1,
  },
  skeletonHero: {
    height: 550,
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  skeletonRows: {
    marginTop: -60,
    padding: Spacing.md,
    gap: 32,
  },
  skeletonRow: {
    marginBottom: 8,
  },
});
