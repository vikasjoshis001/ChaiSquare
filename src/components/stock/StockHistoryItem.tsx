/**
 * Stock history item component with circular image thumbnail.
 */

import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '../../hooks/useTheme';
import { SPACING, RADIUS, TYPOGRAPHY } from '../../constants/theme';
import { StockHistory, StockHistoryWithItem } from '../../types/history';
import { formatRelativeTime } from '../../utils/formatters';
import { STRINGS } from '../../constants/strings';

interface StockHistoryItemProps {
  history: StockHistory | StockHistoryWithItem;
  itemName?: string;
  unitLabel?: string;
  showItemName?: boolean;
  onPress?: (history: StockHistory | StockHistoryWithItem) => void;
}

export const StockHistoryItem: React.FC<StockHistoryItemProps> = ({
  history,
  itemName,
  unitLabel = '',
  showItemName = false,
  onPress,
}) => {
  const { colors } = useTheme();
  const router = useRouter();

  const isIn = history.type === 'in';
  const historyWithItem = history as StockHistoryWithItem;
  const displayName = showItemName
    ? historyWithItem.itemName ?? itemName
    : undefined;
  const displayUnit = showItemName
    ? historyWithItem.itemUnit ?? unitLabel
    : unitLabel;
  const imageUri = showItemName ? historyWithItem.itemImageUri : null;

  const handlePress = () => {
    if (onPress) {
      onPress(history);
    } else if (showItemName) {
      // Default navigation when showing item name
      const historyWithItem = history as StockHistoryWithItem;
      if (historyWithItem.stockItemId) {
        router.push(`/stock/history/${historyWithItem.stockItemId}`);
      }
    }
  };

  return (
    <TouchableOpacity
      style={[styles.container, { backgroundColor: colors.surface }]}
      onPress={handlePress}
      activeOpacity={0.7}
    >
      {/* Left: Image or Icon */}
      <View style={styles.imageContainer}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.image} />
        ) : (
          <View style={[styles.iconPlaceholder, { backgroundColor: colors.backgroundSecondary }]}>
            <MaterialCommunityIcons
              name="package-variant"
              size={24}
              color={colors.iconSecondary}
            />
          </View>
        )}
        {/* Status indicator overlay */}
        <View
          style={[
            styles.statusIndicator,
            { backgroundColor: isIn ? colors.success : colors.error },
          ]}
        >
          <MaterialCommunityIcons
            name={isIn ? 'arrow-down' : 'arrow-up'}
            size={10}
            color="#FFFFFF"
          />
        </View>
      </View>

      {/* Content */}
      <View style={styles.content}>
        {/* Top Row: Name and Time */}
        <View style={styles.topRow}>
          {displayName && (
            <Text style={[styles.itemName, { color: colors.text }]} numberOfLines={1}>
              {displayName}
            </Text>
          )}
          <Text style={[styles.time, { color: colors.textTertiary }]}>
            {formatRelativeTime(history.createdAt)}
          </Text>
        </View>

        {/* Bottom Row: Quantity and Notes */}
        <View style={styles.bottomRow}>
          <View style={styles.quantityContainer}>
            <Text
              style={[
                styles.quantity,
                { color: isIn ? colors.success : colors.error },
              ]}
            >
              {isIn ? '+' : '-'}{history.quantity} {displayUnit}
            </Text>
            <Text
              style={[
                styles.typeLabel,
                { color: isIn ? colors.success : colors.error },
              ]}
            >
              {isIn ? STRINGS.stock.stockIn : STRINGS.stock.stockOut}
            </Text>
          </View>
          {history.notes && (
            <Text
              style={[styles.notes, { color: colors.textSecondary }]}
              numberOfLines={1}
            >
              {history.notes}
            </Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.sm,
  },
  imageContainer: {
    position: 'relative',
    marginRight: SPACING.md,
  },
  image: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  iconPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusIndicator: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  content: {
    flex: 1,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  itemName: {
    flex: 1,
    fontSize: TYPOGRAPHY.fontSize.base,
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
    marginRight: SPACING.sm,
  },
  time: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  quantity: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
  },
  typeLabel: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    textTransform: 'uppercase',
  },
  notes: {
    flex: 1,
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    textAlign: 'right',
    marginLeft: SPACING.sm,
  },
});
