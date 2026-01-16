/**
 * Stock item card component with premium image background design.
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Alert, TextInput, ImageBackground, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Modal } from '../common/Modal';
import { Input, Button } from '../common';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../hooks/useTheme';
import { SPACING, RADIUS, TYPOGRAPHY, SHADOWS } from '../../constants/theme';
import { StockItem, isLowStock, isOutOfStock } from '../../types/stock';
import { getCategoryById } from '../../constants/categories';
import { getUnitShortLabel } from '../../constants/units';
import { Badge } from '../common/Badge';
import { STRINGS } from '../../constants/strings';
import { useStockStore } from '../../stores/useStockStore';

interface StockCardProps {
  item: StockItem;
  onPress?: () => void;
  onPinToggle?: () => void;
  onHomeToggle?: () => void;
  onStockChange?: () => void;
  showHomeButton?: boolean;
}

export const StockCard: React.FC<StockCardProps> = ({
  item,
  onPress,
  onPinToggle,
  onHomeToggle,
  onStockChange,
  showHomeButton = true,
}) => {
  const theme = useTheme();
  const { colors } = theme;
  const router = useRouter();
  const { pinItem, unpinItem, addToHome, removeFromHome, increaseStock, decreaseStock } = useStockStore();

  const [editValue, setEditValue] = useState('1');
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

  // Colors for image background mode (light text on dark overlay)
  const textColor = hasImage ? '#FFFFFF' : colors.text;
  const secondaryTextColor = hasImage ? 'rgba(255,255,255,0.8)' : colors.textSecondary;
  const tertiaryTextColor = hasImage ? 'rgba(255,255,255,0.6)' : colors.textTertiary;

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      router.push(`/stock/${item.id}`);
    }
  };

  const handlePinToggle = async () => {
    if (item.isPinned) {
      await unpinItem(item.id);
    } else {
      const success = await pinItem(item.id);
      if (!success) {
        Alert.alert('Pin Limit Reached', 'You can only pin up to 3 items. Unpin an item first.');
      }
    }
    onPinToggle?.();
  };

  const handleHomeToggle = async () => {
    if (item.isOnHome) {
      await removeFromHome(item.id);
    } else {
      const success = await addToHome(item.id);
      if (!success) {
        Alert.alert('Home Limit Reached', 'You can only add up to 4 items to home. Remove an item first.');
      }
    }
    onHomeToggle?.();
  };

  const handleIncrease = async () => {
    const qty = parseFloat(editValue) || 1;
    try {
      await increaseStock(item.id, qty);
      onStockChange?.();
    } catch (error) {
      Alert.alert('Error', 'Failed to increase stock');
    }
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

  const getStockStatus = () => {
    if (outOfStock) {
      return { variant: 'error' as const, label: STRINGS.stock.outOfStock };
    }
    if (lowStock) {
      return { variant: 'warning' as const, label: STRINGS.stock.lowStockAlert };
    }
    return null;
  };

  const stockStatus = getStockStatus();

  const renderCardContent = () => (
    <>
      <View style={styles.header}>
        {/* Category Icon (only show when no image) */}
        {!hasImage && (
          <View
            style={[
              styles.categoryIcon,
              { backgroundColor: category?.color ?? colors.primary },
            ]}
          >
            <MaterialCommunityIcons
              name={category?.icon as any ?? 'package-variant'}
              size={20}
              color="#FFFFFF"
            />
          </View>
        )}
        <View style={[styles.headerText, !hasImage && { marginLeft: SPACING.md }]}>
          <Text style={[styles.name, { color: textColor }]} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={[styles.category, { color: secondaryTextColor }]}>
            {category?.label ?? item.category}
          </Text>
        </View>

        {/* Home Button (Star) */}
        {showHomeButton && (
          <TouchableOpacity
            style={[
              styles.iconButton,
              {
                backgroundColor: item.isOnHome
                  ? colors.warning
                  : hasImage
                    ? 'rgba(255,255,255,0.2)'
                    : colors.backgroundSecondary
              },
            ]}
            onPress={handleHomeToggle}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <MaterialCommunityIcons
              name={item.isOnHome ? 'star' : 'star-outline'}
              size={18}
              color={item.isOnHome ? '#FFFFFF' : hasImage ? '#FFFFFF' : colors.textSecondary}
            />
          </TouchableOpacity>
        )}

        {/* Pin Button */}
        <TouchableOpacity
          style={[
            styles.iconButton,
            {
              backgroundColor: item.isPinned
                ? colors.primary
                : hasImage
                  ? 'rgba(255,255,255,0.2)'
                  : colors.backgroundSecondary
            },
          ]}
          onPress={handlePinToggle}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <MaterialCommunityIcons
            name={item.isPinned ? 'pin' : 'pin-outline'}
            size={18}
            color={item.isPinned ? '#FFFFFF' : hasImage ? '#FFFFFF' : colors.textSecondary}
          />
        </TouchableOpacity>
      </View>

      {/* Stock Status Badge */}
      {stockStatus && (
        <View style={styles.statusBadge}>
          <Badge
            label={stockStatus.label}
            variant={stockStatus.variant}
            size="sm"
          />
        </View>
      )}

      <View style={styles.content}>
        <View style={styles.quantitySection}>
          <Text style={[styles.quantityLabel, { color: secondaryTextColor }]}>
            {STRINGS.stock.currentQuantity}
          </Text>
          <View style={styles.quantityRow}>
            <Text
              style={[
                styles.quantity,
                {
                  color: hasImage
                    ? '#FFFFFF'
                    : outOfStock
                      ? colors.error
                      : lowStock
                        ? colors.warning
                        : colors.text,
                },
              ]}
            >
              {item.currentQuantity}
            </Text>
            <Text style={[styles.unit, { color: secondaryTextColor }]}>
              {unitLabel}
            </Text>
          </View>
          <Text style={[styles.minStock, { color: tertiaryTextColor }]}>
            Min: {item.minStockLevel} {unitLabel}
          </Text>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            style={[
              styles.actionButton,
              { backgroundColor: hasImage ? 'rgba(239,68,68,0.9)' : colors.errorLight }
            ]}
            onPress={handleDecrease}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons name="minus" size={20} color={hasImage ? '#FFFFFF' : colors.error} />
          </TouchableOpacity>

          <View style={[
            styles.valueContainer,
            {
              backgroundColor: hasImage ? 'rgba(255,255,255,0.2)' : colors.backgroundSecondary,
              borderColor: hasImage ? 'rgba(255,255,255,0.3)' : colors.border
            }
          ]}>
            <TextInput
              style={[styles.valueInput, { color: hasImage ? '#FFFFFF' : colors.text }]}
              value={editValue}
              onChangeText={setEditValue}
              keyboardType="decimal-pad"
              selectTextOnFocus
              placeholderTextColor={hasImage ? 'rgba(255,255,255,0.5)' : colors.textTertiary}
            />
          </View>

          <TouchableOpacity
            style={[
              styles.actionButton,
              { backgroundColor: hasImage ? 'rgba(34,197,94,0.9)' : colors.successLight }
            ]}
            onPress={handleOpenIncreaseModal}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons name="plus" size={20} color={hasImage ? '#FFFFFF' : colors.success} />
          </TouchableOpacity>
        </View>
      </View>
    </>
  );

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
      <>
        <TouchableOpacity
          style={[
            styles.container,
            styles.imageContainer,
            {
              borderColor: outOfStock ? colors.error : lowStock ? colors.warning : 'transparent',
            },
            item.isPinned && styles.pinnedContainer,
          ]}
          onPress={handlePress}
          activeOpacity={0.85}
        >
          <ImageBackground
            source={{ uri: item.imageUri! }}
            style={styles.imageBackground}
            imageStyle={styles.backgroundImage}
          >
            <LinearGradient
              colors={['rgba(0,0,0,0.3)', 'rgba(0,0,0,0.7)', 'rgba(0,0,0,0.85)']}
              locations={[0, 0.5, 1]}
              style={styles.gradient}
            >
              {renderCardContent()}
            </LinearGradient>
          </ImageBackground>
        </TouchableOpacity>
        {renderIncreaseModal()}
      </>
    );
  }

  // Standard card without image
  return (
    <>
      <TouchableOpacity
        style={[
          styles.container,
          {
            backgroundColor: colors.surface,
            borderColor: outOfStock ? colors.error : lowStock ? colors.warning : colors.border,
          },
          item.isPinned && styles.pinnedContainer,
        ]}
        onPress={handlePress}
        activeOpacity={0.7}
      >
        {renderCardContent()}
      </TouchableOpacity>
      {renderIncreaseModal()}
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    padding: SPACING.base,
    marginBottom: SPACING.md,
    position: 'relative',
    overflow: 'hidden',
    ...SHADOWS.md,
  },
  imageContainer: {
    padding: 0,
    borderWidth: 2,
  },
  imageBackground: {
    width: '100%',
  },
  backgroundImage: {
    borderRadius: RADIUS.lg - 2,
  },
  gradient: {
    padding: SPACING.base,
    borderRadius: RADIUS.lg - 2,
  },
  pinnedContainer: {
    borderWidth: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  categoryIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.sm,
  },
  headerText: {
    flex: 1,
  },
  name: {
    fontSize: TYPOGRAPHY.fontSize.md,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  category: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    marginTop: 2,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: SPACING.xs,
    ...SHADOWS.sm,
  },
  statusBadge: {
    marginBottom: SPACING.sm,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  quantitySection: {
    flex: 1,
  },
  quantityLabel: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    marginBottom: SPACING.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  quantity: {
    fontSize: TYPOGRAPHY.fontSize['3xl'],
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  unit: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
    marginLeft: SPACING.xs,
  },
  minStock: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    marginTop: SPACING.xs,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.sm,
  },
  valueContainer: {
    minWidth: 56,
    height: 40,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
  },
  valueInput: {
    fontSize: TYPOGRAPHY.fontSize.md,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    textAlign: 'center',
    minWidth: 36,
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
