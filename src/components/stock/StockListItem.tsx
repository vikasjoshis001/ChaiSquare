/**
 * Compact list item component for stock items.
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '../../hooks/useTheme';
import { SPACING, RADIUS, TYPOGRAPHY } from '../../constants/theme';
import { StockItem, isLowStock, isOutOfStock } from '../../types/stock';
import { getCategoryById } from '../../constants/categories';
import { getUnitShortLabel } from '../../constants/units';

interface StockListItemProps {
  item: StockItem;
  onPress?: () => void;
}

export const StockListItem: React.FC<StockListItemProps> = ({
  item,
  onPress,
}) => {
  const { colors } = useTheme();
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

  const statusColor = outOfStock ? colors.error : lowStock ? colors.warning : colors.success;

  return (
    <TouchableOpacity
      style={[
        styles.container,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
      ]}
      onPress={handlePress}
      activeOpacity={0.7}
    >
      {/* Status indicator */}
      <View style={[styles.statusIndicator, { backgroundColor: statusColor }]} />

      {/* Image or Icon */}
      {item.imageUri ? (
        <Image source={{ uri: item.imageUri }} style={styles.image} />
      ) : (
        <View style={[styles.iconContainer, { backgroundColor: category?.color ?? colors.primary }]}>
          <MaterialCommunityIcons
            name={category?.icon as any ?? 'package-variant'}
            size={16}
            color="#FFFFFF"
          />
        </View>
      )}

      {/* Item Info */}
      <View style={styles.info}>
        <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={[styles.category, { color: colors.textSecondary }]} numberOfLines={1}>
          {category?.label}
        </Text>
      </View>

      {/* Quantity */}
      <View style={styles.quantityContainer}>
        <Text
          style={[
            styles.quantity,
            { color: outOfStock ? colors.error : lowStock ? colors.warning : colors.text },
          ]}
        >
          {item.currentQuantity}
        </Text>
        <Text style={[styles.unit, { color: colors.textSecondary }]}>{unitLabel}</Text>
      </View>

      {/* Badges */}
      <View style={styles.badges}>
        {item.isOnHome && (
          <MaterialCommunityIcons name="star" size={14} color={colors.warning} />
        )}
        {item.isPinned && (
          <MaterialCommunityIcons name="pin" size={14} color={colors.primary} />
        )}
      </View>

      <MaterialCommunityIcons name="chevron-right" size={20} color={colors.textTertiary} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.xs,
    borderRadius: RADIUS.md,
    borderWidth: 1,
  },
  statusIndicator: {
    width: 4,
    height: 32,
    borderRadius: 2,
    marginRight: SPACING.sm,
  },
  image: {
    width: 36,
    height: 36,
    borderRadius: 8,
    marginRight: SPACING.sm,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  info: {
    flex: 1,
    marginRight: SPACING.sm,
  },
  name: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
  },
  category: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    marginTop: 2,
  },
  quantityContainer: {
    alignItems: 'flex-end',
    marginRight: SPACING.sm,
  },
  quantity: {
    fontSize: TYPOGRAPHY.fontSize.md,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
  },
  unit: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
  },
  badges: {
    flexDirection: 'row',
    gap: 4,
    marginRight: SPACING.xs,
  },
});
