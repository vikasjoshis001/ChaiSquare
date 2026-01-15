/**
 * Stock item card component.
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Alert, TextInput } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '../../hooks/useTheme';
import { SPACING, RADIUS, TYPOGRAPHY, SHADOWS } from '../../constants/theme';
import { StockItem, isLowStock, isOutOfStock } from '../../types/stock';
import { getCategoryById } from '../../constants/categories';
import { getUnitShortLabel } from '../../constants/units';
import { Badge } from '../common/Badge';
import { STRINGS } from '../../constants/strings';
import { useStockStore } from '../../stores/useStockStore';

interface StockCardProps {
  item: StockItem;
  onPress?: () => void;
  onPinToggle?: () => void;
  onHomeToggle?: () => void;
  onStockChange?: () => void;
  showHomeButton?: boolean;
}

export const StockCard: React.FC<StockCardProps> = ({
  item,
  onPress,
  onPinToggle,
  onHomeToggle,
  onStockChange,
  showHomeButton = true,
}) => {
  const theme = useTheme();
  const { colors } = theme;
  const router = useRouter();
  const { pinItem, unpinItem, addToHome, removeFromHome, increaseStock, decreaseStock } = useStockStore();

  const [editValue, setEditValue] = useState('1');
  const [isEditing, setIsEditing] = useState(false);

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

  const handlePinToggle = async () => {
    if (item.isPinned) {
      await unpinItem(item.id);
    } else {
      const success = await pinItem(item.id);
      if (!success) {
        Alert.alert('Pin Limit Reached', 'You can only pin up to 3 items. Unpin an item first.');
      }
    }
    onPinToggle?.();
  };

  const handleHomeToggle = async () => {
    if (item.isOnHome) {
      await removeFromHome(item.id);
    } else {
      const success = await addToHome(item.id);
      if (!success) {
        Alert.alert('Home Limit Reached', 'You can only add up to 3 items to home. Remove an item first.');
      }
    }
    onHomeToggle?.();
  };

  const handleIncrease = async () => {
    const qty = parseFloat(editValue) || 1;
    try {
      await increaseStock(item.id, qty);
      onStockChange?.();
    } catch (error) {
      Alert.alert('Error', 'Failed to increase stock');
    }
  };

  const handleDecrease = async () => {
    const qty = parseFloat(editValue) || 1;
    if (item.currentQuantity < qty) {
      Alert.alert('Warning', `Cannot decrease by ${qty}. Current stock is ${item.currentQuantity}`);
      return;
    }
    try {
      await decreaseStock(item.id, qty);
      onStockChange?.();
    } catch (error) {
      Alert.alert('Error', 'Failed to decrease stock');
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
        item.isPinned && styles.pinnedContainer,
      ]}
      onPress={handlePress}
      activeOpacity={0.7}
    >
      {/* Home indicator */}
      {item.isOnHome && (
        <View style={[styles.homeBadge, { backgroundColor: colors.warning }]}>
          <MaterialCommunityIcons name="star" size={12} color="#FFFFFF" />
        </View>
      )}

      {/* Pin indicator */}
      {item.isPinned && (
        <View style={[styles.pinnedBadge, { backgroundColor: colors.primary }]}>
          <MaterialCommunityIcons name="pin" size={12} color="#FFFFFF" />
        </View>
      )}

      <View style={styles.header}>
        {/* Image or Category Icon */}
        {item.imageUri ? (
          <Image source={{ uri: item.imageUri }} style={styles.itemImage} />
        ) : (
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
        )}
        <View style={styles.headerText}>
          <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={[styles.category, { color: colors.textSecondary }]}>
            {category?.label ?? item.category}
          </Text>
        </View>

        {/* Home Button (Star) */}
        {showHomeButton && (
          <TouchableOpacity
            style={[
              styles.iconButton,
              { backgroundColor: item.isOnHome ? colors.warningLight : colors.backgroundSecondary },
            ]}
            onPress={handleHomeToggle}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <MaterialCommunityIcons
              name={item.isOnHome ? 'star' : 'star-outline'}
              size={18}
              color={item.isOnHome ? colors.warning : colors.textSecondary}
            />
          </TouchableOpacity>
        )}

        {/* Pin Button */}
        <TouchableOpacity
          style={[
            styles.iconButton,
            { backgroundColor: item.isPinned ? colors.primaryLight : colors.backgroundSecondary },
          ]}
          onPress={handlePinToggle}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <MaterialCommunityIcons
            name={item.isPinned ? 'pin' : 'pin-outline'}
            size={18}
            color={item.isPinned ? colors.primary : colors.textSecondary}
          />
        </TouchableOpacity>
      </View>

      {/* Stock Status Badge */}
      {stockStatus && (
        <View style={styles.statusBadge}>
          <Badge
            label={stockStatus.label}
            variant={stockStatus.variant}
            size="sm"
          />
        </View>
      )}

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
            style={[styles.actionButton, { backgroundColor: colors.errorLight }]}
            onPress={handleDecrease}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons name="minus" size={20} color={colors.error} />
          </TouchableOpacity>

          <View style={[styles.valueContainer, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
            <TextInput
              style={[styles.valueInput, { color: colors.text }]}
              value={editValue}
              onChangeText={setEditValue}
              keyboardType="decimal-pad"
              selectTextOnFocus
            />
          </View>

          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.successLight }]}
            onPress={handleIncrease}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons name="plus" size={20} color={colors.success} />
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
    position: 'relative',
    ...SHADOWS.sm,
  },
  pinnedContainer: {
    borderWidth: 2,
  },
  pinnedBadge: {
    position: 'absolute',
    top: -6,
    left: 12,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 1,
  },
  homeBadge: {
    position: 'absolute',
    top: -6,
    right: 12,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 1,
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
  itemImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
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
  iconButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: SPACING.xs,
  },
  statusBadge: {
    marginBottom: SPACING.sm,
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
    alignItems: 'center',
    gap: SPACING.xs,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  valueContainer: {
    minWidth: 50,
    height: 36,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
  },
  valueInput: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
    textAlign: 'center',
    minWidth: 30,
    padding: 0,
  },
});
