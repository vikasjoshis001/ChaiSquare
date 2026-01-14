/**
 * Low stock alert banner component.
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '../../hooks/useTheme';
import { SPACING, RADIUS, TYPOGRAPHY } from '../../constants/theme';
import { StockItem } from '../../types/stock';
import { STRINGS } from '../../constants/strings';

interface LowStockAlertProps {
  items: StockItem[];
  onPress?: () => void;
}

export const LowStockAlert: React.FC<LowStockAlertProps> = ({ items, onPress }) => {
  const theme = useTheme();
  const { colors } = theme;
  const router = useRouter();

  if (items.length === 0) {
    return null;
  }

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      router.push('/stock?lowStock=true');
    }
  };

  const outOfStockCount = items.filter((item) => item.currentQuantity <= 0).length;
  const lowStockCount = items.length - outOfStockCount;

  return (
    <TouchableOpacity
      style={[styles.container, { backgroundColor: colors.warningLight }]}
      onPress={handlePress}
      activeOpacity={0.7}
    >
      <View style={[styles.iconContainer, { backgroundColor: colors.warning }]}>
        <MaterialCommunityIcons name="alert" size={20} color="#FFFFFF" />
      </View>
      <View style={styles.content}>
        <Text style={[styles.title, { color: colors.text }]}>
          {STRINGS.stock.lowStockAlert}
        </Text>
        <Text style={[styles.description, { color: colors.textSecondary }]}>
          {outOfStockCount > 0
            ? `${outOfStockCount} out of stock, ${lowStockCount} low stock`
            : `${items.length} items running low`}
        </Text>
      </View>
      <MaterialCommunityIcons
        name="chevron-right"
        size={24}
        color={colors.textSecondary}
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.base,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.base,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  title: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
  },
  description: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    marginTop: 2,
  },
});
