import React from 'react';
import { StyleSheet, View, Text, FlatList } from 'react-native';
import { Spacing } from '@/constants/theme';
import { MovieCard } from './MovieCard';
import { useTheme } from '@/context/ThemeContext';

interface MovieRowProps {
  title: string;
  movies: any[];
}

export const MovieRow: React.FC<MovieRowProps> = ({ title, movies }) => {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      <FlatList
        data={movies}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item, index }) => <MovieCard movie={item} index={index} />}
        decelerationRate="fast"
        snapToInterval={140 + Spacing.md}
        snapToAlignment="start"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: Spacing.md,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: Spacing.md,
    marginLeft: Spacing.md,
    letterSpacing: 0.5,
  },
  listContent: {
    paddingLeft: Spacing.md,
    paddingRight: Spacing.md,
  },
});
