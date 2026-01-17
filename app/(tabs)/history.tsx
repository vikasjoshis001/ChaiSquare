/**
 * History screen - displays all stock activity with infinite scroll.
 */

import React, { useEffect, useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '../../src/hooks/useTheme';
import { useStockStore } from '../../src/stores/useStockStore';
import { Card } from '../../src/components';
import { StockHistoryItem } from '../../src/components/stock';
import { STRINGS } from '../../src/constants/strings';
import { SPACING, TYPOGRAPHY } from '../../src/constants/theme';
import { StockHistoryWithItem } from '../../src/types/history';

interface DateGroup {
  date: string;
  dateLabel: string;
  data: StockHistoryWithItem[];
}

const formatDateLabel = (timestamp: number): string => {
  const date = new Date(timestamp);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const isToday = date.toDateString() === today.toDateString();
  const isYesterday = date.toDateString() === yesterday.toDateString();

  if (isToday) return 'Today';
  if (isYesterday) return 'Yesterday';

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const getDateKey = (timestamp: number): string => {
  return new Date(timestamp).toDateString();
};

export default function HistoryScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();

  const {
    allHistory,
    isLoading,
    isLoadingMore,
    historyHasMore,
    loadAllHistory,
    loadMoreHistory,
  } = useStockStore();

  useEffect(() => {
    loadAllHistory(true);
  }, [loadAllHistory]);

  const handleRefresh = useCallback(() => {
    loadAllHistory(true);
  }, [loadAllHistory]);

  const handleLoadMore = useCallback(() => {
    if (!isLoadingMore && historyHasMore) {
      loadMoreHistory();
    }
  }, [isLoadingMore, historyHasMore, loadMoreHistory]);

  // Group history by date
  const groupedHistory = useMemo((): DateGroup[] => {
    const groups: Map<string, DateGroup> = new Map();

    allHistory.forEach((item) => {
      const dateKey = getDateKey(item.createdAt);
      if (!groups.has(dateKey)) {
        groups.set(dateKey, {
          date: dateKey,
          dateLabel: formatDateLabel(item.createdAt),
          data: [],
        });
      }
      groups.get(dateKey)!.data.push(item);
    });

    return Array.from(groups.values());
  }, [allHistory]);

  const renderDateHeader = (dateLabel: string) => (
    <View style={styles.dateHeader}>
      <View style={[styles.dateLine, { backgroundColor: colors.border }]} />
      <Text style={[styles.dateText, { color: colors.textSecondary, backgroundColor: colors.background }]}>
        {dateLabel}
      </Text>
      <View style={[styles.dateLine, { backgroundColor: colors.border }]} />
    </View>
  );

  const renderItem = ({ item }: { item: DateGroup }) => (
    <View style={styles.dateSection}>
      {renderDateHeader(item.dateLabel)}
      {item.data.map((history) => (
        <StockHistoryItem
          key={history.id}
          history={history}
          showItemName
        />
      ))}
    </View>
  );

  const renderFooter = () => {
    if (!isLoadingMore) return null;
    return (
      <View style={styles.loadingMore}>
        <ActivityIndicator size="small" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
          Loading more...
        </Text>
      </View>
    );
  };

  const renderEmpty = () => (
    <Card style={styles.emptyCard}>
      <View style={styles.emptyContent}>
        <MaterialCommunityIcons
          name="history"
          size={48}
          color={colors.iconSecondary}
        />
        <Text style={[styles.emptyTitle, { color: colors.text }]}>
          {STRINGS.home.noActivity}
        </Text>
        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
          Stock changes will appear here
        </Text>
      </View>
    </Card>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + SPACING.md }]}>
        <Text style={[styles.title, { color: colors.text }]}>
          {STRINGS.navigation.history}
        </Text>
      </View>

      {/* History List */}
      <FlatList
        data={groupedHistory}
        renderItem={renderItem}
        keyExtractor={(item) => item.date}
        contentContainerStyle={[
          styles.listContent,
          groupedHistory.length === 0 && styles.emptyList,
        ]}
        refreshing={isLoading}
        onRefresh={handleRefresh}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.3}
        ListEmptyComponent={!isLoading ? renderEmpty : null}
        ListFooterComponent={renderFooter}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: SPACING.base,
    paddingBottom: SPACING.md,
  },
  title: {
    fontSize: TYPOGRAPHY.fontSize['2xl'],
    fontFamily: TYPOGRAPHY.fontFamily.bold,
  },
  listContent: {
    paddingHorizontal: SPACING.base,
    paddingBottom: SPACING.xl,
  },
  emptyList: {
    flex: 1,
  },
  dateSection: {
    marginBottom: SPACING.md,
  },
  dateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
    marginTop: SPACING.sm,
  },
  dateLine: {
    flex: 1,
    height: 1,
  },
  dateText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
    paddingHorizontal: SPACING.md,
  },
  emptyCard: {
    padding: SPACING.xl,
    marginTop: SPACING.xl,
  },
  emptyContent: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  emptyTitle: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
    marginTop: SPACING.md,
  },
  emptyText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    marginTop: SPACING.xs,
  },
  loadingMore: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.lg,
    gap: SPACING.sm,
  },
  loadingText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
  },
});
