/**
 * Badge component for status indicators.
 */

import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { SPACING, RADIUS, TYPOGRAPHY } from '../../constants/theme';

type BadgeVariant = 'default' | 'success' | 'warning' | 'error' | 'info' | 'primary';
type BadgeSize = 'sm' | 'md' | 'lg';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  size?: BadgeSize;
  icon?: keyof typeof MaterialCommunityIcons.glyphMap;
  style?: ViewStyle;
}

export const Badge: React.FC<BadgeProps> = ({
  label,
  variant = 'default',
  size = 'md',
  icon,
  style,
}) => {
  const theme = useTheme();
  const { colors } = theme;

  const getColors = () => {
    switch (variant) {
      case 'success':
        return { bg: colors.successLight, text: colors.success };
      case 'warning':
        return { bg: colors.warningLight, text: colors.warning };
      case 'error':
        return { bg: colors.errorLight, text: colors.error };
      case 'info':
        return { bg: colors.infoLight, text: colors.info };
      case 'primary':
        return { bg: colors.primaryLight, text: colors.primary };
      default:
        return { bg: colors.backgroundSecondary, text: colors.textSecondary };
    }
  };

  const getSize = () => {
    switch (size) {
      case 'sm':
        return {
          paddingVertical: SPACING.xs,
          paddingHorizontal: SPACING.sm,
          fontSize: TYPOGRAPHY.fontSize.xs,
          iconSize: 12,
        };
      case 'lg':
        return {
          paddingVertical: SPACING.sm,
          paddingHorizontal: SPACING.base,
          fontSize: TYPOGRAPHY.fontSize.base,
          iconSize: 18,
        };
      default:
        return {
          paddingVertical: SPACING.xs + 2,
          paddingHorizontal: SPACING.md,
          fontSize: TYPOGRAPHY.fontSize.sm,
          iconSize: 14,
        };
    }
  };

  const colorSet = getColors();
  const sizeSet = getSize();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colorSet.bg,
          paddingVertical: sizeSet.paddingVertical,
          paddingHorizontal: sizeSet.paddingHorizontal,
        },
        style,
      ]}
    >
      {icon && (
        <MaterialCommunityIcons
          name={icon}
          size={sizeSet.iconSize}
          color={colorSet.text}
          style={styles.icon}
        />
      )}
      <Text
        style={[
          styles.label,
          {
            color: colorSet.text,
            fontSize: sizeSet.fontSize,
          },
        ]}
      >
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.full,
    alignSelf: 'flex-start',
  },
  icon: {
    marginRight: SPACING.xs,
  },
  label: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
  },
});
