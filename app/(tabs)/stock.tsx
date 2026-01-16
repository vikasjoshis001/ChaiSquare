/**
 * Stock list screen.
 */

import React, { useEffect, useState, useCallback, useRef } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '../../src/hooks/useTheme';
import { useStockStore } from '../../src/stores/useStockStore';
import { ScreenContainer, Input, EmptyState, Modal, TeaLoader } from '../../src/components';
import { StockCard, StockListItem, StockGridItem, GRID_ITEM_WIDTH } from '../../src/components/stock';
import { STRINGS } from '../../src/constants/strings';
import { SPACING, RADIUS, TYPOGRAPHY } from '../../src/constants/theme';
import { CATEGORIES, CategoryId } from '../../src/constants/categories';
import { StockItem } from '../../src/types/stock';

type ViewMode = 'card' | 'list' | 'grid';

export default function StockScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ lowStock?: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();

  const {
    items,
    filters,
    isLoading,
    isRefreshing,
    loadItems,
    refreshItems,
    setFilters,
  } = useStockStore();

  const [showCategoryFilter, setShowCategoryFilter] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('card');
  const [showLoader, setShowLoader] = useState(false);
  const isFirstMount = useRef(true);

  const getNextViewMode = (): ViewMode => {
    switch (viewMode) {
      case 'card': return 'list';
      case 'list': return 'grid';
      case 'grid': return 'card';
    }
  };

  const getViewModeIcon = (): string => {
    switch (viewMode) {
      case 'card': return 'view-agenda';
      case 'list': return 'view-list';
      case 'grid': return 'view-grid';
    }
  };

  useEffect(() => {
    const loadWithMinTime = async () => {
      // Skip loader on first app launch (splash screen handles it)
      if (isFirstMount.current) {
        isFirstMount.current = false;
        if (params.lowStock === 'true') {
          setFilters({ showLowStockOnly: true });
        } else {
          setFilters({ showLowStockOnly: false });
        }
        return;
      }
      setShowLoader(true);
      const minTime = new Promise(resolve => setTimeout(resolve, 2500));
      // Check if lowStock filter from params
      if (params.lowStock === 'true') {
        await Promise.all([setFilters({ showLowStockOnly: true }), minTime]);
      } else {
        await Promise.all([setFilters({ showLowStockOnly: false }), minTime]);
      }
      setShowLoader(false);
    };
    loadWithMinTime();
  }, [params.lowStock]);

  const handleAddStock = () => {
    router.push('/stock/add');
  };

  const handleSearch = (text: string) => {
    setFilters({ search: text });
  };

  const handleCategorySelect = (categoryId: CategoryId | 'all') => {
    setFilters({ category: categoryId });
    setShowCategoryFilter(false);
  };

  const handleStockChange = useCallback(() => {
    loadItems();
  }, [loadItems]);

  const renderCardItem = useCallback(
    ({ item }: { item: StockItem }) => (
      <StockCard
        item={item}
        onStockChange={handleStockChange}
      />
    ),
    [handleStockChange]
  );

  const renderListItem = useCallback(
    ({ item }: { item: StockItem }) => (
      <StockListItem item={item} />
    ),
    []
  );

  const renderGridItem = useCallback(
    ({ item }: { item: StockItem }) => (
      <StockGridItem item={item} onStockChange={handleStockChange} />
    ),
    [handleStockChange]
  );

  const getRenderItem = () => {
    switch (viewMode) {
      case 'card': return renderCardItem;
      case 'list': return renderListItem;
      case 'grid': return renderGridItem;
    }
  };

  const selectedCategory = CATEGORIES.find((c) => c.id === filters.category);

  // Show loader when loading (minimum 2.5 seconds)
  if (showLoader) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <TeaLoader message="Brewing your inventory..." />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + SPACING.md }]}>
        <Text style={[styles.title, { color: colors.text }]}>
          {STRINGS.stock.title}
        </Text>
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: colors.primary }]}
          onPress={handleAddStock}
          activeOpacity={0.7}
        >
          <MaterialCommunityIcons name="plus" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Search and Filter */}
      <View style={styles.filterContainer}>
        <View style={styles.searchContainer}>
          <Input
            placeholder={STRINGS.stock.searchPlaceholder}
            value={filters.search}
            onChangeText={handleSearch}
            leftIcon="magnify"
            containerStyle={styles.searchInput}
          />
        </View>

        {/* View Mode Toggle */}
        <TouchableOpacity
          style={[
            styles.filterButton,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
          onPress={() => setViewMode(getNextViewMode())}
          activeOpacity={0.7}
        >
          <MaterialCommunityIcons
            name={getViewModeIcon() as any}
            size={20}
            color={colors.primary}
          />
        </TouchableOpacity>

        {/* Category Filter */}
        <TouchableOpacity
          style={[
            styles.filterButton,
            {
              backgroundColor: colors.surface,
              borderColor: filters.category !== 'all' ? colors.primary : colors.border,
            },
          ]}
          onPress={() => setShowCategoryFilter(true)}
          activeOpacity={0.7}
        >
          <MaterialCommunityIcons
            name="filter-variant"
            size={20}
            color={filters.category !== 'all' ? colors.primary : colors.icon}
          />
        </TouchableOpacity>
      </View>

      {/* Category Chips */}
      {filters.category !== 'all' && (
        <View style={styles.activeFilter}>
          <TouchableOpacity
            style={[styles.chip, { backgroundColor: colors.primaryLight }]}
            onPress={() => setFilters({ category: 'all' })}
            activeOpacity={0.7}
          >
            <Text style={[styles.chipText, { color: colors.primary }]}>
              {selectedCategory?.label}
            </Text>
            <MaterialCommunityIcons name="close" size={16} color={colors.primary} />
          </TouchableOpacity>
        </View>
      )}

      {/* Low Stock Filter Toggle */}
      {filters.showLowStockOnly && (
        <View style={styles.activeFilter}>
          <TouchableOpacity
            style={[styles.chip, { backgroundColor: colors.warningLight }]}
            onPress={() => setFilters({ showLowStockOnly: false })}
            activeOpacity={0.7}
          >
            <Text style={[styles.chipText, { color: colors.warning }]}>
              Low Stock Only
            </Text>
            <MaterialCommunityIcons name="close" size={16} color={colors.warning} />
          </TouchableOpacity>
        </View>
      )}

      {/* Stock List */}
      <FlatList
        key={viewMode} // Force re-render when view mode changes
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={getRenderItem()}
        numColumns={viewMode === 'grid' ? 2 : 1}
        columnWrapperStyle={viewMode === 'grid' ? styles.gridRow : undefined}
        contentContainerStyle={[
          styles.listContent,
          viewMode === 'grid' && styles.gridContent,
        ]}
        showsVerticalScrollIndicator={false}
        refreshing={isRefreshing}
        onRefresh={refreshItems}
        ListEmptyComponent={
          <EmptyState
            icon="package-variant"
            title={STRINGS.stock.noItems}
            description={STRINGS.stock.noItemsDescription}
            actionLabel={STRINGS.stock.addFirst}
            onAction={handleAddStock}
          />
        }
      />

      {/* Category Filter Modal */}
      <Modal
        visible={showCategoryFilter}
        onClose={() => setShowCategoryFilter(false)}
        title={STRINGS.stock.category}
      >
        <TouchableOpacity
          style={[
            styles.categoryOption,
            {
              backgroundColor: filters.category === 'all' ? colors.primaryLight : 'transparent',
            },
          ]}
          onPress={() => handleCategorySelect('all')}
        >
          <Text
            style={[
              styles.categoryOptionText,
              { color: filters.category === 'all' ? colors.primary : colors.text },
            ]}
          >
            {STRINGS.stock.allCategories}
          </Text>
          {filters.category === 'all' && (
            <MaterialCommunityIcons name="check" size={20} color={colors.primary} />
          )}
        </TouchableOpacity>

        {CATEGORIES.map((category) => (
          <TouchableOpacity
            key={category.id}
            style={[
              styles.categoryOption,
              {
                backgroundColor:
                  filters.category === category.id ? colors.primaryLight : 'transparent',
              },
            ]}
            onPress={() => handleCategorySelect(category.id)}
          >
            <View style={[styles.categoryIcon, { backgroundColor: category.color }]}>
              <MaterialCommunityIcons
                name={category.icon as any}
                size={18}
                color="#FFFFFF"
              />
            </View>
            <Text
              style={[
                styles.categoryOptionText,
                {
                  color: filters.category === category.id ? colors.primary : colors.text,
                  flex: 1,
                },
              ]}
            >
              {category.label}
            </Text>
            {filters.category === category.id && (
              <MaterialCommunityIcons name="check" size={20} color={colors.primary} />
            )}
          </TouchableOpacity>
        ))}
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.base,
    marginBottom: SPACING.md,
  },
  title: {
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
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.base,
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  searchContainer: {
    flex: 1,
  },
  searchInput: {
    marginBottom: 0,
  },
  filterButton: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeFilter: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.base,
    marginBottom: SPACING.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
    gap: SPACING.xs,
  },
  chipText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
  },
  listContent: {
    padding: SPACING.base,
    paddingTop: SPACING.sm,
    flexGrow: 1,
  },
  gridContent: {
    paddingHorizontal: SPACING.base,
  },
  gridRow: {
    justifyContent: 'space-between',
  },
  categoryOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.xs,
  },
  categoryIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  categoryOptionText: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
  },
});
