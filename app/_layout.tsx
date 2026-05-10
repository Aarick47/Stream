import 'react-native-gesture-handler';
import '@/services/i18n';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/services/i18n';
import { DarkTheme, DefaultTheme, ThemeProvider as NavThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { WatchlistProvider } from '@/context/WatchlistContext';
import { ThemeProvider, useTheme } from '@/context/ThemeContext';
import 'react-native-reanimated';

export const unstable_settings = {
  anchor: '(tabs)',
};

function RootLayoutNav() {
  const { colors, isDark } = useTheme();

  const CustomTheme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme.colors : DefaultTheme.colors),
      background: 'transparent',
      text: colors.text,
      primary: colors.primary,
      card: colors.background,
    },
  };

  return (
    <NavThemeProvider value={CustomTheme}>
      <View style={styles.container}>
        <LinearGradient
          colors={[colors.background, colors.backgroundEnd]}
          style={StyleSheet.absoluteFill}
        />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: 'transparent' },
            animation: 'fade',
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen 
            name="movie/[id]" 
            options={{ 
              headerShown: false,
              presentation: 'card',
              animation: 'slide_from_right',
            }} 
          />
          <Stack.Screen 
            name="trailer/[id]" 
            options={{ 
              headerShown: false,
              presentation: 'fullScreenModal',
              animation: 'fade',
            }} 
          />
        </Stack>
      </View>
      <StatusBar style={isDark ? "light" : "dark"} />
    </NavThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <I18nextProvider i18n={i18n}>
      <ThemeProvider>
        <WatchlistProvider>
          <RootLayoutNav />
        </WatchlistProvider>
      </ThemeProvider>
    </I18nextProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
