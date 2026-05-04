import React from 'react';
import { View, Text, Pressable, StyleSheet, useWindowDimensions, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import Animated, { 
  useAnimatedStyle, 
  withSpring, 
  useSharedValue, 
} from 'react-native-reanimated';
import { BorderRadius } from '@/constants/theme';
import { useTheme } from '@/context/ThemeContext';

const TabButton = ({ state, descriptors, navigation, route, index }: any) => {
  const { colors } = useTheme();
  const { options } = descriptors[route.key];
  const isFocused = state.index === index;

  const scale = useSharedValue(1);

  const onPress = () => {
    scale.value = withSpring(1.2, {}, () => {
      scale.value = withSpring(1);
    });

    const event = navigation.emit({
      type: 'tabPress',
      target: route.key,
      canPreventDefault: true,
    });

    if (!isFocused && !event.defaultPrevented) {
      navigation.navigate(route.name);
    }
  };

  const animatedIconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: withSpring(isFocused ? 1.2 : 1) }],
  }));

  const Icon = options.tabBarIcon;

  return (
    <Pressable
      onPress={onPress}
      style={styles.tabButton}
    >
      <Animated.View style={animatedIconStyle}>
        {Icon ? Icon({ color: isFocused ? colors.primary : colors.textSecondary }) : null}
      </Animated.View>
      <Text style={[
        styles.tabLabel, 
        { color: isFocused ? colors.primary : colors.textSecondary, fontWeight: isFocused ? '600' : '400' }
      ]}>
        {options.title}
      </Text>
      {isFocused && (
        <Animated.View 
          entering={Animated.FadeIn}
          style={[styles.activeIndicator, { backgroundColor: colors.primary, shadowColor: colors.primary }]} 
        />
      )}
    </Pressable>
  );
};

export const CustomTabBar = (props: any) => {
  const { colors, isDark } = useTheme();
  const { width } = useWindowDimensions();
  
  return (
    <View style={[styles.container, { backgroundColor: colors.glass, borderColor: colors.glassBorder }]}>
      <BlurView intensity={Platform.OS === 'ios' ? 40 : 100} tint={isDark ? "dark" : "light"} style={StyleSheet.absoluteFill} />
      <View style={styles.contentContainer}>
        {props.state.routes.filter((route: any) => {
          const { options } = props.descriptors[route.key];
          return options.tabBarIcon !== undefined;
        }).map((route: any, index: number) => (
          <TabButton
            key={route.key}
            {...props}
            route={route}
            index={index}
          />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 30 : 20,
    left: 20,
    right: 20,
    height: 70,
    borderRadius: 35,
    overflow: 'hidden',
    borderWidth: 1,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
  },
  contentContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 10,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
  },
  tabLabel: {
    fontSize: 10,
    marginTop: 4,
  },
  activeIndicator: {
    position: 'absolute',
    bottom: 8,
    width: 4,
    height: 4,
    borderRadius: 2,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 4,
  }
});
