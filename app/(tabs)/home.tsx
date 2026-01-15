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
import { LowStockAlert, StockHistoryItem, StockGridItem } from '../../src/components/stock';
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

      {/* Stats and Quick Actions Grid */}
      <View style={styles.actionsGrid}>
        {/* Left Column: Total Items + Add Stock */}
        <View style={styles.actionColumn}>
          <TouchableOpacity
            style={[styles.pillCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={handleViewStock}
            activeOpacity={0.7}
          >
            <View style={[styles.pillIcon, { backgroundColor: colors.primaryLight }]}>
              <MaterialCommunityIcons
                name="package-variant"
                size={20}
                color={colors.primary}
              />
            </View>
            <Text style={[styles.pillLabel, { color: colors.textSecondary }]}>
              {STRINGS.home.totalItems}
            </Text>
            <Text style={[styles.pillValue, { color: colors.text }]}>{totalCount}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.pillCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={handleAddStock}
            activeOpacity={0.7}
          >
            <View style={[styles.pillIcon, { backgroundColor: colors.successLight }]}>
              <MaterialCommunityIcons name="plus" size={20} color={colors.success} />
            </View>
            <Text style={[styles.pillLabel, { color: colors.text }]}>
              {STRINGS.stock.addItem}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Right Column: Low Stock + View All */}
        <View style={styles.actionColumn}>
          <TouchableOpacity
            style={[
              styles.pillCard,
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
                styles.pillIcon,
                { backgroundColor: lowStockCount > 0 ? colors.warningLight : colors.backgroundSecondary },
              ]}
            >
              <MaterialCommunityIcons
                name="alert-outline"
                size={20}
                color={lowStockCount > 0 ? colors.warning : colors.iconSecondary}
              />
            </View>
            <Text style={[styles.pillLabel, { color: colors.textSecondary }]}>
              {STRINGS.home.lowStock}
            </Text>
            <Text
              style={[
                styles.pillValue,
                { color: lowStockCount > 0 ? colors.warning : colors.text },
              ]}
            >
              {lowStockCount}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.pillCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={handleViewStock}
            activeOpacity={0.7}
          >
            <View style={[styles.pillIcon, { backgroundColor: colors.primaryLight }]}>
              <MaterialCommunityIcons name="format-list-bulleted" size={20} color={colors.primary} />
            </View>
            <Text style={[styles.pillLabel, { color: colors.text }]}>
              {STRINGS.home.viewAll}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Quick Stock Access - Home Items Grid */}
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
          <View style={styles.homeGrid}>
            {homeItems.map((item) => (
              <StockGridItem
                key={item.id}
                item={item}
                onStockChange={handleStockChange}
              />
            ))}
          </View>
        </View>
      )}

      {/* Low Stock Alert */}
      {lowStockItems.length > 0 && (
        <LowStockAlert items={lowStockItems} onPress={handleViewLowStock} />
      )}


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
  actionsGrid: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  actionColumn: {
    flex: 1,
    gap: SPACING.md,
  },
  pillCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
  },
  pillIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  pillLabel: {
    flex: 1,
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
  },
  pillValue: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
  },
  section: {
    marginTop: SPACING.lg,
  },
  homeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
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
