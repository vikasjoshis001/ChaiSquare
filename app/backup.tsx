/**
 * Backup and restore screen.
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useColors } from '../src/hooks/useTheme';
import { useBackup } from '../src/hooks/useBackup';
import { useAppStore } from '../src/stores/useAppStore';
import { Header, ScreenContainer } from '../src/components/layout';
import { Card, Button, Modal } from '../src/components/common';
import { STRINGS } from '../src/constants/strings';
import { SPACING, RADIUS, TYPOGRAPHY } from '../src/constants/theme';
import { formatDateTime } from '../src/utils/formatters';

export default function BackupScreen() {
  const colors = useColors();
  const { isExporting, isImporting, error, exportBackup, importBackup, clearError } =
    useBackup();
  const lastBackupDate = useAppStore((state) => state.lastBackupDate);
  const [showImportWarning, setShowImportWarning] = useState(false);

  const handleExport = async () => {
    const success = await exportBackup();
    if (success) {
      Alert.alert(STRINGS.common.success, STRINGS.backup.exportSuccess);
    } else if (error) {
      Alert.alert(STRINGS.common.error, error);
    }
  };

  const handleImport = () => {
    setShowImportWarning(true);
  };

  const handleConfirmImport = async () => {
    setShowImportWarning(false);
    const success = await importBackup();
    if (success) {
      Alert.alert(STRINGS.common.success, STRINGS.backup.importSuccess);
    } else if (error) {
      Alert.alert(STRINGS.common.error, error);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title={STRINGS.backup.title} showBack />

      <ScreenContainer scrollable>
        {/* Export Section */}
        <Card style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={[styles.iconContainer, { backgroundColor: colors.successLight }]}>
              <MaterialCommunityIcons
                name="cloud-upload"
                size={28}
                color={colors.success}
              />
            </View>
            <View style={styles.cardContent}>
              <Text style={[styles.cardTitle, { color: colors.text }]}>
                {STRINGS.backup.export}
              </Text>
              <Text style={[styles.cardDescription, { color: colors.textSecondary }]}>
                {STRINGS.backup.exportDescription}
              </Text>
            </View>
          </View>

          {lastBackupDate && (
            <View style={[styles.lastBackup, { backgroundColor: colors.backgroundSecondary }]}>
              <MaterialCommunityIcons
                name="clock-outline"
                size={16}
                color={colors.textSecondary}
              />
              <Text style={[styles.lastBackupText, { color: colors.textSecondary }]}>
                {STRINGS.backup.lastBackup}: {formatDateTime(lastBackupDate)}
              </Text>
            </View>
          )}

          <Button
            title={isExporting ? STRINGS.backup.exporting : STRINGS.backup.export}
            onPress={handleExport}
            variant="primary"
            icon="download"
            loading={isExporting}
            fullWidth
            style={styles.cardButton}
          />
        </Card>

        {/* Import Section */}
        <Card style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={[styles.iconContainer, { backgroundColor: colors.primaryLight }]}>
              <MaterialCommunityIcons
                name="cloud-download"
                size={28}
                color={colors.primary}
              />
            </View>
            <View style={styles.cardContent}>
              <Text style={[styles.cardTitle, { color: colors.text }]}>
                {STRINGS.backup.import}
              </Text>
              <Text style={[styles.cardDescription, { color: colors.textSecondary }]}>
                {STRINGS.backup.importDescription}
              </Text>
            </View>
          </View>

          <Button
            title={isImporting ? STRINGS.backup.importing : STRINGS.backup.import}
            onPress={handleImport}
            variant="outline"
            icon="upload"
            loading={isImporting}
            fullWidth
            style={styles.cardButton}
          />
        </Card>

        {/* Info Section */}
        <View style={styles.infoSection}>
          <View style={styles.infoItem}>
            <MaterialCommunityIcons
              name="information-outline"
              size={20}
              color={colors.textTertiary}
            />
            <Text style={[styles.infoText, { color: colors.textTertiary }]}>
              Backups are saved as JSON files and can be stored anywhere on your device.
            </Text>
          </View>
          <View style={styles.infoItem}>
            <MaterialCommunityIcons
              name="shield-check-outline"
              size={20}
              color={colors.textTertiary}
            />
            <Text style={[styles.infoText, { color: colors.textTertiary }]}>
              Your data stays on your device and is never uploaded to any server.
            </Text>
          </View>
        </View>
      </ScreenContainer>

      {/* Import Warning Modal */}
      <Modal
        visible={showImportWarning}
        onClose={() => setShowImportWarning(false)}
        title={STRINGS.backup.importWarning}
      >
        <View style={[styles.warningIcon, { backgroundColor: colors.warningLight }]}>
          <MaterialCommunityIcons name="alert" size={32} color={colors.warning} />
        </View>
        <Text style={[styles.warningText, { color: colors.text }]}>
          {STRINGS.backup.importWarningMessage}
        </Text>
        <View style={styles.modalActions}>
          <Button
            title={STRINGS.common.cancel}
            onPress={() => setShowImportWarning(false)}
            variant="outline"
            style={styles.modalButton}
          />
          <Button
            title={STRINGS.backup.proceed}
            onPress={handleConfirmImport}
            variant="primary"
            style={styles.modalButton}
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
  card: {
    marginBottom: SPACING.lg,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: SPACING.base,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardContent: {
    flex: 1,
    marginLeft: SPACING.base,
  },
  cardTitle: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
    marginBottom: SPACING.xs,
  },
  cardDescription: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    lineHeight: 22,
  },
  lastBackup: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.base,
    gap: SPACING.sm,
  },
  lastBackupText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
  },
  cardButton: {
    marginTop: SPACING.sm,
  },
  infoSection: {
    marginTop: SPACING.lg,
    gap: SPACING.md,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
  },
  infoText: {
    flex: 1,
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    lineHeight: 20,
  },
  warningIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: SPACING.lg,
  },
  warningText: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: SPACING.lg,
  },
  modalActions: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  modalButton: {
    flex: 1,
  },
});
