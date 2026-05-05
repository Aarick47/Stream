import React, { useState, useCallback, useRef, useEffect } from 'react';
import { StyleSheet, View, Text, Pressable, Dimensions, ActivityIndicator, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import YoutubePlayer, { YoutubeIframeRef } from 'react-native-youtube-iframe';
import * as ScreenOrientation from 'expo-screen-orientation';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withTiming, 
  FadeIn, 
  FadeOut
} from 'react-native-reanimated';
import { 
  ChevronLeft, 
  Play, 
  Pause, 
  RotateCcw, 
  RotateCw, 
  Volume2, 
  VolumeX, 
  Maximize, 
  Minimize 
} from 'lucide-react-native';
import { Colors, BorderRadius, Spacing } from '@/constants/theme';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function AdvancedTrailerPlayer() {
  const { id, title } = useLocalSearchParams();
  const router = useRouter();
  const playerRef = useRef<YoutubeIframeRef>(null);

  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const controlsOpacity = useSharedValue(1);

  // Poll for current time
  useEffect(() => {
    const interval = setInterval(async () => {
      if (playerRef.current && playing) {
        const time = await playerRef.current.getCurrentTime();
        const dur = await playerRef.current.getDuration();
        setCurrentTime(time);
        setDuration(dur);
      }
    }, 500);
    return () => clearInterval(interval);
  }, [playing]);
  
  // Handle Orientation
  useEffect(() => {
    // Unlock orientation to allow auto-rotate when entering player
    ScreenOrientation.unlockAsync();

    const subscription = ScreenOrientation.addOrientationChangeListener((event) => {
      setIsFullscreen(event.orientationInfo.orientation >= 3); // Landscape
    });

    return () => {
      // Explicitly lock back to portrait when leaving the player
      ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
      ScreenOrientation.removeOrientationChangeListener(subscription);
    };
  }, []);

  const toggleControls = () => {
    const nextState = !controlsVisible;
    setControlsVisible(nextState);
    controlsOpacity.value = withTiming(nextState ? 1 : 0, { duration: 300 });
  };

  const togglePlaying = useCallback(() => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (e) {}
    
    const nextPlaying = !playing;
    setPlaying(nextPlaying);
    
    if (nextPlaying) {
      setControlsVisible(true);
      controlsOpacity.value = withTiming(1, { duration: 300 });
    }
  }, [playing]);

  const toggleMuted = useCallback(() => {
    try {
      Haptics.selectionAsync();
    } catch (e) {}
    setMuted(prev => !prev);
  }, []);

  const toggleFullscreen = async () => {
    try {
      Haptics.selectionAsync();
    } catch (e) {}
    if (isFullscreen) {
      await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
    } else {
      await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE_LEFT);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const animatedControlsStyle = useAnimatedStyle(() => ({
    opacity: controlsOpacity.value,
  }));

  const handleSeek = async (offset: number) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const time = await playerRef.current?.getCurrentTime();
      if (time !== undefined) {
        playerRef.current?.seekTo(time + offset, true);
      }
    } catch (e) {}
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <View style={styles.container}>
      <View style={[styles.playerOuterContainer, isFullscreen && styles.fullscreenOuter]}>
        <View style={[styles.playerWrapper, { width: isFullscreen ? SCREEN_HEIGHT : SCREEN_WIDTH, height: isFullscreen ? SCREEN_WIDTH : SCREEN_WIDTH * 0.5625 }]}>
          <YoutubePlayer
            key={id as string}
            ref={playerRef}
            height={isFullscreen ? SCREEN_WIDTH : SCREEN_WIDTH * 0.5625}
            width={isFullscreen ? SCREEN_HEIGHT : SCREEN_WIDTH}
            play={playing}
            mute={muted}
            videoId={id as string}
            onReady={() => {
              setLoading(false);
              setPlaying(true);
              // Small delay then seek to 0 to force playback on some devices
              setTimeout(() => {
                playerRef.current?.seekTo(0, true);
              }, 500);
            }}
            onChangeState={(state) => {
              if (state === 'ended') setPlaying(false);
              if (state === 'playing') {
                setLoading(false);
                setPlaying(true);
              }
              if (state === 'paused') setPlaying(false);
              if (state === 'buffering') setLoading(true);
            }}
            initialPlayerParams={{
              controls: 0,
              modestbranding: 1,
              rel: 0,
              autoplay: 1,
            }}
            webViewProps={{
              allowsInlineMediaPlayback: true,
              mediaPlaybackRequiresUserAction: false,
              androidLayerType: 'hardware',
              javaScriptEnabled: true,
              domStorageEnabled: true,
            }}
          />
        </View>

        {/* Use a separate background Pressable for toggling controls */}
        <Pressable 
          style={styles.overlayContainer} 
          onPress={toggleControls}
        />

        <Animated.View 
          style={[styles.overlay, animatedControlsStyle, { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 3 }]} 
          pointerEvents={controlsVisible ? 'box-none' : 'none'}
        >
          <LinearGradient
            colors={['rgba(0,0,0,0.7)', 'transparent', 'rgba(0,0,0,0.8)']}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />

          {/* Top Bar */}
          <View style={styles.topBar} pointerEvents="box-none">
            <Pressable 
              onPress={async () => {
                try {
                  Haptics.selectionAsync();
                } catch (e) {}
                await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
                router.back();
              }} 
              style={styles.iconBtn}
            >
              <ChevronLeft color="#fff" size={28} />
            </Pressable>
            <Text style={styles.videoTitle} numberOfLines={1}>{title}</Text>
            <View style={{ width: 48 }} /> 
          </View>

          {/* Center Controls */}
          <View style={styles.centerControls} pointerEvents="box-none">
            <Pressable 
              onPress={() => handleSeek(-10)} 
              style={styles.sideBtn}
            >
              <RotateCcw color="#fff" size={32} />
            </Pressable>
            
            <Pressable onPress={togglePlaying} style={styles.playBtn}>
              {playing ? (
                <Pause color="#fff" size={42} fill="#fff" />
              ) : (
                <Play color="#fff" size={42} fill="#fff" style={{ marginLeft: 4 }} />
              )}
            </Pressable>

            <Pressable 
              onPress={() => handleSeek(10)} 
              style={styles.sideBtn}
            >
              <RotateCw color="#fff" size={32} />
            </Pressable>
          </View>

          {/* Bottom Bar */}
          <View style={styles.bottomBar} pointerEvents="box-none">
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${progress}%` }]} />
              </View>
              <View style={styles.timeInfo}>
                <Text style={styles.timeText}>
                  {formatTime(currentTime)} / {formatTime(duration)}
                </Text>
              </View>
            </View>

            <View style={styles.controlsRow} pointerEvents="box-none">
              <Pressable 
                onPress={toggleMuted} 
                style={styles.iconBtn}
                hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
              >
                {muted ? <VolumeX color="#fff" size={24} /> : <Volume2 color="#fff" size={24} />}
              </Pressable>
              
              <Pressable 
                onPress={toggleFullscreen} 
                style={styles.iconBtn}
                hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
              >
                {isFullscreen ? <Minimize color="#fff" size={24} /> : <Maximize color="#fff" size={24} />}
              </Pressable>
            </View>
          </View>
        </Animated.View>

        {loading && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color={Colors.primary} />
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  playerOuterContainer: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullscreenOuter: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: SCREEN_HEIGHT,
    height: SCREEN_WIDTH,
  },
  playerWrapper: {
    zIndex: 1,
  },
  overlayContainer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 2,
  },
  overlay: {
    flex: 1,
    justifyContent: 'space-between',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  topBar: {
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  videoTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    flex: 1,
  },
  centerControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 50,
  },
  playBtn: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  sideBtn: {
    padding: 10,
  },
  bottomBar: {
    paddingBottom: Platform.OS === 'ios' ? 40 : 20,
    paddingHorizontal: 20,
  },
  progressContainer: {
    width: '100%',
    marginBottom: 10,
  },
  progressBar: {
    width: '100%',
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
  },
  timeInfo: {
    marginTop: 8,
  },
  timeText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    fontWeight: '600',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 10,
  },
  iconBtn: {
    padding: 10,
  },
});
