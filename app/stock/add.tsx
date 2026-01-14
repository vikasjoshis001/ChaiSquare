/**
 * Add stock item screen.
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useColors } from '../../src/hooks/useTheme';
import { useStockStore } from '../../src/stores/useStockStore';
import { Header, ScreenContainer } from '../../src/components/layout';
import { Input, Button, Select, SelectOption } from '../../src/components/common';
import { STRINGS } from '../../src/constants/strings';
import { SPACING, TYPOGRAPHY } from '../../src/constants/theme';
import { CATEGORIES, CategoryId } from '../../src/constants/categories';
import { UNITS, UnitId } from '../../src/constants/units';
import { validateStockItem, hasErrors } from '../../src/utils/validators';

export default function AddStockScreen() {
  const router = useRouter();
  const colors = useColors();
  const { createItem, isLoading } = useStockStore();

  const [name, setName] = useState('');
  const [category, setCategory] = useState<CategoryId | ''>('');
  const [unit, setUnit] = useState<UnitId | ''>('');
  const [quantity, setQuantity] = useState('');
  const [minStock, setMinStock] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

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
      currentQuantity: quantity,
      minStockLevel: minStock,
    });

    if (hasErrors(validationErrors)) {
      setErrors(validationErrors);
      return;
    }

    try {
      await createItem({
        name: name.trim(),
        category: category as CategoryId,
        unit: unit as UnitId,
        currentQuantity: parseFloat(quantity) || 0,
        minStockLevel: parseFloat(minStock) || 0,
      });
      router.back();
    } catch (error) {
      Alert.alert(STRINGS.common.error, STRINGS.errors.databaseError);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title={STRINGS.stock.addItem} showBack />

      <ScreenContainer scrollable keyboardAvoiding>
        <View style={styles.form}>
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
          />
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
});
