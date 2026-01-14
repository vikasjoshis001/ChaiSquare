/**
 * Card component for content containers.
 */

import React from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { SPACING, RADIUS, SHADOWS } from '../../constants/theme';

interface CardProps {
  children: React.ReactNode;
  onPress?: () => void;
  style?: ViewStyle;
  padding?: keyof typeof SPACING | number;
  elevated?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  onPress,
  style,
  padding = 'base',
  elevated = true,
}) => {
  const theme = useTheme();
  const { colors } = theme;

  const paddingValue = typeof padding === 'number' ? padding : SPACING[padding];

  const cardStyle: ViewStyle = {
    backgroundColor: colors.surface,
    borderRadius: RADIUS.lg,
    padding: paddingValue,
    borderWidth: 1,
    borderColor: colors.border,
    ...(elevated ? SHADOWS.sm : {}),
  };

  if (onPress) {
    return (
      <TouchableOpacity
        style={[cardStyle, style]}
        onPress={onPress}
        activeOpacity={0.7}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return <View style={[cardStyle, style]}>{children}</View>;
};

const styles = StyleSheet.create({});
