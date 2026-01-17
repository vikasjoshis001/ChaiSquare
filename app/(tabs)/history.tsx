/**
 * History screen - displays all stock activity with infinite scroll.
 */

import React, { useCallback, useMemo, useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { useColors } from '../../src/hooks/useTheme';
import { useStockStore } from '../../src/stores/useStockStore';
import { Card, TeaLoader } from '../../src/components';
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
  const router = useRouter();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [isBackgroundRefreshing, setIsBackgroundRefreshing] = useState(false);
  const [isFirstLoad, setIsFirstLoad] = useState(true);

  const {
    allHistory,
    isLoading,
    isLoadingMore,
    historyHasMore,
    loadAllHistory,
    loadMoreHistory,
  } = useStockStore();

  // Initial load with minimum display time
  useEffect(() => {
    if (isFirstLoad) {
      const minDisplayTime = 1500; // 1.5 seconds
      
      Promise.all([
        loadAllHistory(true),
        new Promise(resolve => setTimeout(resolve, minDisplayTime))
      ]).finally(() => {
        setIsFirstLoad(false);
      });
    }
  }, [isFirstLoad, loadAllHistory]);

  // Background refresh when screen comes into focus (not on first load)
  useFocusEffect(
    useCallback(() => {
      if (!isFirstLoad) {
        setIsBackgroundRefreshing(true);
        loadAllHistory(true).finally(() => {
          setIsBackgroundRefreshing(false);
        });
      }
    }, [loadAllHistory, isFirstLoad])
  );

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

  const renderDateHeader = (dateLabel: string, dateKey: string) => {
    const handleDatePress = () => {
      // Get start and end of the selected date
      const selectedDate = new Date(dateKey);
      const startOfDay = new Date(selectedDate.setHours(0, 0, 0, 0));
      const endOfDay = new Date(selectedDate.setHours(23, 59, 59, 999));
      
      // Navigate to first item of that date, passing date parameters
      const firstItemOfDay = groupedHistory.find(g => g.date === dateKey)?.data[0];
      if (firstItemOfDay) {
        router.push({
          pathname: `/stock/history/${firstItemOfDay.stockItemId}`,
          params: {
            startDate: startOfDay.getTime().toString(),
            endDate: endOfDay.getTime().toString(),
          }
        });
      }
    };

    return (
      <TouchableOpacity
        style={styles.dateHeader}
        onPress={handleDatePress}
        activeOpacity={0.7}
      >
        <View style={[styles.dateLine, { backgroundColor: colors.border }]} />
        <View style={styles.dateTextContainer}>
          <Text style={[styles.dateText, { color: colors.textSecondary }]}>
            {dateLabel}
          </Text>
          <MaterialCommunityIcons name="chevron-right" size={16} color={colors.textTertiary} />
        </View>
        <View style={[styles.dateLine, { backgroundColor: colors.border }]} />
      </TouchableOpacity>
    );
  };

  const renderItem = ({ item }: { item: DateGroup }) => (
    <View style={styles.dateSection}>
      {renderDateHeader(item.dateLabel, item.date)}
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

  // Show tea loader on first load or background refresh
  if (isLoading || (isBackgroundRefreshing && groupedHistory.length === 0)) {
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
        refreshing={false} // Disable manual refresh indicator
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
    flexGrow: 1,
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
  loadingText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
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
  dateTextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  loadingMore: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.lg,
    gap: SPACING.sm,
  },
  loadingMoreText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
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
});
