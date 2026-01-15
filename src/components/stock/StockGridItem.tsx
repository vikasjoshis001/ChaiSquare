/**
 * Grid item component for stock items with stepper controls.
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Dimensions, TextInput, Alert, ImageBackground } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../hooks/useTheme';
import { SPACING, RADIUS, TYPOGRAPHY, SHADOWS } from '../../constants/theme';
import { StockItem, isLowStock, isOutOfStock } from '../../types/stock';
import { getCategoryById } from '../../constants/categories';
import { getUnitShortLabel } from '../../constants/units';
import { useStockStore } from '../../stores/useStockStore';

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
  const { increaseStock, decreaseStock } = useStockStore();
  const [editValue, setEditValue] = useState('1');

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

  const statusColor = outOfStock ? colors.error : lowStock ? colors.warning : colors.success;

  // Card with image background
  if (hasImage) {
    return (
      <View style={[styles.container, styles.imageContainer]}>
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
            {/* Badges */}
            <View style={styles.badgesTop}>
              {item.isOnHome && (
                <View style={[styles.badge, { backgroundColor: colors.warning }]}>
                  <MaterialCommunityIcons name="star" size={10} color="#FFFFFF" />
                </View>
              )}
              {item.isPinned && (
                <View style={[styles.badge, { backgroundColor: colors.primary }]}>
                  <MaterialCommunityIcons name="pin" size={10} color="#FFFFFF" />
                </View>
              )}
            </View>

            {/* Status dot */}
            <View style={[styles.statusDot, { backgroundColor: statusColor }]} />

            {/* Spacer to push content down */}
            <View style={styles.spacer} />

            {/* Content at bottom */}
            <View style={styles.imageContent}>
              {/* Item Name */}
              <TouchableOpacity onPress={handlePress}>
                <Text style={styles.imageName} numberOfLines={1}>
                  {item.name}
                </Text>
              </TouchableOpacity>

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
                  onPress={handleIncrease}
                  activeOpacity={0.7}
                >
                  <MaterialCommunityIcons name="plus" size={16} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            </View>
          </LinearGradient>
        </ImageBackground>
      </View>
    );
  }

  // Card without image
  return (
    <View
      style={[
        styles.container,
        styles.noImageContainer,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
      ]}
    >
      {/* Badges */}
      <View style={styles.badgesTop}>
        {item.isOnHome && (
          <View style={[styles.badge, { backgroundColor: colors.warning }]}>
            <MaterialCommunityIcons name="star" size={10} color="#FFFFFF" />
          </View>
        )}
        {item.isPinned && (
          <View style={[styles.badge, { backgroundColor: colors.primary }]}>
            <MaterialCommunityIcons name="pin" size={10} color="#FFFFFF" />
          </View>
        )}
      </View>

      {/* Status dot */}
      <View style={[styles.statusDot, { backgroundColor: statusColor }]} />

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
        <TouchableOpacity onPress={handlePress}>
          <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
            {item.name}
          </Text>
        </TouchableOpacity>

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
            onPress={handleIncrease}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons name="plus" size={16} color={colors.success} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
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
  badgesTop: {
    position: 'absolute',
    top: SPACING.xs,
    right: SPACING.xs,
    flexDirection: 'row',
    gap: 4,
    zIndex: 10,
  },
  badge: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusDot: {
    position: 'absolute',
    top: SPACING.xs,
    left: SPACING.xs,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xs,
  },
  name: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
    textAlign: 'center',
    marginBottom: 2,
  },
  imageName: {
    fontSize: TYPOGRAPHY.fontSize.sm,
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
});
