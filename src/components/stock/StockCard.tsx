/**
 * Stock item card component.
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '../../hooks/useTheme';
import { SPACING, RADIUS, TYPOGRAPHY, SHADOWS } from '../../constants/theme';
import { StockItem, isLowStock, isOutOfStock } from '../../types/stock';
import { getCategoryById } from '../../constants/categories';
import { getUnitShortLabel } from '../../constants/units';
import { Badge } from '../common/Badge';
import { STRINGS } from '../../constants/strings';

interface StockCardProps {
  item: StockItem;
  onPress?: () => void;
  onIncrease?: () => void;
  onDecrease?: () => void;
}

export const StockCard: React.FC<StockCardProps> = ({
  item,
  onPress,
  onIncrease,
  onDecrease,
}) => {
  const theme = useTheme();
  const { colors } = theme;
  const router = useRouter();

  const category = getCategoryById(item.category);
  const unitLabel = getUnitShortLabel(item.unit);
  const lowStock = isLowStock(item);
  const outOfStock = isOutOfStock(item);

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      router.push(`/stock/${item.id}`);
    }
  };

  const getStockStatus = () => {
    if (outOfStock) {
      return { variant: 'error' as const, label: STRINGS.stock.outOfStock };
    }
    if (lowStock) {
      return { variant: 'warning' as const, label: STRINGS.stock.lowStockAlert };
    }
    return null;
  };

  const stockStatus = getStockStatus();

  return (
    <TouchableOpacity
      style={[
        styles.container,
        {
          backgroundColor: colors.surface,
          borderColor: outOfStock ? colors.error : lowStock ? colors.warning : colors.border,
        },
      ]}
      onPress={handlePress}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <View
          style={[
            styles.categoryIcon,
            { backgroundColor: category?.color ?? colors.primary },
          ]}
        >
          <MaterialCommunityIcons
            name={category?.icon as any ?? 'package-variant'}
            size={20}
            color="#FFFFFF"
          />
        </View>
        <View style={styles.headerText}>
          <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={[styles.category, { color: colors.textSecondary }]}>
            {category?.label ?? item.category}
          </Text>
        </View>
        {stockStatus && (
          <Badge
            label={stockStatus.label}
            variant={stockStatus.variant}
            size="sm"
          />
        )}
      </View>

      <View style={styles.content}>
        <View style={styles.quantitySection}>
          <Text style={[styles.quantityLabel, { color: colors.textSecondary }]}>
            {STRINGS.stock.currentQuantity}
          </Text>
          <View style={styles.quantityRow}>
            <Text
              style={[
                styles.quantity,
                {
                  color: outOfStock
                    ? colors.error
                    : lowStock
                    ? colors.warning
                    : colors.text,
                },
              ]}
            >
              {item.currentQuantity}
            </Text>
            <Text style={[styles.unit, { color: colors.textSecondary }]}>
              {unitLabel}
            </Text>
          </View>
          <Text style={[styles.minStock, { color: colors.textTertiary }]}>
            Min: {item.minStockLevel} {unitLabel}
          </Text>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.successLight }]}
            onPress={onIncrease}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons name="plus" size={20} color={colors.success} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.errorLight }]}
            onPress={onDecrease}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons name="minus" size={20} color={colors.error} />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    padding: SPACING.base,
    marginBottom: SPACING.md,
    ...SHADOWS.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  name: {
    fontSize: TYPOGRAPHY.fontSize.md,
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
  },
  category: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    marginTop: 2,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  quantitySection: {
    flex: 1,
  },
  quantityLabel: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    marginBottom: SPACING.xs,
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  quantity: {
    fontSize: TYPOGRAPHY.fontSize['2xl'],
    fontFamily: TYPOGRAPHY.fontFamily.bold,
  },
  unit: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    marginLeft: SPACING.xs,
  },
  minStock: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    marginTop: SPACING.xs,
  },
  actions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
