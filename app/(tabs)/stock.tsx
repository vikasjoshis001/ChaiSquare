/**
 * Stock list screen.
 */

import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '../../src/hooks/useTheme';
import { useStockStore } from '../../src/stores/useStockStore';
import { ScreenContainer, Input, EmptyState, Modal, Button } from '../../src/components';
import { StockCard } from '../../src/components/stock';
import { STRINGS } from '../../src/constants/strings';
import { SPACING, RADIUS, TYPOGRAPHY } from '../../src/constants/theme';
import { CATEGORIES, CategoryId } from '../../src/constants/categories';
import { StockItem } from '../../src/types/stock';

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
    increaseStock,
    decreaseStock,
  } = useStockStore();

  const [showCategoryFilter, setShowCategoryFilter] = useState(false);
  const [quantityModalVisible, setQuantityModalVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState<StockItem | null>(null);
  const [quantityAction, setQuantityAction] = useState<'in' | 'out'>('in');
  const [quantity, setQuantity] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    // Check if lowStock filter from params
    if (params.lowStock === 'true') {
      setFilters({ showLowStockOnly: true });
    } else {
      loadItems();
    }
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

  const handleIncrease = (item: StockItem) => {
    setSelectedItem(item);
    setQuantityAction('in');
    setQuantity('');
    setNotes('');
    setQuantityModalVisible(true);
  };

  const handleDecrease = (item: StockItem) => {
    setSelectedItem(item);
    setQuantityAction('out');
    setQuantity('');
    setNotes('');
    setQuantityModalVisible(true);
  };

  const handleQuantityConfirm = async () => {
    if (!selectedItem || !quantity) return;

    const qty = parseFloat(quantity);
    if (isNaN(qty) || qty <= 0) return;

    try {
      if (quantityAction === 'in') {
        await increaseStock(selectedItem.id, qty, notes || undefined);
      } else {
        await decreaseStock(selectedItem.id, qty, notes || undefined);
      }
      setQuantityModalVisible(false);
      loadItems();
    } catch (error) {
      console.error('Failed to update stock:', error);
    }
  };

  const renderItem = useCallback(
    ({ item }: { item: StockItem }) => (
      <StockCard
        item={item}
        onIncrease={() => handleIncrease(item)}
        onDecrease={() => handleDecrease(item)}
      />
    ),
    []
  );

  const selectedCategory = CATEGORIES.find((c) => c.id === filters.category);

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
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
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

      {/* Quantity Modal */}
      <Modal
        visible={quantityModalVisible}
        onClose={() => setQuantityModalVisible(false)}
        title={quantityAction === 'in' ? STRINGS.stock.increaseStock : STRINGS.stock.decreaseStock}
      >
        {selectedItem && (
          <View>
            <Text style={[styles.modalItemName, { color: colors.text }]}>
              {selectedItem.name}
            </Text>
            <Text style={[styles.modalCurrentStock, { color: colors.textSecondary }]}>
              Current: {selectedItem.currentQuantity} {selectedItem.unit}
            </Text>

            <Input
              label={STRINGS.stock.quantity}
              placeholder={STRINGS.stock.quantityPlaceholder}
              value={quantity}
              onChangeText={setQuantity}
              keyboardType="decimal-pad"
            />

            <Input
              label={STRINGS.stock.notes}
              placeholder={STRINGS.stock.notesPlaceholder}
              value={notes}
              onChangeText={setNotes}
              multiline
            />

            <View style={styles.modalActions}>
              <Button
                title={STRINGS.common.cancel}
                onPress={() => setQuantityModalVisible(false)}
                variant="outline"
                style={styles.modalButton}
              />
              <Button
                title={STRINGS.stock.confirm}
                onPress={handleQuantityConfirm}
                variant={quantityAction === 'in' ? 'primary' : 'danger'}
                style={styles.modalButton}
                disabled={!quantity || parseFloat(quantity) <= 0}
              />
            </View>
          </View>
        )}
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
  modalItemName: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
    marginBottom: SPACING.xs,
  },
  modalCurrentStock: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    marginBottom: SPACING.lg,
  },
  modalActions: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.md,
  },
  modalButton: {
    flex: 1,
  },
});
