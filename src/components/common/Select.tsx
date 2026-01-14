/**
 * Select/Dropdown component.
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ViewStyle,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { SPACING, RADIUS, TYPOGRAPHY, SHADOWS } from '../../constants/theme';
import { Modal } from './Modal';

export interface SelectOption {
  value: string;
  label: string;
  icon?: keyof typeof MaterialCommunityIcons.glyphMap;
  color?: string;
}

interface SelectProps {
  label?: string;
  placeholder?: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  error?: string;
  containerStyle?: ViewStyle;
}

export const Select: React.FC<SelectProps> = ({
  label,
  placeholder = 'Select an option',
  value,
  options,
  onChange,
  error,
  containerStyle,
}) => {
  const theme = useTheme();
  const { colors } = theme;
  const [isOpen, setIsOpen] = useState(false);

  const selectedOption = options.find((opt) => opt.value === value);

  const handleSelect = (optionValue: string) => {
    onChange(optionValue);
    setIsOpen(false);
  };

  const renderOption = ({ item }: { item: SelectOption }) => {
    const isSelected = item.value === value;

    return (
      <TouchableOpacity
        style={[
          styles.option,
          {
            backgroundColor: isSelected ? colors.primaryLight : 'transparent',
          },
        ]}
        onPress={() => handleSelect(item.value)}
        activeOpacity={0.7}
      >
        {item.icon && (
          <View
            style={[
              styles.optionIcon,
              { backgroundColor: item.color ?? colors.primary },
            ]}
          >
            <MaterialCommunityIcons
              name={item.icon}
              size={18}
              color="#FFFFFF"
            />
          </View>
        )}
        <Text
          style={[
            styles.optionLabel,
            {
              color: isSelected ? colors.primary : colors.text,
              fontFamily: isSelected
                ? TYPOGRAPHY.fontFamily.semiBold
                : TYPOGRAPHY.fontFamily.regular,
            },
          ]}
        >
          {item.label}
        </Text>
        {isSelected && (
          <MaterialCommunityIcons
            name="check"
            size={20}
            color={colors.primary}
          />
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, containerStyle]}>
      {label && (
        <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      )}
      <TouchableOpacity
        style={[
          styles.selector,
          {
            borderColor: error ? colors.error : colors.border,
            backgroundColor: colors.surface,
          },
        ]}
        onPress={() => setIsOpen(true)}
        activeOpacity={0.7}
      >
        {selectedOption?.icon && (
          <View
            style={[
              styles.selectedIcon,
              { backgroundColor: selectedOption.color ?? colors.primary },
            ]}
          >
            <MaterialCommunityIcons
              name={selectedOption.icon}
              size={16}
              color="#FFFFFF"
            />
          </View>
        )}
        <Text
          style={[
            styles.selectedText,
            {
              color: selectedOption ? colors.text : colors.textTertiary,
            },
          ]}
        >
          {selectedOption?.label ?? placeholder}
        </Text>
        <MaterialCommunityIcons
          name="chevron-down"
          size={24}
          color={colors.iconSecondary}
        />
      </TouchableOpacity>
      {error && (
        <Text style={[styles.error, { color: colors.error }]}>{error}</Text>
      )}

      <Modal visible={isOpen} onClose={() => setIsOpen(false)} title={label}>
        <FlatList
          data={options}
          keyExtractor={(item) => item.value}
          renderItem={renderOption}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => (
            <View style={[styles.separator, { backgroundColor: colors.divider }]} />
          )}
        />
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.base,
  },
  label: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    marginBottom: SPACING.xs,
  },
  selector: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: RADIUS.md,
    minHeight: 48,
    paddingHorizontal: SPACING.base,
  },
  selectedIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  selectedText: {
    flex: 1,
    fontSize: TYPOGRAPHY.fontSize.base,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
  },
  error: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    marginTop: SPACING.xs,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADIUS.md,
  },
  optionIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  optionLabel: {
    flex: 1,
    fontSize: TYPOGRAPHY.fontSize.base,
  },
  separator: {
    height: 1,
    marginVertical: SPACING.xs,
  },
});
