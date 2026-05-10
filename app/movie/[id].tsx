import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, Pressable, ActivityIndicator, Dimensions, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { BorderRadius, Spacing } from '@/constants/theme';
import * as tmdb from '@/services/tmdb';
import { ChevronLeft, Play, Plus, Check, Star, Clock, Calendar } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useWatchlist } from '@/context/WatchlistContext';
import { GlassView } from '@/components/GlassView';
import { MovieRow } from '@/components/MovieRow';
import Animated, { 
  useSharedValue, 
  useAnimatedScrollHandler, 
  useAnimatedStyle, 
  interpolate,
  Extrapolate,
  FadeInUp,
  FadeInDown,
  ZoomIn,
  FadeInRight,
} from 'react-native-reanimated';
import { useTheme } from '@/context/ThemeContext';

const AnimatedImage = Animated.createAnimatedComponent(Image);

import { useTranslation } from 'react-i18next';

export default function MovieDetailScreen() {
  const { colors, isDark } = useTheme();
  const { t, i18n } = useTranslation();
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [movie, setMovie] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { toggleWatchlist, isInWatchlist, addToHistory } = useWatchlist();

  const scrollY = useSharedValue(0);
  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  const headerStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          scale: interpolate(
            scrollY.value,
            [-480, 0, 480],
            [2, 1, 1],
            Extrapolate.CLAMP
          ),
        },
      ],
      opacity: interpolate(
        scrollY.value,
        [0, 300],
        [1, 0],
        Extrapolate.CLAMP
      ),
    };
  });

  useEffect(() => {
    if (id) {
      fetchDetails(i18n.language || 'en');
    }
  }, [id, i18n.language]);

  const fetchDetails = async (lang: string) => {
    setLoading(true);
    const tmdbLang = lang === 'fr' ? 'fr-FR' : 'en-US';
    try {
      const data = await tmdb.fetchMovieDetails(id as string, tmdbLang);
      setMovie(data);
      addToHistory(data);
    } catch (error) {
      console.error('Error fetching details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleWatchTrailer = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    addToHistory(movie);
    const trailer = movie?.videos?.results?.find(
      (v: any) => v.type === 'Trailer' && v.site === 'YouTube'
    );
    if (trailer) {
      router.push({
        pathname: '/trailer/[id]',
        params: { 
          id: trailer.key, 
          title: movie.title,
          movieId: movie.id
        }
      });
    } else {
      alert('Trailer not available');
    }
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color="#22C55E" />
      </View>
    );
  }

  if (!movie) return null;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Animated.ScrollView 
        showsVerticalScrollIndicator={false}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
      >
        {/* Backdrop & Header */}
        <Animated.View style={[styles.header, headerStyle]}>
          <AnimatedImage
            source={tmdb.getImageUrl(movie.backdrop_path)}
            style={styles.backdrop}
            contentFit="cover"
            transition={500}
            sharedTransitionTag={`movie-poster-${movie.id}`}
          />
          <LinearGradient
            colors={['rgba(11, 15, 26, 0.5)', 'transparent', colors.background]}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>

        <Animated.View entering={ZoomIn.delay(300)} style={styles.backButton}>
          <Pressable 
            onPress={() => {
              Haptics.selectionAsync();
              router.back();
            }}
          >
            <GlassView style={styles.backIconContainer} intensity={30}>
              <ChevronLeft color={colors.text} size={24} />
            </GlassView>
          </Pressable>
        </Animated.View>

        {/* Content */}
        <View style={styles.content}>
          <Animated.View entering={FadeInUp.duration(600).delay(200)} style={styles.titleRow}>
            <Text style={[styles.title, { color: colors.text }]}>{movie.title}</Text>
            <Pressable 
              style={[
                styles.watchlistBtn, 
                { backgroundColor: colors.glass, borderColor: colors.glassBorder },
                isInWatchlist(movie.id) && { borderColor: '#22C55E', backgroundColor: 'rgba(34, 197, 94, 0.1)' }
              ]}
              onPress={() => {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                toggleWatchlist(movie);
              }}
            >
              {isInWatchlist(movie.id) ? (
                <Check size={20} color="#22C55E" />
              ) : (
                <Plus size={20} color={colors.text} />
              )}
            </Pressable>
          </Animated.View>

          <Animated.View entering={FadeInUp.duration(600).delay(300)} style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Star size={14} color="#22C55E" fill="#22C55E" />
              <Text style={[styles.metaText, { color: colors.textSecondary }]}>{movie.vote_average.toFixed(1)}</Text>
            </View>
            <View style={styles.metaItem}>
              <Clock size={14} color={colors.textSecondary} />
              <Text style={[styles.metaText, { color: colors.textSecondary }]}>{movie.runtime} min</Text>
            </View>
            <View style={styles.metaItem}>
              <Calendar size={14} color={colors.textSecondary} />
              <Text style={[styles.metaText, { color: colors.textSecondary }]}>{new Date(movie.release_date).getFullYear()}</Text>
            </View>
          </Animated.View>

          <Animated.View entering={FadeInUp.duration(600).delay(300)} style={styles.genreRow}>
            {movie.genres.map((g: any) => (
              <View key={g.id} style={[styles.genreBadge, { backgroundColor: colors.glass, borderColor: colors.glassBorder }]}>
                <Text style={[styles.genreText, { color: colors.secondary }]}>{g.name}</Text>
              </View>
            ))}
          </Animated.View>

          <Animated.View entering={ZoomIn.duration(500).delay(500)}>
            <Pressable 
              style={({ pressed }) => [
                styles.playBtn, 
                { 
                  backgroundColor: '#22C55E', 
                  shadowColor: '#22C55E',
                  opacity: pressed ? 0.9 : 1,
                  transform: [{ scale: pressed ? 0.98 : 1 }]
                }
              ]} 
              onPress={handleWatchTrailer}
            >
              <View style={styles.playIconContainer}>
                <Play size={20} color="#000000" fill="#000000" />
              </View>
              <Text style={styles.playBtnText}>{t('common.watchTrailer')}</Text>
            </Pressable>
          </Animated.View>

          <Animated.View entering={FadeInDown.duration(600).delay(600)}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('common.storyline')}</Text>
            <Text style={[styles.overview, { color: colors.textSecondary }]}>{movie.overview}</Text>
          </Animated.View>

          {movie.credits?.cast?.length > 0 && (
            <Animated.View entering={FadeInDown.duration(600).delay(700)}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('common.cast')}</Text>
              <Animated.ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.castList}>
                {movie.credits.cast.slice(0, 15).map((c: any, index: number) => (
                  <Animated.View 
                    entering={FadeInRight.delay(800 + (index * 50))} 
                    key={c.id} 
                    style={styles.castItem}
                  >
                    <Image
                      source={tmdb.getPosterUrl(c.profile_path)}
                      style={[styles.castImage, { borderColor: colors.glassBorder }]}
                      contentFit="cover"
                      transition={300}
                    />
                    <Text numberOfLines={1} style={[styles.castName, { color: colors.textSecondary }]}>{c.name}</Text>
                  </Animated.View>
                ))}
              </Animated.ScrollView>
            </Animated.View>
          )}

          <Animated.View entering={FadeInDown.duration(600).delay(800)}>
            {movie.similar?.results?.length > 0 && (
              <MovieRow title={t('common.moreLikeThis')} movies={movie.similar.results} />
            )}
          </Animated.View>
        </View>
        
        <View style={{ height: 60 }} />
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    height: 480,
    width: '100%',
  },
  backdrop: {
    width: '100%',
    height: '100%',
  },
  backButton: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 60 : 40,
    left: 20,
    zIndex: 10,
  },
  backIconContainer: {
    padding: 10,
    borderRadius: BorderRadius.full,
  },
  content: {
    paddingHorizontal: Spacing.md,
    marginTop: -50,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    flex: 1,
  },
  watchlistBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: Spacing.md,
    borderWidth: 1,
  },
  metaRow: {
    flexDirection: 'row',
    gap: Spacing.lg,
    marginBottom: Spacing.md,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 14,
  },
  genreRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  genreBadge: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
  },
  genreText: {
    fontSize: 12,
    fontWeight: '600',
  },
  playBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  playIconContainer: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playBtnText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: Spacing.sm,
    marginTop: Spacing.md,
  },
  overview: {
    fontSize: 15,
    lineHeight: 24,
    marginBottom: Spacing.xl,
  },
  castList: {
    marginBottom: Spacing.xl,
    paddingVertical: 10,
  },
  castItem: {
    width: 86,
    marginRight: Spacing.md,
    alignItems: 'center',
  },
  castImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: Spacing.sm,
    borderWidth: 2,
  },
  castName: {
    fontSize: 11,
    textAlign: 'center',
    fontWeight: '500',
  },
});
