/**
 * Add stock item screen.
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, TouchableOpacity, Image, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useColors } from '../../src/hooks/useTheme';
import { useStockStore } from '../../src/stores/useStockStore';
import { useCategoryStore } from '../../src/stores/useCategoryStore';
import { Header, ScreenContainer } from '../../src/components/layout';
import { Input, Button, Select, SelectOption } from '../../src/components/common';
import { STRINGS } from '../../src/constants/strings';
import { SPACING, TYPOGRAPHY, BORDER_RADIUS } from '../../src/constants/theme';
import { CategoryId } from '../../src/constants/categories';
import { UNITS, UnitId } from '../../src/constants/units';
import { validateStockItem, hasErrors } from '../../src/utils/validators';

export default function AddStockScreen() {
  const router = useRouter();
  const colors = useColors();
  const { createItem, isLoading } = useStockStore();
  const { categories } = useCategoryStore();

  const [name, setName] = useState('');
  const [category, setCategory] = useState<CategoryId | ''>('');
  const [unit, setUnit] = useState<UnitId | ''>('');
  const [quantity, setQuantity] = useState('');
  const [minStock, setMinStock] = useState('');
  const [buyingPrice, setBuyingPrice] = useState('');
  const [sellingPrice, setSellingPrice] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [customDate, setCustomDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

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
      'Add Image',
      'Choose an option',
      [
        { text: 'Take Photo', onPress: takePhoto },
        { text: 'Choose from Gallery', onPress: pickImage },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setCustomDate(selectedDate);
    }
  };

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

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

  const handleSave = async () => {
    const validationErrors = validateStockItem({
      name,
      category,
      unit,
      currentQuantity: quantity,
      minStockLevel: minStock,
    });

    if (hasErrors(validationErrors)) {
      setErrors(validationErrors);
      return;
    }

    try {
      const itemData = {
        name: name.trim(),
        category: category as CategoryId,
        unit: unit as UnitId,
        currentQuantity: parseFloat(quantity) || 0,
        minStockLevel: parseFloat(minStock) || 0,
        buyingPrice: parseFloat(buyingPrice) || 0,
        sellingPrice: parseFloat(sellingPrice) || 0,
        imageUri: imageUri,
        customDate: customDate.getTime(),
      };
      console.log('Creating item with data:', itemData);
      await createItem(itemData);

      // Navigate to stock management screen after successfully adding
      router.replace('/(tabs)/stock');
    } catch (error) {
      console.error('Error creating item:', error);
      Alert.alert(STRINGS.common.error, STRINGS.errors.databaseError);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title={STRINGS.stock.addItem} showBack />

      <ScreenContainer scrollable keyboardAvoiding>
        <View style={styles.form}>
          {/* Image Picker */}
          <View style={styles.imageSection}>
            <Text style={[styles.label, { color: colors.text }]}>Item Image (Optional)</Text>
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
            onChangeText={(text) => {
              setName(text);
              if (errors.name) setErrors({ ...errors, name: '' });
            }}
            error={errors.name}
            autoFocus
          />

          <Select
            label={STRINGS.stock.category}
            placeholder={STRINGS.stock.selectCategory}
            value={category}
            options={categoryOptions}
            onChange={(value) => {
              setCategory(value as CategoryId);
              if (errors.category) setErrors({ ...errors, category: '' });
            }}
            error={errors.category}
          />

          <Select
            label={STRINGS.stock.unit}
            placeholder={STRINGS.stock.selectUnit}
            value={unit}
            options={unitOptions}
            onChange={(value) => {
              setUnit(value as UnitId);
              if (errors.unit) setErrors({ ...errors, unit: '' });
            }}
            error={errors.unit}
          />

          {/* Quantity Fields */}
          <View style={styles.quantitySection}>
            <Text style={[styles.sectionTitle, { color: colors.primary }]}>Quantity</Text>
            <View style={styles.rowFields}>
              <Input
                label={STRINGS.stock.currentQuantity}
                placeholder={STRINGS.stock.quantityPlaceholder}
                value={quantity}
                onChangeText={(text) => {
                  setQuantity(text);
                  if (errors.currentQuantity) setErrors({ ...errors, currentQuantity: '' });
                }}
                keyboardType="decimal-pad"
                error={errors.currentQuantity}
                containerStyle={styles.rowInput}
              />
              <Input
                label={STRINGS.stock.minStockLevel}
                placeholder={STRINGS.stock.minStockPlaceholder}
                value={minStock}
                onChangeText={(text) => {
                  setMinStock(text);
                  if (errors.minStockLevel) setErrors({ ...errors, minStockLevel: '' });
                }}
                keyboardType="decimal-pad"
                error={errors.minStockLevel}
                containerStyle={styles.rowInput}
              />
            </View>
          </View>

          {/* Price Fields */}
          <View style={styles.priceSection}>
            <Text style={[styles.sectionTitle, { color: colors.primary }]}>Pricing (per unit)</Text>
            <Text style={[styles.labelHint, { color: colors.textTertiary }]}>
              Enter price for a single piece/unit
            </Text>
            <View style={styles.rowFields}>
              <Input
                label="Buying Price"
                placeholder="0.00"
                value={buyingPrice}
                onChangeText={setBuyingPrice}
                keyboardType="decimal-pad"
                leftIcon="currency-inr"
                containerStyle={styles.rowInput}
              />
              <Input
                label="Selling Price"
                placeholder="0.00"
                value={sellingPrice}
                onChangeText={setSellingPrice}
                keyboardType="decimal-pad"
                leftIcon="currency-inr"
                containerStyle={styles.rowInput}
              />
            </View>
          </View>

          {/* Date Picker */}
          <View style={styles.dateSection}>
            <Text style={[styles.label, { color: colors.text }]}>Date (Optional)</Text>
            <TouchableOpacity
              style={[styles.dateButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
              onPress={() => setShowDatePicker(true)}
            >
              <MaterialCommunityIcons name="calendar" size={24} color={colors.primary} />
              <Text style={[styles.dateText, { color: colors.text }]}>{formatDate(customDate)}</Text>
            </TouchableOpacity>
            {showDatePicker && (
              <DateTimePicker
                value={customDate}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={onDateChange}
                maximumDate={new Date()}
              />
            )}
          </View>
        </View>

        <View style={styles.actions}>
          <Button
            title={STRINGS.common.cancel}
            onPress={() => router.back()}
            variant="outline"
            style={styles.button}
          />
          <Button
            title={STRINGS.stock.save}
            onPress={handleSave}
            loading={isLoading}
            style={styles.button}
          />
        </View>
      </ScreenContainer>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  form: {
    paddingTop: SPACING.md,
  },
  actions: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.xl,
    paddingBottom: SPACING.xl,
  },
  button: {
    flex: 1,
  },
  imageSection: {
    marginBottom: SPACING.lg,
  },
  label: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontWeight: '500',
    marginBottom: SPACING.xs,
  },
  imageContainer: {
    width: 120,
    height: 120,
    borderRadius: BORDER_RADIUS.lg,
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
  },
  quantitySection: {
    marginTop: SPACING.sm,
  },
  priceSection: {
    marginTop: SPACING.md,
  },
  sectionTitle: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontWeight: '600',
    marginBottom: SPACING.sm,
  },
  labelHint: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    marginBottom: SPACING.sm,
    marginTop: -SPACING.xs,
  },
  rowFields: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  rowInput: {
    flex: 1,
    marginBottom: 0,
  },
  dateSection: {
    marginTop: SPACING.md,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
  },
  dateText: {
    fontSize: TYPOGRAPHY.fontSize.md,
  },
});
