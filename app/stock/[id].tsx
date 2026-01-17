/**
 * Stock item detail/edit screen.
 */

import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Alert, TouchableOpacity, ScrollView, Image, Platform } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as ImagePicker from 'expo-image-picker';
import { useColors } from '../../src/hooks/useTheme';
import { useStockStore } from '../../src/stores/useStockStore';
import { useCategoryStore } from '../../src/stores/useCategoryStore';
import { Header, ScreenContainer } from '../../src/components/layout';
import { Input, Button, Select, SelectOption, Card, Badge, Modal } from '../../src/components/common';
import { StockHistoryItem } from '../../src/components/stock';
import { STRINGS } from '../../src/constants/strings';
import { SPACING, RADIUS, TYPOGRAPHY } from '../../src/constants/theme';
import { CategoryId, getCategoryById } from '../../src/constants/categories';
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

  const { categories } = useCategoryStore();

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<CategoryId | ''>('');
  const [unit, setUnit] = useState<UnitId | ''>('');
  const [minStock, setMinStock] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showQuantityModal, setShowQuantityModal] = useState(false);
  const [quantityAction, setQuantityAction] = useState<'in' | 'out'>('in');
  const [quantityValue, setQuantityValue] = useState('');
  const [quantityNotes, setQuantityNotes] = useState('');
  const [quantityDate, setQuantityDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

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
      setImageUri(currentItem.imageUri);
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

  const categoryData = getCategoryById(currentItem.category, categories);
  const unitLabel = getUnitShortLabel(currentItem.unit);
  const lowStock = isLowStock(currentItem);
  const outOfStock = isOutOfStock(currentItem);

  const categoryOptions: SelectOption[] = categories.map((cat) => ({
    value: cat.id,
    label: cat.label,
    icon: cat.icon as any,
    color: cat.color,
  }));

  const unitOptions: SelectOption[] = UNITS.map((u) => ({
    value: u.id,
    label: u.label,
  }));

  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert('Permission Required', 'Please allow access to photos to add an image.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert('Permission Required', 'Please allow access to camera to take a photo.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
    }
  };

  const showImageOptions = () => {
    Alert.alert(
      'Update Image',
      'Choose an option',
      [
        { text: 'Take Photo', onPress: takePhoto },
        { text: 'Choose from Gallery', onPress: pickImage },
        ...(imageUri ? [{ text: 'Remove Image', onPress: () => setImageUri(null), style: 'destructive' as const }] : []),
        { text: 'Cancel', style: 'cancel' as const },
      ]
    );
  };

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
        imageUri: imageUri,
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
    setQuantityDate(new Date());
    setShowQuantityModal(true);
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setQuantityDate(selectedDate);
    }
  };

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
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
            {/* Image Picker */}
            <View style={styles.imageSection}>
              <Text style={[styles.label, { color: colors.text }]}>Item Image</Text>
              <TouchableOpacity
                style={[styles.imageContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}
                onPress={showImageOptions}
              >
                {imageUri ? (
                  <View style={styles.imageWrapper}>
                    <Image source={{ uri: imageUri }} style={styles.image} />
                    <TouchableOpacity
                      style={[styles.removeImageBtn, { backgroundColor: colors.error }]}
                      onPress={() => setImageUri(null)}
                    >
                      <MaterialCommunityIcons name="close" size={16} color="#fff" />
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View style={styles.imagePlaceholder}>
                    <MaterialCommunityIcons name="camera-plus" size={40} color={colors.textSecondary} />
                    <Text style={[styles.imagePlaceholderText, { color: colors.textSecondary }]}>
                      Tap to add image
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>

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
                {currentItem.imageUri ? (
                  <Image
                    source={{ uri: currentItem.imageUri }}
                    style={styles.itemImage}
                  />
                ) : (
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
                )}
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
        size="lg"
        scrollable={false}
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
        {/* Date Picker */}
        <View style={styles.dateSection}>
          <Text style={[styles.dateLabel, { color: colors.text }]}>Date</Text>
          <TouchableOpacity
            style={[styles.dateButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => setShowDatePicker(true)}
          >
            <MaterialCommunityIcons name="calendar" size={24} color={colors.primary} />
            <Text style={[styles.dateText, { color: colors.text }]}>{formatDate(quantityDate)}</Text>
          </TouchableOpacity>
          {showDatePicker && (
            <DateTimePicker
              value={quantityDate}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={onDateChange}
              maximumDate={new Date()}
            />
          )}
        </View>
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
  itemImage: {
    width: 56,
    height: 56,
    borderRadius: 28,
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
  imageSection: {
    marginBottom: SPACING.lg,
  },
  label: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    marginBottom: SPACING.xs,
  },
  imageContainer: {
    width: 120,
    height: 120,
    borderRadius: RADIUS.lg,
    borderWidth: 2,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  imageWrapper: {
    width: '100%',
    height: '100%',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  removeImageBtn: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePlaceholder: {
    alignItems: 'center',
    gap: SPACING.xs,
  },
  imagePlaceholderText: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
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
  dateSection: {
    marginBottom: SPACING.md,
  },
  dateLabel: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    marginBottom: SPACING.xs,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    gap: SPACING.sm,
  },
  dateText: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
  },
});
