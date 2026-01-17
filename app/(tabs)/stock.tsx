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
  const [showSortOptions, setShowSortOptions] = useState(false);
  const [showFilterOptions, setShowFilterOptions] = useState(false);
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

  const sortOptions = [
    { value: 'updatedAt', label: 'Recently Updated', icon: 'clock' },
    { value: 'createdAt', label: 'Recently Added', icon: 'plus-circle' },
    { value: 'name', label: 'Name (A-Z)', icon: 'sort-alphabetical-ascending' },
    { value: 'name-desc', label: 'Name (Z-A)', icon: 'sort-alphabetical-descending' },
    { value: 'quantity', label: 'Stock (Low to High)', icon: 'sort-numeric-ascending' },
    { value: 'quantity-desc', label: 'Stock (High to Low)', icon: 'sort-numeric-descending' },
    { value: 'category', label: 'Category', icon: 'shape' },
  ];

  const filterOptions = [
    { value: 'all', label: 'All Items', icon: 'view-grid' },
    { value: 'lowStock', label: 'Low Stock', icon: 'alert' },
    { value: 'outOfStock', label: 'Out of Stock', icon: 'alert-circle' },
    { value: 'inStock', label: 'In Stock', icon: 'check-circle' },
    { value: 'pinned', label: 'Pinned Items', icon: 'pin' },
    { value: 'onHome', label: 'Home Items', icon: 'home' },
  ];

  const handleSortSelect = (value: string) => {
    let sortBy: any = value;
    let sortDirection: any = 'asc';
    
    // Handle descending cases
    if (value.includes('-desc')) {
      sortBy = value.replace('-desc', '');
      sortDirection = 'desc';
    }
    
    setFilters({ sortBy, sortDirection });
    setShowSortOptions(false);
  };

  const handleFilterSelect = (value: string) => {
    switch (value) {
      case 'all':
        setFilters({ 
          search: '', 
          showLowStockOnly: false,
          category: 'all',
          sortBy: 'updatedAt',
          sortDirection: 'desc'
        });
        break;
      case 'lowStock':
        setFilters({ 
          search: '', 
          showLowStockOnly: true,
          category: 'all',
          sortBy: 'updatedAt',
          sortDirection: 'desc'
        });
        break;
      case 'outOfStock':
        setFilters({ 
          search: 'outOfStock', 
          showLowStockOnly: false,
          category: 'all',
          sortBy: 'updatedAt',
          sortDirection: 'desc'
        });
        break;
      case 'inStock':
        setFilters({ 
          search: 'inStock', 
          showLowStockOnly: false,
          category: 'all',
          sortBy: 'updatedAt',
          sortDirection: 'desc'
        });
        break;
      case 'pinned':
        setFilters({ 
          search: 'pinned', 
          showLowStockOnly: false,
          category: 'all',
          sortBy: 'updatedAt',
          sortDirection: 'desc'
        });
        break;
      case 'onHome':
        setFilters({ 
          search: 'home', 
          showLowStockOnly: false,
          category: 'all',
          sortBy: 'updatedAt',
          sortDirection: 'desc'
        });
        break;
    }
    setShowFilterOptions(false);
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

        {/* Sort Button */}
        <TouchableOpacity
          style={[
            styles.filterButton,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
          onPress={() => setShowSortOptions(true)}
          activeOpacity={0.7}
        >
          <MaterialCommunityIcons
            name="sort"
            size={20}
            color={colors.icon}
          />
        </TouchableOpacity>

        {/* Filter Button */}
        <TouchableOpacity
          style={[
            styles.filterButton,
            {
              backgroundColor: colors.surface,
              borderColor: (filters.showLowStockOnly || filters.category !== 'all' || 
                filters.search === 'pinned' || filters.search === 'home' || 
                filters.search === 'outOfStock' || filters.search === 'inStock') ? colors.primary : colors.border,
            },
          ]}
          onPress={() => setShowFilterOptions(true)}
          activeOpacity={0.7}
        >
          <MaterialCommunityIcons
            name="filter-variant"
            size={20}
            color={(filters.showLowStockOnly || filters.category !== 'all' || 
              filters.search === 'pinned' || filters.search === 'home' || 
              filters.search === 'outOfStock' || filters.search === 'inStock') ? colors.primary : colors.icon}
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
            name="shape"
            size={20}
            color={filters.category !== 'all' ? colors.primary : colors.icon}
          />
        </TouchableOpacity>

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

      {/* Sort Indicator */}
      {filters.sortBy !== 'updatedAt' && (
        <View style={styles.activeFilter}>
          <TouchableOpacity
            style={[styles.chip, { backgroundColor: colors.primaryLight }]}
            onPress={() => setFilters({ sortBy: 'updatedAt', sortDirection: 'desc' })}
            activeOpacity={0.7}
          >
            <Text style={[styles.chipText, { color: colors.primary }]}>
              Sorted: {sortOptions.find(opt => opt.value === filters.sortBy || 
                (filters.sortBy === opt.value.replace('-desc', '') && filters.sortDirection === 'desc' && opt.value.includes('-desc')))?.label}
            </Text>
            <MaterialCommunityIcons name="close" size={16} color={colors.primary} />
          </TouchableOpacity>
        </View>
      )}

      {/* Filter Indicator */}
      {(filters.showLowStockOnly || filters.search === 'pinned' || filters.search === 'home' || 
        filters.search === 'outOfStock' || filters.search === 'inStock') && (
        <View style={styles.activeFilter}>
          <TouchableOpacity
            style={[styles.chip, { backgroundColor: colors.warningLight }]}
            onPress={() => setFilters({ search: '', showLowStockOnly: false, category: 'all' })}
            activeOpacity={0.7}
          >
            <Text style={[styles.chipText, { color: colors.warning }]}>
              {filters.showLowStockOnly ? 'Low Stock' : 
               filters.search === 'pinned' ? 'Pinned' :
               filters.search === 'home' ? 'Home Items' :
               filters.search === 'outOfStock' ? 'Out of Stock' :
               filters.search === 'inStock' ? 'In Stock' : 'Filtered'}
            </Text>
            <MaterialCommunityIcons name="close" size={16} color={colors.warning} />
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

      {/* Sort Options Modal */}
      <Modal
        visible={showSortOptions}
        onClose={() => setShowSortOptions(false)}
        title="Sort By"
      >
        {sortOptions.map((option) => (
          <TouchableOpacity
            key={option.value}
            style={[
              styles.categoryOption,
              {
                backgroundColor: 
                  (filters.sortBy === option.value || 
                   (filters.sortBy === option.value.replace('-desc', '') && filters.sortDirection === 'desc' && option.value.includes('-desc'))) 
                  ? colors.primaryLight : 'transparent',
              },
            ]}
            onPress={() => handleSortSelect(option.value)}
          >
            <View style={[styles.categoryIcon, { backgroundColor: colors.primary }]}>
              <MaterialCommunityIcons
                name={option.icon as any}
                size={18}
                color="#FFFFFF"
              />
            </View>
            <Text
              style={[
                styles.categoryOptionText,
                {
                  color: 
                    (filters.sortBy === option.value || 
                     (filters.sortBy === option.value.replace('-desc', '') && filters.sortDirection === 'desc' && option.value.includes('-desc'))) 
                    ? colors.primary : colors.text,
                  flex: 1,
                },
              ]}
            >
              {option.label}
            </Text>
            {((filters.sortBy === option.value) || 
              (filters.sortBy === option.value.replace('-desc', '') && filters.sortDirection === 'desc' && option.value.includes('-desc'))) && (
              <MaterialCommunityIcons name="check" size={20} color={colors.primary} />
            )}
          </TouchableOpacity>
        ))}
      </Modal>

      {/* Filter Options Modal */}
      <Modal
        visible={showFilterOptions}
        onClose={() => setShowFilterOptions(false)}
        title="Filter By"
      >
        {filterOptions.map((option) => (
          <TouchableOpacity
            key={option.value}
            style={[
              styles.categoryOption,
              {
                backgroundColor: 
                  (option.value === 'all' && !filters.showLowStockOnly && filters.category === 'all' && !filters.search) ||
                  (option.value === 'lowStock' && filters.showLowStockOnly) ||
                  (option.value === 'outOfStock' && filters.search === 'outOfStock') ||
                  (option.value === 'inStock' && filters.search === 'inStock') ||
                  (option.value === 'pinned' && filters.search === 'pinned') ||
                  (option.value === 'onHome' && filters.search === 'home')
                  ? colors.primaryLight : 'transparent',
              },
            ]}
            onPress={() => handleFilterSelect(option.value)}
          >
            <View style={[styles.categoryIcon, { backgroundColor: colors.primary }]}>
              <MaterialCommunityIcons
                name={option.icon as any}
                size={18}
                color="#FFFFFF"
              />
            </View>
            <Text
              style={[
                styles.categoryOptionText,
                {
                  color: 
                    (option.value === 'all' && !filters.showLowStockOnly && filters.category === 'all' && !filters.search) ||
                    (option.value === 'lowStock' && filters.showLowStockOnly) ||
                    (option.value === 'outOfStock' && filters.search === 'outOfStock') ||
                    (option.value === 'inStock' && filters.search === 'inStock') ||
                    (option.value === 'pinned' && filters.search === 'pinned') ||
                    (option.value === 'onHome' && filters.search === 'home')
                    ? colors.primary : colors.text,
                  flex: 1,
                },
              ]}
            >
              {option.label}
            </Text>
            {((option.value === 'all' && !filters.showLowStockOnly && filters.category === 'all' && !filters.search) ||
              (option.value === 'lowStock' && filters.showLowStockOnly) ||
              (option.value === 'outOfStock' && filters.search === 'outOfStock') ||
              (option.value === 'inStock' && filters.search === 'inStock') ||
              (option.value === 'pinned' && filters.search === 'pinned') ||
              (option.value === 'onHome' && filters.search === 'home')) && (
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
    width: 44,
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
