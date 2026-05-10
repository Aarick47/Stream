import React, { useState } from 'react';
import { StyleSheet, View, TextInput, FlatList, ActivityIndicator, Text, useWindowDimensions, Pressable } from 'react-native';
import { Colors, Spacing, BorderRadius } from '@/constants/theme';
import { MovieCard } from '@/components/MovieCard';
import * as tmdb from '@/services/tmdb';
import { Search as SearchIcon, X, History, Trash2, ChevronRight } from 'lucide-react-native';
import { GlassView } from '@/components/GlassView';
import { Skeleton } from '@/components/Skeleton';
import Animated, { FadeInDown, FadeInRight, FadeOut } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

import { useTheme } from '@/context/ThemeContext';
import { useSearchHistory } from '@/hooks/use-search-history';

import { useTranslation } from 'react-i18next';

export default function SearchScreen() {
  const { width } = useWindowDimensions();
  const { colors, isDark } = useTheme();
  const { t, i18n } = useTranslation();
  const { history, addToHistory, removeFromHistory, clearHistory } = useSearchHistory();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const performSearch = async (text: string) => {
    if (text.length > 2) {
      setLoading(true);
      const tmdbLang = (i18n.language || 'en') === 'fr' ? 'fr-FR' : 'en-US';
      try {
        const data = await tmdb.searchMovies(text, tmdbLang);
        setResults(data);
        if (data.length > 0) {
          addToHistory(text);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    } else {
      setResults([]);
    }
  };

  const handleTextChange = (text: string) => {
    setQuery(text);
    performSearch(text);
  };

  const numColumns = width > 700 ? 5 : 3;
  const cardWidth = (width - 48) / numColumns;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>{t('common.search')}</Text>
        <GlassView style={styles.searchBar}>
          <SearchIcon size={20} color={colors.textSecondary} />
          <TextInput
            placeholder={t('common.searchPlaceholder')}
            placeholderTextColor={colors.textSecondary}
            style={[styles.input, { color: colors.text }]}
            value={query}
            onChangeText={handleTextChange}
            autoFocus
            selectionColor={colors.primary}
            keyboardAppearance={isDark ? 'dark' : 'light'}
          />
          {query.length > 0 && (
            <Pressable 
              onPress={() => {
                handleTextChange('');
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
            >
              <X size={20} color={colors.textSecondary} />
            </Pressable>
          )}
        </GlassView>
      </View>

      {query.length === 0 && history.length > 0 && (
        <Animated.View entering={FadeInDown} exiting={FadeOut} style={styles.historyContainer}>
          <View style={styles.historyHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 0 }]}>{t('common.recentSearches')}</Text>
            <Pressable onPress={clearHistory} style={styles.clearBtn}>
              <Text style={[styles.clearText, { color: colors.primary }]}>{t('common.clearAll')}</Text>
            </Pressable>
          </View>
          {history.map((item, index) => (
            <Animated.View 
              entering={FadeInRight.delay(index * 50)} 
              key={item}
            >
              <Pressable 
                style={({ pressed }) => [
                  styles.historyItem,
                  { backgroundColor: pressed ? colors.glass : 'transparent' }
                ]}
                onPress={() => {
                  setQuery(item);
                  performSearch(item);
                  Haptics.selectionAsync();
                }}
              >
                <View style={styles.historyItemLeft}>
                  <History size={18} color={colors.textSecondary} />
                  <Text style={[styles.historyText, { color: colors.text }]}>{item}</Text>
                </View>
                <Pressable 
                  onPress={() => removeFromHistory(item)}
                  style={styles.removeBtn}
                >
                  <X size={16} color={colors.textSecondary} />
                </Pressable>
              </Pressable>
            </Animated.View>
          ))}
        </Animated.View>
      )}

      {query.length > 0 && query.length <= 2 && (
        <View style={styles.emptyContainer}>
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>{t('common.typeThreeChars')}</Text>
        </View>
      )}

      {query.length > 2 && loading ? (
        <View style={styles.listContent}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} width={cardWidth} height={cardWidth * 1.5} />
            ))}
          </View>
        </View>
      ) : (
        <Animated.FlatList
          key={numColumns} // Force re-render on column change
          data={results}
          keyExtractor={(item) => item.id.toString()}
          numColumns={numColumns}
          renderItem={({ item, index }) => (
            <Animated.View 
              entering={FadeInDown.delay(index * 50).duration(400)} 
              style={styles.cardWrapper}
            >
              <MovieCard movie={item} width={cardWidth} />
            </Animated.View>
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            query.length > 2 && !loading ? (
              <View style={styles.emptyContainer}>
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>{t('common.noResults')} "{query}"</Text>
              </View>
            ) : null
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: Spacing.md,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    height: 54,
    gap: Spacing.sm,
  },
  input: {
    flex: 1,
    fontSize: 16,
    height: '100%',
  },
  listContent: {
    paddingHorizontal: 12,
    paddingBottom: 100,
  },
  cardWrapper: {
    padding: 4,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    marginTop: 100,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
  },
  historyContainer: {
    paddingHorizontal: Spacing.md,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  clearBtn: {
    padding: 4,
  },
  clearText: {
    fontSize: 14,
    fontWeight: '600',
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  historyItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  historyText: {
    fontSize: 16,
  },
  removeBtn: {
    padding: 8,
  },
});
