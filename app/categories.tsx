/**
 * Category management screen.
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '../src/hooks/useTheme';
import { useCategoryStore } from '../src/stores/useCategoryStore';
import { useAppStore } from '../src/stores/useAppStore';
import { Card, Button } from '../src/components';
import { Modal } from '../src/components/common/Modal';
import { CATEGORY_ICONS, CATEGORY_COLORS, Category } from '../src/constants/categories';
import { SPACING, RADIUS, TYPOGRAPHY } from '../src/constants/theme';

export default function CategoriesScreen() {
  const router = useRouter();
  const colors = useColors();
  const insets = useSafeAreaInsets();

  const {
    categories,
    isLoading,
    loadCategories,
    addCategory,
    updateCategory,
    deleteCategory,
    getCategoryUsage,
  } = useCategoryStore();

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categoryName, setCategoryName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState(CATEGORY_ICONS[0]);
  const [selectedColor, setSelectedColor] = useState(CATEGORY_COLORS[0]);
  const [usageCounts, setUsageCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    // Load usage counts for all categories
    const loadUsage = async () => {
      const counts: Record<string, number> = {};
      for (const cat of categories) {
        counts[cat.id] = await getCategoryUsage(cat.id);
      }
      setUsageCounts(counts);
    };
    loadUsage();
  }, [categories]);

  const handleBack = () => {
    router.back();
  };

  const handleOpenAddModal = () => {
    setCategoryName('');
    setSelectedIcon(CATEGORY_ICONS[0]);
    setSelectedColor(CATEGORY_COLORS[0]);
    setEditingCategory(null);
    setShowAddModal(true);
  };

  const handleOpenEditModal = (category: Category) => {
    setCategoryName(category.label);
    setSelectedIcon(category.icon);
    setSelectedColor(category.color);
    setEditingCategory(category);
    setShowAddModal(true);
  };

  const handleSave = async () => {
    if (!categoryName.trim()) {
      Alert.alert('Error', 'Please enter a category name');
      return;
    }

    try {
      if (editingCategory) {
        await updateCategory(editingCategory.id, {
          label: categoryName.trim(),
          icon: selectedIcon,
          color: selectedColor,
        });
      } else {
        await addCategory({
          label: categoryName.trim(),
          icon: selectedIcon,
          color: selectedColor,
        });
      }
      setShowAddModal(false);
    } catch (error) {
      Alert.alert('Error', 'Failed to save category');
    }
  };

  const handleDelete = async (category: Category) => {
    if (category.isDefault) {
      Alert.alert('Cannot Delete', 'Default categories cannot be deleted.');
      return;
    }

    const usage = usageCounts[category.id] || 0;
    if (usage > 0) {
      Alert.alert(
        'Cannot Delete',
        `This category is used by ${usage} item(s). Please change the category of those items first.`
      );
      return;
    }

    Alert.alert(
      'Delete Category',
      `Are you sure you want to delete "${category.label}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const result = await deleteCategory(category.id);
            if (!result.success) {
              Alert.alert('Error', result.error || 'Failed to delete category');
            }
          },
        },
      ]
    );
  };

  const renderCategoryItem = (category: Category) => {
    const usage = usageCounts[category.id] || 0;
    const canDelete = !category.isDefault && usage === 0;

    return (
      <View
        key={category.id}
        style={[styles.categoryItem, { backgroundColor: colors.surface }]}
      >
        <View style={[styles.categoryIcon, { backgroundColor: category.color }]}>
          <MaterialCommunityIcons
            name={category.icon as any}
            size={24}
            color="#FFFFFF"
          />
        </View>
        <View style={styles.categoryInfo}>
          <Text style={[styles.categoryName, { color: colors.text }]}>
            {category.label}
          </Text>
          <Text style={[styles.categoryMeta, { color: colors.textSecondary }]}>
            {category.isDefault ? 'Default' : 'Custom'} • {usage} item{usage !== 1 ? 's' : ''}
          </Text>
        </View>
        <View style={styles.categoryActions}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.primaryLight }]}
            onPress={() => handleOpenEditModal(category)}
          >
            <MaterialCommunityIcons name="pencil" size={18} color={colors.primary} />
          </TouchableOpacity>
          {!category.isDefault && (
            <TouchableOpacity
              style={[
                styles.actionButton,
                { backgroundColor: canDelete ? colors.errorLight : colors.backgroundSecondary },
              ]}
              onPress={() => handleDelete(category)}
              disabled={!canDelete}
            >
              <MaterialCommunityIcons
                name="delete"
                size={18}
                color={canDelete ? colors.error : colors.iconSecondary}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  const renderIconPicker = () => (
    <View style={styles.pickerSection}>
      <Text style={[styles.pickerLabel, { color: colors.text }]}>Select Icon</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.iconGrid}
      >
        {CATEGORY_ICONS.map((icon) => (
          <TouchableOpacity
            key={icon}
            style={[
              styles.iconOption,
              {
                backgroundColor: selectedIcon === icon ? selectedColor : colors.backgroundSecondary,
                borderColor: selectedIcon === icon ? selectedColor : colors.border,
              },
            ]}
            onPress={() => setSelectedIcon(icon)}
          >
            <MaterialCommunityIcons
              name={icon as any}
              size={24}
              color={selectedIcon === icon ? '#FFFFFF' : colors.icon}
            />
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderColorPicker = () => (
    <View style={styles.pickerSection}>
      <Text style={[styles.pickerLabel, { color: colors.text }]}>Select Color</Text>
      <View style={styles.colorGrid}>
        {CATEGORY_COLORS.map((color) => (
          <TouchableOpacity
            key={color}
            style={[
              styles.colorOption,
              { backgroundColor: color },
              selectedColor === color && styles.colorOptionSelected,
            ]}
            onPress={() => setSelectedColor(color)}
          >
            {selectedColor === color && (
              <MaterialCommunityIcons name="check" size={20} color="#FFFFFF" />
            )}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + SPACING.sm }]}>
        <TouchableOpacity
          style={[styles.backButton, { backgroundColor: colors.surface }]}
          onPress={handleBack}
        >
          <MaterialCommunityIcons name="arrow-left" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>Categories</Text>
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: colors.primary }]}
          onPress={handleOpenAddModal}
        >
          <MaterialCommunityIcons name="plus" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Category List */}
      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      >
        {categories.map(renderCategoryItem)}
      </ScrollView>

      {/* Add/Edit Modal */}
      <Modal
        visible={showAddModal}
        onClose={() => setShowAddModal(false)}
        title={editingCategory ? 'Edit Category' : 'Add Category'}
        size="lg"
      >
        <View style={styles.modalContent}>
          {/* Preview */}
          <View style={styles.preview}>
            <View style={[styles.previewIcon, { backgroundColor: selectedColor }]}>
              <MaterialCommunityIcons
                name={selectedIcon as any}
                size={32}
                color="#FFFFFF"
              />
            </View>
            <Text style={[styles.previewName, { color: colors.text }]}>
              {categoryName || 'Category Name'}
            </Text>
          </View>

          {/* Name Input */}
          <View style={styles.inputSection}>
            <Text style={[styles.inputLabel, { color: colors.text }]}>Name</Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.backgroundSecondary,
                  borderColor: colors.border,
                  color: colors.text,
                },
              ]}
              placeholder="Enter category name"
              placeholderTextColor={colors.textTertiary}
              value={categoryName}
              onChangeText={setCategoryName}
              autoFocus
            />
          </View>

          {renderIconPicker()}
          {renderColorPicker()}

          {/* Actions */}
          <View style={styles.modalActions}>
            <Button
              title="Cancel"
              onPress={() => setShowAddModal(false)}
              variant="outline"
              style={styles.modalButton}
            />
            <Button
              title={editingCategory ? 'Update' : 'Add'}
              onPress={handleSave}
              variant="primary"
              style={styles.modalButton}
              disabled={!categoryName.trim()}
            />
          </View>
        </View>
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
    alignItems: 'center',
    paddingHorizontal: SPACING.base,
    paddingBottom: SPACING.md,
    gap: SPACING.md,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
    fontSize: TYPOGRAPHY.fontSize.xl,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    flex: 1,
  },
  listContent: {
    padding: SPACING.base,
    gap: SPACING.sm,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
  },
  categoryIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryInfo: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  categoryName: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
  },
  categoryMeta: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    marginTop: 2,
  },
  categoryActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalContent: {
    paddingTop: SPACING.sm,
  },
  preview: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  previewIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  previewName: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
  },
  inputSection: {
    marginBottom: SPACING.md,
  },
  inputLabel: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    marginBottom: SPACING.xs,
  },
  input: {
    height: 48,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    paddingHorizontal: SPACING.md,
    fontSize: TYPOGRAPHY.fontSize.base,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
  },
  pickerSection: {
    marginBottom: SPACING.md,
  },
  pickerLabel: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    marginBottom: SPACING.sm,
  },
  iconGrid: {
    flexDirection: 'row',
    gap: SPACING.sm,
    paddingVertical: SPACING.xs,
  },
  iconOption: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  colorOption: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorOptionSelected: {
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  modalActions: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.lg,
  },
  modalButton: {
    flex: 1,
  },
});
