/**
 * Custom hook for backup and restore functionality.
 */

import { useState } from 'react';
import {
  documentDirectory,
  writeAsStringAsync,
  readAsStringAsync,
  EncodingType,
} from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { clearDatabase } from '../database';
import { stockRepository } from '../database/repositories/stockRepository';
import { historyRepository } from '../database/repositories/historyRepository';
import { useAppStore } from '../stores/useAppStore';
import { useStockStore } from '../stores/useStockStore';
import { STRINGS } from '../constants/strings';

interface BackupData {
  version: number;
  createdAt: number;
  appName: string;
  data: {
    stockItems: Awaited<ReturnType<typeof stockRepository.getAllForBackup>>;
    stockHistory: Awaited<ReturnType<typeof historyRepository.getAllForBackup>>;
  };
}

const BACKUP_VERSION = 1;

export const useBackup = () => {
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setLastBackupDate = useAppStore((state) => state.setLastBackupDate);
  const loadDashboardData = useStockStore((state) => state.loadDashboardData);

  const exportBackup = async (): Promise<boolean> => {
    setIsExporting(true);
    setError(null);

    try {
      // Gather all data
      const stockItems = await stockRepository.getAllForBackup();
      const stockHistory = await historyRepository.getAllForBackup();

      const backupData: BackupData = {
        version: BACKUP_VERSION,
        createdAt: Date.now(),
        appName: STRINGS.app.name,
        data: {
          stockItems,
          stockHistory,
        },
      };

      // Create backup file
      const fileName = `chai_square_backup_${new Date().toISOString().split('T')[0]}.json`;
      const filePath = `${documentDirectory}${fileName}`;

      await writeAsStringAsync(
        filePath,
        JSON.stringify(backupData, null, 2),
        { encoding: EncodingType.UTF8 }
      );

      // Share the file
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(filePath, {
          mimeType: 'application/json',
          dialogTitle: STRINGS.backup.export,
        });
      }

      // Update last backup date
      setLastBackupDate(Date.now());
      setIsExporting(false);
      return true;
    } catch (err) {
      console.error('Backup export failed:', err);
      setError(STRINGS.errors.backupFailed);
      setIsExporting(false);
      return false;
    }
  };

  const importBackup = async (): Promise<boolean> => {
    setIsImporting(true);
    setError(null);

    try {
      // Pick document
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/json',
        copyToCacheDirectory: true,
      });

      if (result.canceled || !result.assets?.[0]) {
        setIsImporting(false);
        return false;
      }

      const fileUri = result.assets[0].uri;

      // Read file content
      const content = await readAsStringAsync(fileUri, {
        encoding: EncodingType.UTF8,
      });

      // Parse and validate
      const backupData: BackupData = JSON.parse(content);

      if (!backupData.version || !backupData.data) {
        throw new Error(STRINGS.errors.invalidFile);
      }

      // Clear existing data
      await clearDatabase();

      // Restore stock items first (due to foreign key constraints)
      if (backupData.data.stockItems?.length) {
        await stockRepository.bulkInsert(backupData.data.stockItems);
      }

      // Restore history
      if (backupData.data.stockHistory?.length) {
        await historyRepository.bulkInsert(backupData.data.stockHistory);
      }

      // Refresh app data
      await loadDashboardData();

      setIsImporting(false);
      return true;
    } catch (err) {
      console.error('Backup import failed:', err);
      setError(
        err instanceof Error && err.message === STRINGS.errors.invalidFile
          ? STRINGS.errors.invalidFile
          : STRINGS.errors.restoreFailed
      );
      setIsImporting(false);
      return false;
    }
  };

  const clearError = () => setError(null);

  return {
    isExporting,
    isImporting,
    error,
    exportBackup,
    importBackup,
    clearError,
  };
};
