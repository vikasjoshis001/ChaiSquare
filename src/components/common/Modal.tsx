/**
 * Custom Modal component.
 */

import React from 'react';
import {
  Modal as RNModal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { SPACING, RADIUS, TYPOGRAPHY, Z_INDEX } from '../../constants/theme';

interface ModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  showCloseButton?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'full';
  scrollable?: boolean;
}

export const Modal: React.FC<ModalProps> = ({
  visible,
  onClose,
  title,
  children,
  showCloseButton = true,
  size = 'md',
  scrollable = true,
}) => {
  const theme = useTheme();
  const { colors } = theme;

  const getWidth = () => {
    switch (size) {
      case 'sm':
        return '75%';
      case 'lg':
        return '95%';
      case 'full':
        return '100%';
      default:
        return '85%';
    }
  };

  return (
    <RNModal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
          <TouchableWithoutFeedback>
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : undefined}
              style={styles.keyboardView}
            >
              <View
                style={[
                  styles.content,
                  {
                    backgroundColor: colors.surface,
                    width: getWidth(),
                    maxHeight: (size === 'full' || size === 'lg') ? '100%' : '80%',
                    borderRadius: size === 'full' ? 0 : RADIUS.xl,
                  },
                ]}
              >
                {(title || showCloseButton) && (
                  <View style={styles.header}>
                    {title && (
                      <Text
                        style={[styles.title, { color: colors.text }]}
                        numberOfLines={1}
                      >
                        {title}
                      </Text>
                    )}
                    {showCloseButton && (
                      <TouchableOpacity
                        style={styles.closeButton}
                        onPress={onClose}
                      >
                        <MaterialCommunityIcons
                          name="close"
                          size={24}
                          color={colors.icon}
                        />
                      </TouchableOpacity>
                    )}
                  </View>
                )}
{scrollable ? (
                   <ScrollView
                     style={styles.body}
                     contentContainerStyle={styles.scrollContent}
                     showsVerticalScrollIndicator={false}
                     keyboardShouldPersistTaps="handled"
                   >
                     {children}
                   </ScrollView>
                 ) : (
                   <View style={styles.body}>
                     {children}
                   </View>
                 )}
              </View>
            </KeyboardAvoidingView>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </RNModal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  keyboardView: {
    width: '100%',
    alignItems: 'center',
  },
  content: {
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  title: {
    flex: 1,
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
  },
  closeButton: {
    padding: SPACING.xs,
    marginLeft: SPACING.sm,
  },
  body: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  scrollContent: {
    paddingBottom: SPACING['2xl'],
  },
});
