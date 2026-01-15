/**
 * Home/Dashboard screen.
 */

import React, { useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, useColors } from '../../src/hooks/useTheme';
import { useStockStore } from '../../src/stores/useStockStore';
import { ScreenContainer, Card, Badge, EmptyState } from '../../src/components';
import { LowStockAlert, StockHistoryItem, StockCard } from '../../src/components/stock';
import { STRINGS } from '../../src/constants/strings';
import { SPACING, RADIUS, TYPOGRAPHY } from '../../src/constants/theme';

export default function HomeScreen() {
  const router = useRouter();
  const colors = useColors();
  const insets = useSafeAreaInsets();

  const {
    totalCount,
    lowStockCount,
    lowStockItems,
    homeItems,
    recentHistory,
    isLoading,
    loadDashboardData,
    loadHomeItems,
  } = useStockStore();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleAddStock = () => {
    router.push('/stock/add');
  };

  const handleViewStock = () => {
    router.push('/(tabs)/stock');
  };

  const handleViewLowStock = () => {
    router.push('/(tabs)/stock?lowStock=true');
  };

  const handleStockChange = useCallback(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const handleHomeToggle = useCallback(() => {
    loadHomeItems();
  }, [loadHomeItems]);

  return (
    <ScreenContainer scrollable refreshing={isLoading} onRefresh={loadDashboardData}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + SPACING.md }]}>
        <View>
          <Text style={[styles.welcomeText, { color: colors.textSecondary }]}>
            {STRINGS.home.welcome}
          </Text>
          <Text style={[styles.appName, { color: colors.primary }]}>
            {STRINGS.app.name}
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: colors.primary }]}
          onPress={handleAddStock}
          activeOpacity={0.7}
        >
          <MaterialCommunityIcons name="plus" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <TouchableOpacity
          style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
          onPress={handleViewStock}
          activeOpacity={0.7}
        >
          <View style={[styles.statIcon, { backgroundColor: colors.primaryLight }]}>
            <MaterialCommunityIcons
              name="package-variant"
              size={24}
              color={colors.primary}
            />
          </View>
          <Text style={[styles.statValue, { color: colors.text }]}>{totalCount}</Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            {STRINGS.home.totalItems}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.statCard,
            {
              backgroundColor: colors.surface,
              borderColor: lowStockCount > 0 ? colors.warning : colors.border,
            },
          ]}
          onPress={handleViewLowStock}
          activeOpacity={0.7}
        >
          <View
            style={[
              styles.statIcon,
              { backgroundColor: lowStockCount > 0 ? colors.warningLight : colors.backgroundSecondary },
            ]}
          >
            <MaterialCommunityIcons
              name="alert-outline"
              size={24}
              color={lowStockCount > 0 ? colors.warning : colors.iconSecondary}
            />
          </View>
          <Text
            style={[
              styles.statValue,
              { color: lowStockCount > 0 ? colors.warning : colors.text },
            ]}
          >
            {lowStockCount}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            {STRINGS.home.lowStock}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Quick Stock Access - Home Items */}
      {homeItems.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Quick Stock Access
            </Text>
            <TouchableOpacity onPress={handleViewStock}>
              <Text style={[styles.viewAllLink, { color: colors.primary }]}>
                {STRINGS.home.viewAll}
              </Text>
            </TouchableOpacity>
          </View>
          {homeItems.map((item) => (
            <StockCard
              key={item.id}
              item={item}
              onStockChange={handleStockChange}
              onHomeToggle={handleHomeToggle}
              showHomeButton={false}
            />
          ))}
        </View>
      )}

      {/* Low Stock Alert */}
      {lowStockItems.length > 0 && (
        <LowStockAlert items={lowStockItems} onPress={handleViewLowStock} />
      )}

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {STRINGS.home.quickActions}
        </Text>
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={[styles.quickAction, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={handleAddStock}
            activeOpacity={0.7}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: colors.successLight }]}>
              <MaterialCommunityIcons name="plus" size={20} color={colors.success} />
            </View>
            <Text style={[styles.quickActionText, { color: colors.text }]}>
              {STRINGS.stock.addItem}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.quickAction, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={handleViewStock}
            activeOpacity={0.7}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: colors.primaryLight }]}>
              <MaterialCommunityIcons name="format-list-bulleted" size={20} color={colors.primary} />
            </View>
            <Text style={[styles.quickActionText, { color: colors.text }]}>
              {STRINGS.home.viewAll}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Recent Activity */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {STRINGS.home.recentActivity}
          </Text>
          {recentHistory.length > 0 && (
            <TouchableOpacity onPress={handleViewStock}>
              <Text style={[styles.viewAllLink, { color: colors.primary }]}>
                {STRINGS.home.viewAll}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {recentHistory.length === 0 ? (
          <Card style={styles.emptyCard}>
            <View style={styles.emptyContent}>
              <MaterialCommunityIcons
                name="history"
                size={32}
                color={colors.iconSecondary}
              />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                {STRINGS.home.noActivity}
              </Text>
            </View>
          </Card>
        ) : (
          <View>
            {recentHistory.slice(0, 5).map((history) => (
              <StockHistoryItem
                key={history.id}
                history={history}
                showItemName
              />
            ))}
          </View>
        )}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  welcomeText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
  },
  appName: {
    fontSize: TYPOGRAPHY.fontSize['2xl'],
    fontFamily: TYPOGRAPHY.fontFamily.bold,
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  statCard: {
    flex: 1,
    padding: SPACING.base,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    alignItems: 'center',
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  statValue: {
    fontSize: TYPOGRAPHY.fontSize['2xl'],
    fontFamily: TYPOGRAPHY.fontFamily.bold,
  },
  statLabel: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    marginTop: SPACING.xs,
  },
  section: {
    marginTop: SPACING.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
  },
  viewAllLink: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
  },
  quickActions: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  quickAction: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
  },
  quickActionIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  quickActionText: {
    flex: 1,
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
  },
  emptyCard: {
    padding: SPACING.xl,
  },
  emptyContent: {
    alignItems: 'center',
  },
  emptyText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    marginTop: SPACING.sm,
  },
});
