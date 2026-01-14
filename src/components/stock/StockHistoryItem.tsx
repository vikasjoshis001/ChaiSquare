/**
 * Stock history item component.
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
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
}

export const StockHistoryItem: React.FC<StockHistoryItemProps> = ({
  history,
  itemName,
  unitLabel = '',
  showItemName = false,
}) => {
  const theme = useTheme();
  const { colors } = theme;

  const isIn = history.type === 'in';
  const displayName = showItemName
    ? (history as StockHistoryWithItem).itemName ?? itemName
    : undefined;
  const displayUnit = showItemName
    ? (history as StockHistoryWithItem).itemUnit ?? unitLabel
    : unitLabel;

  return (
    <View style={[styles.container, { backgroundColor: colors.surface }]}>
      <View
        style={[
          styles.iconContainer,
          { backgroundColor: isIn ? colors.successLight : colors.errorLight },
        ]}
      >
        <MaterialCommunityIcons
          name={isIn ? 'arrow-down' : 'arrow-up'}
          size={18}
          color={isIn ? colors.success : colors.error}
        />
      </View>

      <View style={styles.content}>
        <View style={styles.topRow}>
          <Text style={[styles.type, { color: isIn ? colors.success : colors.error }]}>
            {isIn ? STRINGS.stock.stockIn : STRINGS.stock.stockOut}
          </Text>
          <Text style={[styles.time, { color: colors.textTertiary }]}>
            {formatRelativeTime(history.createdAt)}
          </Text>
        </View>

        {displayName && (
          <Text style={[styles.itemName, { color: colors.text }]} numberOfLines={1}>
            {displayName}
          </Text>
        )}

        <View style={styles.bottomRow}>
          <Text
            style={[
              styles.quantity,
              { color: isIn ? colors.success : colors.error },
            ]}
          >
            {isIn ? '+' : '-'}{history.quantity} {displayUnit}
          </Text>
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
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.sm,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  type: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
  },
  time: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
  },
  itemName: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    marginBottom: 4,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quantity: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
  },
  notes: {
    flex: 1,
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    marginLeft: SPACING.md,
  },
});
