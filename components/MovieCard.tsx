import React from 'react';
import { StyleSheet, Pressable, View, Text } from 'react-native';
import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { Colors, BorderRadius, Spacing } from '@/constants/theme';
import { getSmallPosterUrl } from '@/services/tmdb';
import { Star } from 'lucide-react-native';

import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring,
  FadeInRight,
} from 'react-native-reanimated';

const AnimatedImage = Animated.createAnimatedComponent(Image);

interface MovieCardProps {
  movie: {
    id: number;
    title: string;
    poster_path: string;
    vote_average: number;
  };
  width?: number;
  index?: number;
}

export const MovieCard: React.FC<MovieCardProps> = ({ movie, width = 140, index = 0 }) => {
  const height = width * 1.5;
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Link href={{ pathname: '/movie/[id]', params: { id: movie.id } }} asChild>
      <Pressable 
        onPressIn={() => (scale.value = withSpring(0.92))}
        onPressOut={() => (scale.value = withSpring(1))}
      >
        <Animated.View 
          entering={FadeInRight.delay(index * 100).springify().damping(12)}
          style={[styles.container, { width }, animatedStyle]}
        >
          <View style={[styles.imageContainer, { height }]}>
            <AnimatedImage
              source={getSmallPosterUrl(movie.poster_path)}
              contentFit="cover"
              style={StyleSheet.absoluteFill}
              transition={300}
              sharedTransitionTag={`movie-poster-${movie.id}`}
            />
            <View style={styles.ratingBadge}>
              <Star size={10} color={Colors.primary} fill={Colors.primary} />
              <Text style={styles.ratingText}>{movie.vote_average.toFixed(1)}</Text>
            </View>
          </View>
          <Text numberOfLines={1} style={styles.title}>{movie.title}</Text>
        </Animated.View>
      </Pressable>
    </Link>
  );
};

const styles = StyleSheet.create({
  container: {
    marginRight: Spacing.md,
  },
  imageContainer: {
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
    backgroundColor: Colors.glass,
    marginBottom: Spacing.xs,
    shadowColor: Colors.cardShadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  ratingBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.75)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
    gap: 4,
  },
  ratingText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  title: {
    color: Colors.text,
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 2,
    marginTop: 4,
  },
});
