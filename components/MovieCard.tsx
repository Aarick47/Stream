import React from 'react';
import { StyleSheet, Pressable, View, Text } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { BorderRadius, Spacing } from '@/constants/theme';
import { useTheme } from '@/context/ThemeContext';
import { getPosterUrl } from '@/services/tmdb';
import { Star } from 'lucide-react-native';
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

interface MovieCardProps {
  movie: any;
  index?: number;
  width?: number;
}

export const MovieCard: React.FC<MovieCardProps> = ({ movie, index = 0, width = 140 }) => {
  const router = useRouter();
  const scale = useSharedValue(1);
  const { colors } = useTheme();

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (e) {}
    router.push({ pathname: '/movie/[id]', params: { id: movie.id } });
  };

  const handlePressIn = () => {
    scale.value = withSpring(0.95);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1);
  };

  return (
    <Animated.View 
      entering={FadeIn.delay(index * 50).duration(400)}
      style={[styles.container, { width }, animatedStyle]}
    >
      <Pressable 
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={styles.pressable}
      >
        <View style={styles.imageContainer}>
          <Image
            source={getPosterUrl(movie.poster_path)}
            style={styles.image}
            contentFit="cover"
            transition={300}
          />
          {movie.vote_average > 0 && (
            <View style={[styles.ratingBadge, { backgroundColor: colors.primary }]}>
              <Star size={10} color="#000" fill="#000" />
              <Text style={styles.ratingText}>{movie.vote_average.toFixed(1)}</Text>
            </View>
          )}
        </View>
        <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>{movie.title}</Text>
        <Text style={[styles.year, { color: colors.textSecondary }]} numberOfLines={1}>
          {movie.release_date ? movie.release_date.split('-')[0] : 'N/A'}
        </Text>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginRight: Spacing.md,
  },
  pressable: {
    flex: 1,
  },
  imageContainer: {
    aspectRatio: 2/3,
    borderRadius: BorderRadius.md,
    backgroundColor: 'rgba(255,255,255,0.05)',
    overflow: 'hidden',
    marginBottom: Spacing.xs,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  image: {
    flex: 1,
  },
  ratingBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    gap: 2,
  },
  ratingText: {
    color: '#000',
    fontSize: 10,
    fontWeight: 'bold',
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 4,
  },
  year: {
    fontSize: 12,
    marginTop: 2,
  },
});
