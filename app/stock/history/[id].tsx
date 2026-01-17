/**
 * Stock history screen for a specific item.
 */

import React, { useEffect, useCallback, useState } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useFocusEffect } from 'expo-router';
import { useColors } from '../../../src/hooks/useTheme';
import { useStockStore } from '../../../src/stores/useStockStore';
import { Header, ScreenContainer } from '../../../src/components/layout';
import { TeaLoader } from '../../../src/components';
import { EmptyState } from '../../../src/components/common';
import { StockHistoryItem } from '../../../src/components/stock';
import { STRINGS } from '../../../src/constants/strings';
import { SPACING, TYPOGRAPHY } from '../../../src/constants/theme';
import { getUnitShortLabel } from '../../../src/constants/units';

export default function StockHistoryScreen() {
  const { id, startDate, endDate } = useLocalSearchParams<{ 
    id: string; 
    startDate?: string; 
    endDate?: string;
  }>();
  const colors = useColors();
  const [isBackgroundRefreshing, setIsBackgroundRefreshing] = useState(false);
  const [isFirstLoad, setIsFirstLoad] = useState(true);

  const { currentItem, currentItemHistory, loadItemById, loadItemHistory } = useStockStore();

  useEffect(() => {
    if (id) {
      const minDisplayTime = 1500; // 1.5 seconds
      
      Promise.all([
        loadItemById(id),
        loadItemHistory(id),
        new Promise(resolve => setTimeout(resolve, minDisplayTime))
      ]).finally(() => {
        setIsFirstLoad(false);
      });
    }
  }, [id, loadItemById, loadItemHistory]);

  // Background refresh when screen comes into focus (not on first load)
  useFocusEffect(
    useCallback(() => {
      if (id && !isFirstLoad) {
        setIsBackgroundRefreshing(true);
        loadItemHistory(id).finally(() => {
          setIsBackgroundRefreshing(false);
        });
      }
    }, [id, loadItemHistory, isFirstLoad])
  );

  const unitLabel = currentItem ? getUnitShortLabel(currentItem.unit) : '';

  // Show tea loader on first load or background refresh
  if (!currentItem || (isFirstLoad && currentItemHistory.length === 0)) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <TeaLoader message="Loading history..." />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Background refresh indicator */}
      {isBackgroundRefreshing && (
        <View style={styles.backgroundRefreshIndicator}>
          <ActivityIndicator size="small" color={colors.primary} />
          <Text style={[styles.refreshText, { color: colors.textSecondary }]}>
            Updating history...
          </Text>
        </View>
      )}

      <Header
        title={STRINGS.stock.historyTitle}
        subtitle={`${currentItem?.name}${startDate && endDate ? ` - ${new Date(parseInt(startDate)).toLocaleDateString()} to ${new Date(parseInt(endDate)).toLocaleDateString()}` : ''}`}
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
          !isFirstLoad ? (
            <EmptyState
              icon="history"
              title={STRINGS.stock.noHistory}
              description={STRINGS.stock.noHistoryDescription}
            />
          ) : null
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
  backgroundRefreshIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm,
    gap: SPACING.xs,
    backgroundColor: 'transparent',
  },
  refreshText: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
  },
});
