/**
 * Grid item component for stock items with stepper controls.
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Dimensions, TextInput, Alert, ImageBackground, Pressable, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../hooks/useTheme';
import { SPACING, RADIUS, TYPOGRAPHY, SHADOWS } from '../../constants/theme';
import { StockItem, isLowStock, isOutOfStock } from '../../types/stock';
import { getCategoryById } from '../../constants/categories';
import { getUnitShortLabel } from '../../constants/units';
import { useStockStore } from '../../stores/useStockStore';
import { Modal } from '../common/Modal';
import { Input, Button } from '../common';
import { STRINGS } from '../../constants/strings';

const SCREEN_WIDTH = Dimensions.get('window').width;
const GRID_GAP = SPACING.sm;
const GRID_PADDING = SPACING.base;
const ITEM_WIDTH = (SCREEN_WIDTH - GRID_PADDING * 2 - GRID_GAP) / 2;
const ITEM_HEIGHT = ITEM_WIDTH; // Square cards

interface StockGridItemProps {
  item: StockItem;
  onPress?: () => void;
  onStockChange?: () => void;
}

export const StockGridItem: React.FC<StockGridItemProps> = ({
  item,
  onPress,
  onStockChange,
}) => {
  const { colors } = useTheme();
  const router = useRouter();
  const { increaseStock, decreaseStock, pinItem, unpinItem, addToHome, removeFromHome } = useStockStore();
  const [editValue, setEditValue] = useState('1');
  const [showMenu, setShowMenu] = useState(false);
  const [showIncreaseModal, setShowIncreaseModal] = useState(false);
  const [increaseQty, setIncreaseQty] = useState('');
  const [increaseNotes, setIncreaseNotes] = useState('');
  const [increaseDate, setIncreaseDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  const category = getCategoryById(item.category);
  const unitLabel = getUnitShortLabel(item.unit);
  const lowStock = isLowStock(item);
  const outOfStock = isOutOfStock(item);
  const hasImage = !!item.imageUri;

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      router.push(`/stock/${item.id}`);
    }
  };

  const handleOpenIncreaseModal = () => {
    setIncreaseQty('');
    setIncreaseNotes('');
    setIncreaseDate(new Date());
    setShowIncreaseModal(true);
  };

  const handleConfirmIncrease = async () => {
    const qty = parseFloat(increaseQty);
    if (isNaN(qty) || qty <= 0) return;

    try {
      await increaseStock(item.id, qty, increaseNotes || undefined);
      setShowIncreaseModal(false);
      onStockChange?.();
    } catch (error) {
      Alert.alert('Error', 'Failed to increase stock');
    }
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setIncreaseDate(selectedDate);
    }
  };

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const handleDecrease = async () => {
    const qty = parseFloat(editValue) || 1;
    if (item.currentQuantity < qty) {
      Alert.alert('Warning', `Cannot decrease by ${qty}. Current stock is ${item.currentQuantity}`);
      return;
    }
    try {
      await decreaseStock(item.id, qty);
      onStockChange?.();
    } catch (error) {
      Alert.alert('Error', 'Failed to decrease stock');
    }
  };

  const handlePinToggle = async () => {
    setShowMenu(false);
    if (item.isPinned) {
      await unpinItem(item.id);
    } else {
      const success = await pinItem(item.id);
      if (!success) {
        Alert.alert('Pin Limit Reached', 'You can only pin up to 3 items. Unpin an item first.');
      }
    }
    onStockChange?.();
  };

  const handleHomeToggle = async () => {
    setShowMenu(false);
    if (item.isOnHome) {
      await removeFromHome(item.id);
    } else {
      const success = await addToHome(item.id);
      if (!success) {
        Alert.alert('Home Limit Reached', 'You can only add up to 4 items to home. Remove an item first.');
      }
    }
    onStockChange?.();
  };

  const borderColor = outOfStock ? colors.error : lowStock ? colors.warning : 'transparent';

  const renderIncreaseModal = () => (
    <Modal
      visible={showIncreaseModal}
      onClose={() => setShowIncreaseModal(false)}
      title={STRINGS.stock.increaseStock}
      size="lg"
      scrollable={false}
    >
      <View style={styles.modalContent}>
        <Text style={[styles.currentStockLabel, { color: colors.textSecondary }]}>
          Current Stock: {item.currentQuantity} {unitLabel}
        </Text>

        <Input
          label={STRINGS.stock.quantity}
          placeholder={STRINGS.stock.quantityPlaceholder}
          value={increaseQty}
          onChangeText={setIncreaseQty}
          keyboardType="decimal-pad"
          autoFocus
        />

        <Input
          label={STRINGS.stock.notes}
          placeholder={STRINGS.stock.notesPlaceholder}
          value={increaseNotes}
          onChangeText={setIncreaseNotes}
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
            <Text style={[styles.dateText, { color: colors.text }]}>{formatDate(increaseDate)}</Text>
          </TouchableOpacity>
          {showDatePicker && (
            <DateTimePicker
              value={increaseDate}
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
            onPress={() => setShowIncreaseModal(false)}
            variant="outline"
            style={styles.modalButton}
          />
          <Button
            title={STRINGS.stock.confirm}
            onPress={handleConfirmIncrease}
            variant="primary"
            style={styles.modalButton}
            disabled={!increaseQty || parseFloat(increaseQty) <= 0}
          />
        </View>
      </View>
    </Modal>
  );

  // Card with image background
  if (hasImage) {
    return (
      <TouchableOpacity
        style={[styles.container, styles.imageContainer, { borderColor: borderColor, borderWidth: (lowStock || outOfStock) ? 2 : 0 }]}
        onPress={handlePress}
        activeOpacity={0.9}
      >
        <ImageBackground
          source={{ uri: item.imageUri! }}
          style={styles.imageBackground}
          imageStyle={styles.backgroundImage}
        >
          <LinearGradient
            colors={['rgba(0,0,0,0.1)', 'rgba(0,0,0,0.5)', 'rgba(0,0,0,0.85)']}
            locations={[0, 0.4, 1]}
            style={styles.gradient}
          >
            {/* Top Row: Menu */}
            <View style={styles.topRow}>
              <View />
              <TouchableOpacity
                style={styles.menuButton}
                onPress={() => setShowMenu(true)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <MaterialCommunityIcons name="dots-horizontal" size={20} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            {/* Spacer to push content down */}
            <View style={styles.spacer} />

            {/* Content at bottom */}
            <View style={styles.imageContent}>
              {/* Item Name */}
              <Text style={styles.imageName} numberOfLines={1}>
                {item.name}
              </Text>

              {/* Quantity Display */}
              <View style={styles.quantityDisplay}>
                <Text style={styles.imageQuantity}>
                  {item.currentQuantity}
                </Text>
                <Text style={styles.imageUnit}>{unitLabel}</Text>
              </View>

              {/* Stepper Controls */}
              <View style={styles.stepperContainer}>
                <TouchableOpacity
                  style={[styles.stepperButton, styles.stepperButtonImage, { backgroundColor: 'rgba(239,68,68,0.9)' }]}
                  onPress={handleDecrease}
                  activeOpacity={0.7}
                >
                  <MaterialCommunityIcons name="minus" size={16} color="#FFFFFF" />
                </TouchableOpacity>

                <View style={[styles.stepperValue, styles.stepperValueImage]}>
                  <TextInput
                    style={[styles.stepperInput, { color: '#FFFFFF' }]}
                    value={editValue}
                    onChangeText={setEditValue}
                    keyboardType="decimal-pad"
                    selectTextOnFocus
                  />
                </View>

                <TouchableOpacity
                  style={[styles.stepperButton, styles.stepperButtonImage, { backgroundColor: 'rgba(34,197,94,0.9)' }]}
                  onPress={handleOpenIncreaseModal}
                  activeOpacity={0.7}
                >
                  <MaterialCommunityIcons name="plus" size={16} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            </View>
          </LinearGradient>
        </ImageBackground>

        {/* Dropdown Menu with Backdrop */}
        {showMenu && (
          <>
            <Pressable style={styles.backdrop} onPress={() => setShowMenu(false)} />
            <View style={[styles.dropdown, { backgroundColor: colors.surface }]}>
              <TouchableOpacity style={styles.dropdownOption} onPress={handleHomeToggle}>
                <MaterialCommunityIcons
                  name={item.isOnHome ? 'star' : 'star-outline'}
                  size={18}
                  color={item.isOnHome ? colors.warning : colors.text}
                />
                <Text style={[styles.dropdownText, { color: colors.text }]}>
                  {item.isOnHome ? 'Remove' : 'Add Home'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.dropdownOption} onPress={handlePinToggle}>
                <MaterialCommunityIcons
                  name={item.isPinned ? 'pin-off' : 'pin'}
                  size={18}
                  color={item.isPinned ? colors.primary : colors.text}
                />
                <Text style={[styles.dropdownText, { color: colors.text }]}>
                  {item.isPinned ? 'Unpin' : 'Pin'}
                </Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        {/* Increase Stock Modal */}
        {renderIncreaseModal()}
      </TouchableOpacity>
    );
  }

  // Card without image
  return (
    <TouchableOpacity
      style={[
        styles.container,
        styles.noImageContainer,
        {
          backgroundColor: colors.surface,
          borderColor: (lowStock || outOfStock) ? borderColor : colors.border,
          borderWidth: (lowStock || outOfStock) ? 2 : 1,
        },
      ]}
      onPress={handlePress}
      activeOpacity={0.9}
    >
      {/* Menu Button - Top Right */}
      <TouchableOpacity
        style={styles.menuButtonAbsolute}
        onPress={() => setShowMenu(true)}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <MaterialCommunityIcons name="dots-horizontal" size={20} color={colors.textSecondary} />
      </TouchableOpacity>

      {/* Category Icon at top */}
      <View style={[styles.iconContainer, { backgroundColor: category?.color ?? colors.primary }]}>
        <MaterialCommunityIcons
          name={category?.icon as any ?? 'package-variant'}
          size={24}
          color="#FFFFFF"
        />
      </View>

      {/* Spacer to push content down */}
      <View style={styles.spacer} />

      {/* Content at bottom - same structure as image card */}
      <View style={styles.noImageContent}>
        {/* Item Name */}
        <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
          {item.name}
        </Text>

        {/* Quantity Display */}
        <View style={styles.quantityDisplay}>
          <Text
            style={[
              styles.quantity,
              {
                color: outOfStock
                  ? colors.error
                  : lowStock
                    ? colors.warning
                    : colors.text,
              },
            ]}
          >
            {item.currentQuantity}
          </Text>
          <Text style={[styles.unit, { color: colors.textSecondary }]}>{unitLabel}</Text>
        </View>

        {/* Stepper Controls */}
        <View style={styles.stepperContainer}>
          <TouchableOpacity
            style={[styles.stepperButton, { backgroundColor: colors.errorLight }]}
            onPress={handleDecrease}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons name="minus" size={16} color={colors.error} />
          </TouchableOpacity>

          <View style={[styles.stepperValue, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
            <TextInput
              style={[styles.stepperInput, { color: colors.text }]}
              value={editValue}
              onChangeText={setEditValue}
              keyboardType="decimal-pad"
              selectTextOnFocus
            />
          </View>

          <TouchableOpacity
            style={[styles.stepperButton, { backgroundColor: colors.successLight }]}
            onPress={handleOpenIncreaseModal}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons name="plus" size={16} color={colors.success} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Dropdown Menu with Backdrop */}
      {showMenu && (
        <>
          <Pressable style={styles.backdrop} onPress={() => setShowMenu(false)} />
          <View style={[styles.dropdown, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <TouchableOpacity style={styles.dropdownOption} onPress={handleHomeToggle}>
              <MaterialCommunityIcons
                name={item.isOnHome ? 'star' : 'star-outline'}
                size={18}
                color={item.isOnHome ? colors.warning : colors.text}
              />
              <Text style={[styles.dropdownText, { color: colors.text }]}>
                {item.isOnHome ? 'Remove' : 'Add Home'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.dropdownOption} onPress={handlePinToggle}>
              <MaterialCommunityIcons
                name={item.isPinned ? 'pin-off' : 'pin'}
                size={18}
                color={item.isPinned ? colors.primary : colors.text}
              />
              <Text style={[styles.dropdownText, { color: colors.text }]}>
                {item.isPinned ? 'Unpin' : 'Pin'}
              </Text>
            </TouchableOpacity>
          </View>
        </>
      )}

      {/* Increase Stock Modal */}
      {renderIncreaseModal()}
    </TouchableOpacity>
  );
};

export const GRID_ITEM_WIDTH = ITEM_WIDTH;

const styles = StyleSheet.create({
  container: {
    width: ITEM_WIDTH,
    height: ITEM_HEIGHT,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    marginBottom: GRID_GAP,
    position: 'relative',
    ...SHADOWS.sm,
  },
  imageContainer: {
    padding: 0,
    borderWidth: 0,
    overflow: 'hidden',
  },
  noImageContainer: {
    padding: SPACING.sm,
    alignItems: 'center',
  },
  imageBackground: {
    width: '100%',
    height: '100%',
  },
  backgroundImage: {
    borderRadius: RADIUS.lg,
  },
  gradient: {
    flex: 1,
    width: '100%',
    height: '100%',
    borderRadius: RADIUS.lg,
    padding: SPACING.sm,
  },
  spacer: {
    flex: 1,
  },
  imageContent: {
    width: '100%',
    alignItems: 'center',
  },
  noImageContent: {
    width: '100%',
    alignItems: 'center',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  menuButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuButtonAbsolute: {
    position: 'absolute',
    top: SPACING.xs,
    right: SPACING.xs,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 99,
  },
  dropdown: {
    position: 'absolute',
    top: 36,
    right: SPACING.sm,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    zIndex: 100,
    ...SHADOWS.md,
  },
  dropdownOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    gap: SPACING.sm,
  },
  dropdownText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  name: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
    textAlign: 'center',
    marginBottom: 2,
  },
  imageName: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    textAlign: 'center',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  quantityDisplay: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    gap: 4,
    marginBottom: SPACING.xs,
  },
  quantity: {
    fontSize: TYPOGRAPHY.fontSize.xl,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
  },
  imageQuantity: {
    fontSize: TYPOGRAPHY.fontSize.xl,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    color: '#FFFFFF',
  },
  unit: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
  },
  imageUnit: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    color: 'rgba(255,255,255,0.8)',
  },
  stepperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  stepperButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperButtonImage: {
    ...SHADOWS.sm,
  },
  stepperValue: {
    minWidth: 38,
    height: 30,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.xs,
  },
  stepperValueImage: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderColor: 'rgba(255,255,255,0.3)',
  },
  stepperInput: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
    textAlign: 'center',
    minWidth: 26,
    padding: 0,
  },
  modalContent: {
    paddingTop: SPACING.sm,
  },
  currentStockLabel: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    marginBottom: SPACING.md,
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
  modalActions: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.md,
  },
  modalButton: {
    flex: 1,
  },
});
