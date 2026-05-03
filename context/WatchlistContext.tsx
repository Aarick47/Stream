import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const WATCHLIST_KEY = '@movie_watchlist';
const HISTORY_KEY = '@movie_history';

interface WatchlistContextType {
  watchlist: any[];
  watchHistory: any[];
  toggleWatchlist: (movie: any) => Promise<void>;
  isInWatchlist: (id: number) => boolean;
  loadWatchlist: () => Promise<void>;
  addToHistory: (movie: any) => Promise<void>;
  removeFromHistory: (id: number) => Promise<void>;
  clearHistory: () => Promise<void>;
}

const WatchlistContext = createContext<WatchlistContextType | undefined>(undefined);

export const WatchlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [watchlist, setWatchlist] = useState<any[]>([]);
  const [watchHistory, setWatchHistory] = useState<any[]>([]);

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    try {
      const [storedWatchlist, storedHistory] = await Promise.all([
        AsyncStorage.getItem(WATCHLIST_KEY),
        AsyncStorage.getItem(HISTORY_KEY),
      ]);
      if (storedWatchlist) setWatchlist(JSON.parse(storedWatchlist));
      if (storedHistory) setWatchHistory(JSON.parse(storedHistory));
    } catch (e) {
      console.error('Failed to load data', e);
    }
  };

  const loadWatchlist = async () => {
    // Keep for backward compatibility if used directly
    const stored = await AsyncStorage.getItem(WATCHLIST_KEY);
    if (stored) setWatchlist(JSON.parse(stored));
  };

  const toggleWatchlist = async (movie: any) => {
    try {
      const isExist = watchlist.find((m) => m.id === movie.id);
      let updated;
      if (isExist) {
        updated = watchlist.filter((m) => m.id !== movie.id);
      } else {
        updated = [movie, ...watchlist];
      }
      setWatchlist(updated);
      await AsyncStorage.setItem(WATCHLIST_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to update watchlist', e);
    }
  };

  const addToHistory = async (movie: any) => {
    try {
      const filtered = watchHistory.filter((m) => m.id !== movie.id);
      const updated = [movie, ...filtered].slice(0, 20);
      setWatchHistory(updated);
      await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to update history', e);
    }
  };

  const removeFromHistory = async (id: number) => {
    try {
      const updated = watchHistory.filter((m) => m.id !== id);
      setWatchHistory(updated);
      await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to remove from history', e);
    }
  };

  const clearHistory = async () => {
    try {
      setWatchHistory([]);
      await AsyncStorage.removeItem(HISTORY_KEY);
    } catch (e) {
      console.error('Failed to clear history', e);
    }
  };

  const isInWatchlist = (id: number) => {
    return watchlist.some((m) => m.id === id);
  };

  return (
    <WatchlistContext.Provider value={{ 
      watchlist, 
      watchHistory, 
      toggleWatchlist, 
      isInWatchlist, 
      loadWatchlist,
      addToHistory,
      removeFromHistory,
      clearHistory
    }}>
      {children}
    </WatchlistContext.Provider>
  );
};

export const useWatchlist = () => {
  const context = useContext(WatchlistContext);
  if (context === undefined) {
    throw new Error('useWatchlist must be used within a WatchlistProvider');
  }
  return context;
};
