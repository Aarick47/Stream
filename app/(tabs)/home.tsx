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

export default function HomeScreen() {
  const { colors, isDark } = useTheme();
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

  const fetchData = async () => {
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
        tmdb.fetchTrending(),
        tmdb.fetchPopular(),
        tmdb.fetchTopRated(),
        tmdb.fetchUpcoming(),
        tmdb.fetchNowPlaying(),
        tmdb.fetchMoviesByGenre(28), // Action
        tmdb.fetchMoviesByGenre(35), // Comedy
        tmdb.fetchMoviesByGenre(18), // Drama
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
    fetchData();
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadWatchlist();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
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
            <MovieRow title="My Watchlist" movies={watchlist} />
          )}
          
          <MovieRow title="Trending Now" movies={data.trending.slice(1)} />
          
          <Top10Row movies={data.popular} />

          <MovieRow title="New Releases" movies={data.nowPlaying} />
          <MovieRow title="Action Packed" movies={data.action} />
          <MovieRow title="Top Rated Classics" movies={data.topRated} />
          <MovieRow title="Laughter Therapy" movies={data.comedy} />
          <MovieRow title="Upcoming Thrills" movies={data.upcoming} />
          <MovieRow title="Captivating Dramas" movies={data.drama} />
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
