/**
 * Stock item detail/edit screen.
 */

import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Alert, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useColors } from '../../src/hooks/useTheme';
import { useStockStore } from '../../src/stores/useStockStore';
import { Header, ScreenContainer } from '../../src/components/layout';
import { Input, Button, Select, SelectOption, Card, Badge, Modal } from '../../src/components/common';
import { StockHistoryItem } from '../../src/components/stock';
import { STRINGS } from '../../src/constants/strings';
import { SPACING, RADIUS, TYPOGRAPHY } from '../../src/constants/theme';
import { CATEGORIES, CategoryId, getCategoryById } from '../../src/constants/categories';
import { UNITS, UnitId, getUnitShortLabel } from '../../src/constants/units';
import { validateStockItem, hasErrors } from '../../src/utils/validators';
import { isLowStock, isOutOfStock } from '../../src/types/stock';

export default function StockDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();

  const {
    currentItem,
    currentItemHistory,
    isLoading,
    loadItemById,
    loadItemHistory,
    updateItem,
    deleteItem,
    increaseStock,
    decreaseStock,
  } = useStockStore();

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<CategoryId | ''>('');
  const [unit, setUnit] = useState<UnitId | ''>('');
  const [minStock, setMinStock] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showQuantityModal, setShowQuantityModal] = useState(false);
  const [quantityAction, setQuantityAction] = useState<'in' | 'out'>('in');
  const [quantityValue, setQuantityValue] = useState('');
  const [quantityNotes, setQuantityNotes] = useState('');

  useEffect(() => {
    if (id) {
      loadItemById(id);
      loadItemHistory(id);
    }
  }, [id]);

  useEffect(() => {
    if (currentItem) {
      setName(currentItem.name);
      setCategory(currentItem.category);
      setUnit(currentItem.unit);
      setMinStock(currentItem.minStockLevel.toString());
    }
  }, [currentItem]);

  if (!currentItem) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Header title={STRINGS.stock.editItem} showBack />
        <View style={styles.loadingContainer}>
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            {STRINGS.common.loading}
          </Text>
        </View>
      </View>
    );
  }

  const categoryData = getCategoryById(currentItem.category);
  const unitLabel = getUnitShortLabel(currentItem.unit);
  const lowStock = isLowStock(currentItem);
  const outOfStock = isOutOfStock(currentItem);

  const categoryOptions: SelectOption[] = CATEGORIES.map((cat) => ({
    value: cat.id,
    label: cat.label,
    icon: cat.icon as any,
    color: cat.color,
  }));

  const unitOptions: SelectOption[] = UNITS.map((u) => ({
    value: u.id,
    label: u.label,
  }));

  const handleSave = async () => {
    const validationErrors = validateStockItem({
      name,
      category,
      unit,
      currentQuantity: currentItem.currentQuantity.toString(),
      minStockLevel: minStock,
    });

    if (hasErrors(validationErrors)) {
      setErrors(validationErrors);
      return;
    }

    try {
      await updateItem(id!, {
        name: name.trim(),
        category: category as CategoryId,
        unit: unit as UnitId,
        minStockLevel: parseFloat(minStock) || 0,
      });
      setIsEditing(false);
    } catch (error) {
      Alert.alert(STRINGS.common.error, STRINGS.errors.databaseError);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteItem(id!);
      router.back();
    } catch (error) {
      Alert.alert(STRINGS.common.error, STRINGS.errors.databaseError);
    }
  };

  const handleQuantityAction = (action: 'in' | 'out') => {
    setQuantityAction(action);
    setQuantityValue('');
    setQuantityNotes('');
    setShowQuantityModal(true);
  };

  const handleQuantityConfirm = async () => {
    const qty = parseFloat(quantityValue);
    if (isNaN(qty) || qty <= 0) return;

    try {
      if (quantityAction === 'in') {
        await increaseStock(id!, qty, quantityNotes || undefined);
      } else {
        await decreaseStock(id!, qty, quantityNotes || undefined);
      }
      setShowQuantityModal(false);
    } catch (error) {
      Alert.alert(STRINGS.common.error, STRINGS.errors.databaseError);
    }
  };

  const handleViewHistory = () => {
    router.push(`/stock/history/${id}`);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header
        title={isEditing ? STRINGS.stock.editItem : currentItem.name}
        showBack
        rightIcon={isEditing ? undefined : 'pencil'}
        onRightPress={() => setIsEditing(true)}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {isEditing ? (
          // Edit Mode
          <View style={styles.editForm}>
            <Input
              label={STRINGS.stock.itemName}
              placeholder={STRINGS.stock.itemNamePlaceholder}
              value={name}
              onChangeText={setName}
              error={errors.name}
            />

            <Select
              label={STRINGS.stock.category}
              value={category}
              options={categoryOptions}
              onChange={(value) => setCategory(value as CategoryId)}
              error={errors.category}
            />

            <Select
              label={STRINGS.stock.unit}
              value={unit}
              options={unitOptions}
              onChange={(value) => setUnit(value as UnitId)}
              error={errors.unit}
            />

            <Input
              label={STRINGS.stock.minStockLevel}
              placeholder={STRINGS.stock.minStockPlaceholder}
              value={minStock}
              onChangeText={setMinStock}
              keyboardType="decimal-pad"
              error={errors.minStockLevel}
            />

            <View style={styles.editActions}>
              <Button
                title={STRINGS.common.cancel}
                onPress={() => setIsEditing(false)}
                variant="outline"
                style={styles.editButton}
              />
              <Button
                title={STRINGS.stock.update}
                onPress={handleSave}
                loading={isLoading}
                style={styles.editButton}
              />
            </View>

            <Button
              title={STRINGS.stock.delete}
              onPress={() => setShowDeleteModal(true)}
              variant="danger"
              icon="trash-can-outline"
              style={styles.deleteButton}
            />
          </View>
        ) : (
          // View Mode
          <>
            {/* Status Banner */}
            {(lowStock || outOfStock) && (
              <View
                style={[
                  styles.statusBanner,
                  { backgroundColor: outOfStock ? colors.errorLight : colors.warningLight },
                ]}
              >
                <MaterialCommunityIcons
                  name="alert"
                  size={20}
                  color={outOfStock ? colors.error : colors.warning}
                />
                <Text
                  style={[
                    styles.statusText,
                    { color: outOfStock ? colors.error : colors.warning },
                  ]}
                >
                  {outOfStock ? STRINGS.stock.outOfStock : STRINGS.stock.lowStockMessage}
                </Text>
              </View>
            )}

            {/* Main Info Card */}
            <Card style={styles.mainCard}>
              <View style={styles.itemHeader}>
                <View
                  style={[
                    styles.categoryBadge,
                    { backgroundColor: categoryData?.color ?? colors.primary },
                  ]}
                >
                  <MaterialCommunityIcons
                    name={categoryData?.icon as any ?? 'package-variant'}
                    size={28}
                    color="#FFFFFF"
                  />
                </View>
                <View style={styles.itemInfo}>
                  <Text style={[styles.itemName, { color: colors.text }]}>
                    {currentItem.name}
                  </Text>
                  <Text style={[styles.itemCategory, { color: colors.textSecondary }]}>
                    {categoryData?.label}
                  </Text>
                </View>
              </View>

              <View style={styles.quantitySection}>
                <Text style={[styles.quantityLabel, { color: colors.textSecondary }]}>
                  {STRINGS.stock.currentQuantity}
                </Text>
                <View style={styles.quantityRow}>
                  <Text
                    style={[
                      styles.quantityValue,
                      {
                        color: outOfStock
                          ? colors.error
                          : lowStock
                          ? colors.warning
                          : colors.text,
                      },
                    ]}
                  >
                    {currentItem.currentQuantity}
                  </Text>
                  <Text style={[styles.unitText, { color: colors.textSecondary }]}>
                    {unitLabel}
                  </Text>
                </View>
                <Text style={[styles.minStockText, { color: colors.textTertiary }]}>
                  Min stock level: {currentItem.minStockLevel} {unitLabel}
                </Text>
              </View>

              {/* Quick Actions */}
              <View style={styles.quickActions}>
                <TouchableOpacity
                  style={[styles.quickAction, { backgroundColor: colors.successLight }]}
                  onPress={() => handleQuantityAction('in')}
                  activeOpacity={0.7}
                >
                  <MaterialCommunityIcons name="plus" size={24} color={colors.success} />
                  <Text style={[styles.quickActionText, { color: colors.success }]}>
                    {STRINGS.stock.increaseStock}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.quickAction, { backgroundColor: colors.errorLight }]}
                  onPress={() => handleQuantityAction('out')}
                  activeOpacity={0.7}
                >
                  <MaterialCommunityIcons name="minus" size={24} color={colors.error} />
                  <Text style={[styles.quickActionText, { color: colors.error }]}>
                    {STRINGS.stock.decreaseStock}
                  </Text>
                </TouchableOpacity>
              </View>
            </Card>

            {/* Recent History */}
            <View style={styles.historySection}>
              <View style={styles.historyHeader}>
                <Text style={[styles.historyTitle, { color: colors.text }]}>
                  {STRINGS.stock.historyTitle}
                </Text>
                {currentItemHistory.length > 3 && (
                  <TouchableOpacity onPress={handleViewHistory}>
                    <Text style={[styles.viewAllText, { color: colors.primary }]}>
                      {STRINGS.home.viewAll}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>

              {currentItemHistory.length === 0 ? (
                <Card style={styles.emptyHistory}>
                  <MaterialCommunityIcons
                    name="history"
                    size={32}
                    color={colors.iconSecondary}
                  />
                  <Text style={[styles.emptyHistoryText, { color: colors.textSecondary }]}>
                    {STRINGS.stock.noHistory}
                  </Text>
                </Card>
              ) : (
                currentItemHistory.slice(0, 3).map((history) => (
                  <StockHistoryItem
                    key={history.id}
                    history={history}
                    unitLabel={unitLabel}
                  />
                ))
              )}
            </View>
          </>
        )}
      </ScrollView>

      {/* Delete Confirmation Modal */}
      <Modal
        visible={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title={STRINGS.stock.deleteTitle}
      >
        <Text style={[styles.deleteMessage, { color: colors.textSecondary }]}>
          {STRINGS.stock.deleteMessage}
        </Text>
        <View style={styles.modalActions}>
          <Button
            title={STRINGS.common.cancel}
            onPress={() => setShowDeleteModal(false)}
            variant="outline"
            style={styles.modalButton}
          />
          <Button
            title={STRINGS.stock.deleteConfirm}
            onPress={handleDelete}
            variant="danger"
            style={styles.modalButton}
            loading={isLoading}
          />
        </View>
      </Modal>

      {/* Quantity Modal */}
      <Modal
        visible={showQuantityModal}
        onClose={() => setShowQuantityModal(false)}
        title={
          quantityAction === 'in' ? STRINGS.stock.increaseStock : STRINGS.stock.decreaseStock
        }
      >
        <Input
          label={STRINGS.stock.quantity}
          placeholder={STRINGS.stock.quantityPlaceholder}
          value={quantityValue}
          onChangeText={setQuantityValue}
          keyboardType="decimal-pad"
          autoFocus
        />
        <Input
          label={STRINGS.stock.notes}
          placeholder={STRINGS.stock.notesPlaceholder}
          value={quantityNotes}
          onChangeText={setQuantityNotes}
          multiline
        />
        <View style={styles.modalActions}>
          <Button
            title={STRINGS.common.cancel}
            onPress={() => setShowQuantityModal(false)}
            variant="outline"
            style={styles.modalButton}
          />
          <Button
            title={STRINGS.stock.confirm}
            onPress={handleQuantityConfirm}
            variant={quantityAction === 'in' ? 'primary' : 'danger'}
            style={styles.modalButton}
            disabled={!quantityValue || parseFloat(quantityValue) <= 0}
            loading={isLoading}
          />
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.base,
    paddingBottom: SPACING['2xl'],
  },
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.base,
    gap: SPACING.sm,
  },
  statusText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
  },
  mainCard: {
    marginBottom: SPACING.lg,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  categoryBadge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemInfo: {
    flex: 1,
    marginLeft: SPACING.base,
  },
  itemName: {
    fontSize: TYPOGRAPHY.fontSize.xl,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
  },
  itemCategory: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    marginTop: 4,
  },
  quantitySection: {
    marginBottom: SPACING.lg,
  },
  quantityLabel: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    marginBottom: SPACING.xs,
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  quantityValue: {
    fontSize: TYPOGRAPHY.fontSize['4xl'],
    fontFamily: TYPOGRAPHY.fontFamily.bold,
  },
  unitText: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    marginLeft: SPACING.sm,
  },
  minStockText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    marginTop: SPACING.sm,
  },
  quickActions: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  quickAction: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    gap: SPACING.sm,
  },
  quickActionText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
  },
  historySection: {
    marginTop: SPACING.md,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  historyTitle: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
  },
  viewAllText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
  },
  emptyHistory: {
    alignItems: 'center',
    padding: SPACING.xl,
  },
  emptyHistoryText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    marginTop: SPACING.sm,
  },
  editForm: {
    paddingTop: SPACING.md,
  },
  editActions: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.lg,
  },
  editButton: {
    flex: 1,
  },
  deleteButton: {
    marginTop: SPACING.xl,
  },
  deleteMessage: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    marginBottom: SPACING.lg,
    lineHeight: 24,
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
