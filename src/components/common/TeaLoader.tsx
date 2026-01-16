/**
 * Tea-themed loader with biscuit dipping animation.
 */

import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import { useColors } from '../../hooks/useTheme';
import { SPACING, TYPOGRAPHY, COLORS } from '../../constants/theme';

interface TeaLoaderProps {
  message?: string;
}

export const TeaLoader: React.FC<TeaLoaderProps> = ({ message = 'Loading...' }) => {
  const colors = useColors();
  const biscuitY = useRef(new Animated.Value(0)).current;
  const steamOpacity = useRef(new Animated.Value(0)).current;
  const steamY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Biscuit dipping animation
    const biscuitAnimation = Animated.loop(
      Animated.sequence([
        // Dip down into tea
        Animated.timing(biscuitY, {
          toValue: 35,
          duration: 800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        // Hold in tea (soaking)
        Animated.delay(600),
        // Pull up
        Animated.timing(biscuitY, {
          toValue: 0,
          duration: 600,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        // Pause before next dip
        Animated.delay(400),
      ])
    );

    // Steam animation
    const steamAnimation = Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(steamOpacity, {
            toValue: 0.7,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(steamOpacity, {
            toValue: 0,
            duration: 1000,
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.timing(steamY, {
            toValue: -15,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(steamY, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ]),
      ])
    );

    biscuitAnimation.start();
    steamAnimation.start();

    return () => {
      biscuitAnimation.stop();
      steamAnimation.stop();
    };
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.animationContainer}>
        {/* Biscuit - rendered first so it goes behind the cup */}
        <Animated.View
          style={[
            styles.biscuitContainer,
            {
              transform: [{ translateY: biscuitY }],
            },
          ]}
        >
          <View style={styles.biscuit}>
            {/* Biscuit body */}
            <View style={[styles.biscuitBody, { backgroundColor: '#D4A574' }]}>
              {/* Biscuit holes/texture */}
              <View style={[styles.biscuitHole, { top: 8, left: 6 }]} />
              <View style={[styles.biscuitHole, { top: 8, right: 6 }]} />
              <View style={[styles.biscuitHole, { top: 20, left: 10 }]} />
              <View style={[styles.biscuitHole, { top: 20, right: 10 }]} />
              <View style={[styles.biscuitHole, { top: 32, left: 6 }]} />
              <View style={[styles.biscuitHole, { top: 32, right: 6 }]} />
            </View>
          </View>
        </Animated.View>

        {/* Tea Cup */}
        <View style={styles.cupContainer}>
          {/* Steam */}
          <Animated.View
            style={[
              styles.steam,
              {
                opacity: steamOpacity,
                transform: [{ translateY: steamY }],
              },
            ]}
          >
            <View style={[styles.steamLine, { backgroundColor: colors.textTertiary }]} />
            <View style={[styles.steamLine, styles.steamLine2, { backgroundColor: colors.textTertiary }]} />
            <View style={[styles.steamLine, styles.steamLine3, { backgroundColor: colors.textTertiary }]} />
          </Animated.View>

          {/* Cup Body */}
          <View style={[styles.cup, { backgroundColor: COLORS.brand.gold }]}>
            {/* Tea liquid */}
            <View style={[styles.tea, { backgroundColor: COLORS.brand.brown }]} />
          </View>

          {/* Cup Handle */}
          <View style={[styles.handle, { borderColor: COLORS.brand.gold }]} />

          {/* Saucer */}
          <View style={[styles.saucer, { backgroundColor: COLORS.brand.goldDark }]} />
        </View>
      </View>

      <Text style={[styles.message, { color: colors.textSecondary }]}>{message}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  animationContainer: {
    width: 120,
    height: 140,
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginBottom: SPACING.lg,
    position: 'relative',
  },
  cupContainer: {
    alignItems: 'center',
    position: 'relative',
    zIndex: 2,
  },
  steam: {
    position: 'absolute',
    top: -25,
    flexDirection: 'row',
    gap: 4,
  },
  steamLine: {
    width: 3,
    height: 20,
    borderRadius: 2,
  },
  steamLine2: {
    height: 16,
    marginTop: 4,
  },
  steamLine3: {
    height: 14,
    marginTop: 6,
  },
  cup: {
    width: 60,
    height: 45,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    overflow: 'hidden',
  },
  tea: {
    position: 'absolute',
    bottom: 0,
    left: 4,
    right: 4,
    height: 38,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
  },
  handle: {
    position: 'absolute',
    right: -1,
    top: 10,
    width: 14,
    height: 20,
    borderWidth: 5,
    borderLeftWidth: 0,
    borderTopRightRadius: 10,
    borderBottomRightRadius: 10,
    zIndex: -1,
  },
  saucer: {
    width: 80,
    height: 8,
    borderRadius: 4,
    marginTop: -2,
  },
  biscuitContainer: {
    position: 'absolute',
    top: 15,
    right: 32,
    zIndex: 1,
  },
  biscuit: {
    transform: [{ rotate: '20deg' }],
  },
  biscuitBody: {
    width: 22,
    height: 55,
    borderRadius: 4,
  },
  biscuitHole: {
    position: 'absolute',
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#C4956A',
  },
  message: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    textAlign: 'center',
  },
});
