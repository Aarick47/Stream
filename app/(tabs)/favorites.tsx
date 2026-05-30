import React, { useCallback, useState } from 'react';
import { StyleSheet, View, Text, useWindowDimensions, Pressable, ActivityIndicator } from 'react-native';
import { Colors, Spacing, BorderRadius } from '@/constants/theme';
import { MovieCard } from '@/components/MovieCard';
import { useWatchlist } from '@/context/WatchlistContext';
import { useFocusEffect, useRouter } from 'expo-router';
import { Bookmark, Play, History, Trash2, ChevronRight } from 'lucide-react-native';
import Animated, { FadeInDown, FadeInRight } from 'react-native-reanimated';
import { GlassView } from '@/components/GlassView';
import { useTheme } from '@/context/ThemeContext';

export default function WatchlistScreen() {
  const { width } = useWindowDimensions();
  const { watchlist, watchHistory, loadWatchlist, clearHistory } = useWatchlist();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const { colors } = useTheme();

  useFocusEffect(
    useCallback(() => {
      const fetchWatchlist = async () => {
        await loadWatchlist();
        setLoading(false);
      };
      fetchWatchlist();
    }, [])
  );

  const numColumns = width > 700 ? 5 : 3;
  const cardWidth = (width - 48) / numColumns;

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>My Collection</Text>
      </View>

      <Animated.ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* History Section */}
        {watchHistory.length > 0 && (
          <Animated.View entering={FadeInDown} style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <History size={20} color={colors.primary} />
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Recently Watched</Text>
              </View>
              <Pressable onPress={clearHistory}>
                <Text style={[styles.clearText, { color: colors.primary }]}>Clear</Text>
              </Pressable>
            </View>
            <Animated.FlatList
              horizontal
              data={watchHistory}
              keyExtractor={(item) => `history-${item.id}`}
              showsHorizontalScrollIndicator={false}
              renderItem={({ item, index }) => (
                <Animated.View 
                  entering={FadeInRight.delay(index * 100)}
                  style={styles.historyItem}
                >
                  <MovieCard movie={item} width={140} />
                </Animated.View>
              )}
              contentContainerStyle={styles.historyList}
            />
          </Animated.View>
        )}

        {/* Watchlist Section */}
        <Animated.View entering={FadeInDown.delay(200)} style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <Bookmark size={20} color={colors.primary} />
              <Text style={[styles.sectionTitle, { color: colors.text }]}>My Watchlist</Text>
            </View>
            <Text style={[styles.countText, { color: colors.textSecondary }]}>{watchlist.length} Movies</Text>
          </View>
          
          {watchlist.length > 0 ? (
            <View style={styles.grid}>
              {watchlist.map((item, index) => (
                <View key={item.id} style={[styles.cardWrapper, { width: cardWidth }]}>
                  <MovieCard movie={item} width={cardWidth} />
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIconContainer}>
                <Bookmark size={48} color={colors.textSecondary} />
              </View>
              <Text style={[styles.emptyTitle, { color: colors.text }]}>Your watchlist is empty</Text>
              <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
                Add movies to your watchlist to keep track of what you want to watch.
              </Text>
              <Pressable 
                style={[styles.exploreButton, { backgroundColor: colors.primary }]}
                onPress={() => router.push('/(tabs)/home')}
              >
                <Text style={styles.exploreButtonText}>Explore Movies</Text>
                <Play size={16} color="#000" fill="#000" />
              </Pressable>
            </View>
          )}
        </Animated.View>
        
        <View style={{ height: 100 }} />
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
    paddingTop: 80,
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  scrollContent: {
    paddingBottom: 40,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.md,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  clearText: {
    fontSize: 14,
    fontWeight: '600',
  },
  countText: {
    fontSize: 14,
  },
  historyList: {
    paddingHorizontal: 12,
  },
  historyItem: {
    marginRight: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
  },
  cardWrapper: {
    padding: 4,
  },
  emptyContainer: {
    marginTop: 40,
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: Spacing.xs,
  },
  emptySubtitle: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 24,
  },
  exploreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: BorderRadius.full,
    gap: 8,
  },
  exploreButtonText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 14,
  },
});
