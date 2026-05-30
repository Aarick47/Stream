import React from 'react';
import { StyleSheet, View, Text, FlatList, Dimensions } from 'react-native';
import { MovieCard } from './MovieCard';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/context/ThemeContext';

interface Top10RowProps {
  movies: any[];
}

export const Top10Row = ({ movies }: Top10RowProps) => {
  const top10 = movies.slice(0, 10);
  const { colors, isDark } = useTheme();

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: colors.text }]}>Top 10 Movies Today</Text>
      <FlatList
        horizontal
        data={top10}
        keyExtractor={(item) => `top10-${item.id}`}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        snapToInterval={200 + Spacing.md}
        decelerationRate="fast"
        renderItem={({ item, index }) => (
          <View style={styles.cardContainer}>
            <View style={styles.rankContainer}>
              <Text style={[
                styles.rankText, 
                { color: colors.background, textShadowColor: isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)' }
              ]}>{index + 1}</Text>
            </View>
            <MovieCard movie={item} width={160} />
          </View>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: Spacing.lg,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginLeft: Spacing.md,
    marginBottom: Spacing.md,
  },
  listContent: {
    paddingHorizontal: Spacing.md,
    gap: 30, // Extra gap for the ranking numbers
  },
  cardContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  rankContainer: {
    marginRight: -25, // Overlap with the card
    zIndex: 1,
    marginBottom: -10,
  },
  rankText: {
    fontSize: 100,
    fontWeight: '900',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 2,
    lineHeight: 110,
  },
});
