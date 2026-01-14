/**
 * Stock history screen for a specific item.
 */

import React, { useEffect } from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useColors } from '../../../src/hooks/useTheme';
import { useStockStore } from '../../../src/stores/useStockStore';
import { Header, ScreenContainer } from '../../../src/components/layout';
import { EmptyState } from '../../../src/components/common';
import { StockHistoryItem } from '../../../src/components/stock';
import { STRINGS } from '../../../src/constants/strings';
import { SPACING, TYPOGRAPHY } from '../../../src/constants/theme';
import { getUnitShortLabel } from '../../../src/constants/units';

export default function StockHistoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();

  const { currentItem, currentItemHistory, loadItemById, loadItemHistory } = useStockStore();

  useEffect(() => {
    if (id) {
      loadItemById(id);
      loadItemHistory(id);
    }
  }, [id]);

  const unitLabel = currentItem ? getUnitShortLabel(currentItem.unit) : '';

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header
        title={STRINGS.stock.historyTitle}
        subtitle={currentItem?.name}
        showBack
      />

      <FlatList
        data={currentItemHistory}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <StockHistoryItem history={item} unitLabel={unitLabel} />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState
            icon="history"
            title={STRINGS.stock.noHistory}
            description={STRINGS.stock.noHistoryDescription}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    padding: SPACING.base,
    flexGrow: 1,
  },
});
