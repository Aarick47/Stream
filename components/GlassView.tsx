import React from 'react';
import { StyleSheet, View, ViewProps, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import { BorderRadius } from '@/constants/theme';
import { useTheme } from '@/context/ThemeContext';

interface GlassViewProps extends ViewProps {
  intensity?: number;
  tint?: 'light' | 'dark' | 'default';
  borderRadius?: number;
}

export const GlassView: React.FC<GlassViewProps> = ({
  children,
  style,
  intensity = 20,
  tint: customTint,
  borderRadius = BorderRadius.md,
  ...props
}) => {
  const { colors, isDark } = useTheme();
  const tint = (customTint as any) || (isDark ? 'dark' : 'light');

  if (Platform.OS === 'web') {
    return (
      <View
        style={[
          styles.webContainer,
          { borderRadius, backgroundColor: colors.glass, borderColor: colors.glassBorder },
          style,
        ]}
        {...props}
      >
        {children}
      </View>
    );
  }

  return (
    <BlurView
      intensity={intensity}
      tint={tint}
      style={[
        styles.container, 
        { borderRadius, borderColor: colors.glassBorder }, 
        style
      ]}
      {...props}
    >
      {children}
    </BlurView>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    borderWidth: 1,
  },
  webContainer: {
    borderWidth: 1,
  },
});
