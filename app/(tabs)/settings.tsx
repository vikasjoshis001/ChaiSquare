/**
 * Settings screen.
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '../../src/hooks/useTheme';
import { useThemeStore } from '../../src/stores/useThemeStore';
import { useAppStore } from '../../src/stores/useAppStore';
import { ScreenContainer, Card } from '../../src/components';
import { STRINGS } from '../../src/constants/strings';
import { SPACING, RADIUS, TYPOGRAPHY } from '../../src/constants/theme';
import { ThemeMode } from '../../src/types/theme';
import { formatDate } from '../../src/utils/formatters';

export default function SettingsScreen() {
  const router = useRouter();
  const colors = useColors();
  const insets = useSafeAreaInsets();

  const { mode: themeMode, setMode: setThemeMode } = useThemeStore();
  const lastBackupDate = useAppStore((state) => state.lastBackupDate);

  const handleThemeChange = (mode: ThemeMode) => {
    setThemeMode(mode);
  };

  const handleBackup = () => {
    router.push('/backup');
  };

  const handleCategories = () => {
    router.push('/categories');
  };

  const handleInstagram = async () => {
    try {
      await Linking.openURL(STRINGS.app.instagramUrl);
    } catch (error) {
      console.error('Failed to open Instagram:', error);
    }
  };

  const ThemeOption = ({
    mode,
    label,
    icon,
  }: {
    mode: ThemeMode;
    label: string;
    icon: keyof typeof MaterialCommunityIcons.glyphMap;
  }) => {
    const isSelected = themeMode === mode;

    return (
      <TouchableOpacity
        style={[
          styles.themeOption,
          {
            backgroundColor: isSelected ? colors.primaryLight : colors.surface,
            borderColor: isSelected ? colors.primary : colors.border,
          },
        ]}
        onPress={() => handleThemeChange(mode)}
        activeOpacity={0.7}
      >
        <MaterialCommunityIcons
          name={icon}
          size={24}
          color={isSelected ? colors.primary : colors.iconSecondary}
        />
        <Text
          style={[
            styles.themeOptionText,
            { color: isSelected ? colors.primary : colors.text },
          ]}
        >
          {label}
        </Text>
        {isSelected && (
          <MaterialCommunityIcons name="check-circle" size={20} color={colors.primary} />
        )}
      </TouchableOpacity>
    );
  };

  return (
    <ScreenContainer scrollable>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + SPACING.md }]}>
        <Text style={[styles.title, { color: colors.text }]}>
          {STRINGS.settings.title}
        </Text>
      </View>

      {/* Appearance Section */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {STRINGS.settings.appearance}
        </Text>
        <Card padding="md">
          <Text style={[styles.settingLabel, { color: colors.textSecondary }]}>
            {STRINGS.settings.theme}
          </Text>
          <View style={styles.themeOptions}>
            <ThemeOption
              mode="light"
              label={STRINGS.settings.lightMode}
              icon="white-balance-sunny"
            />
            <ThemeOption
              mode="dark"
              label={STRINGS.settings.darkMode}
              icon="moon-waning-crescent"
            />
            <ThemeOption
              mode="system"
              label={STRINGS.settings.systemMode}
              icon="cellphone"
            />
          </View>
        </Card>
      </View>

      {/* Data Section */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {STRINGS.settings.data}
        </Text>
        <Card padding={0}>
          <TouchableOpacity
            style={styles.settingItem}
            onPress={handleCategories}
            activeOpacity={0.7}
          >
            <View style={[styles.settingIcon, { backgroundColor: '#E8F5E9' }]}>
              <MaterialCommunityIcons
                name="shape"
                size={22}
                color="#4CAF50"
              />
            </View>
            <View style={styles.settingContent}>
              <Text style={[styles.settingTitle, { color: colors.text }]}>
                Categories
              </Text>
              <Text style={[styles.settingDescription, { color: colors.textSecondary }]}>
                Add or manage stock categories
              </Text>
            </View>
            <MaterialCommunityIcons
              name="chevron-right"
              size={24}
              color={colors.iconSecondary}
            />
          </TouchableOpacity>

          <View style={[styles.divider, { backgroundColor: colors.divider }]} />

          <TouchableOpacity
            style={styles.settingItem}
            onPress={handleBackup}
            activeOpacity={0.7}
          >
            <View style={[styles.settingIcon, { backgroundColor: colors.primaryLight }]}>
              <MaterialCommunityIcons
                name="cloud-upload"
                size={22}
                color={colors.primary}
              />
            </View>
            <View style={styles.settingContent}>
              <Text style={[styles.settingTitle, { color: colors.text }]}>
                {STRINGS.settings.backupRestore}
              </Text>
              <Text style={[styles.settingDescription, { color: colors.textSecondary }]}>
                {lastBackupDate
                  ? `${STRINGS.backup.lastBackup}: ${formatDate(lastBackupDate)}`
                  : STRINGS.settings.backupDescription}
              </Text>
            </View>
            <MaterialCommunityIcons
              name="chevron-right"
              size={24}
              color={colors.iconSecondary}
            />
          </TouchableOpacity>
        </Card>
      </View>

      {/* About Section */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {STRINGS.settings.about}
        </Text>
        <Card padding={0}>
          <View style={styles.settingItem}>
            <View style={[styles.settingIcon, { backgroundColor: colors.backgroundSecondary }]}>
              <MaterialCommunityIcons
                name="information"
                size={22}
                color={colors.icon}
              />
            </View>
            <View style={styles.settingContent}>
              <Text style={[styles.settingTitle, { color: colors.text }]}>
                {STRINGS.settings.appInfo}
              </Text>
              <Text style={[styles.settingDescription, { color: colors.textSecondary }]}>
                {STRINGS.app.name} v{STRINGS.app.version}
              </Text>
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.divider }]} />

          <TouchableOpacity
            style={styles.settingItem}
            onPress={handleInstagram}
            activeOpacity={0.7}
          >
            <View style={[styles.settingIcon, { backgroundColor: '#FFE4EC' }]}>
              <MaterialCommunityIcons
                name="instagram"
                size={22}
                color="#E1306C"
              />
            </View>
            <View style={styles.settingContent}>
              <Text style={[styles.settingTitle, { color: colors.text }]}>
                {STRINGS.settings.followUs}
              </Text>
              <Text style={[styles.settingDescription, { color: colors.primary }]}>
                {STRINGS.app.instagram}
              </Text>
            </View>
            <MaterialCommunityIcons
              name="open-in-new"
              size={20}
              color={colors.iconSecondary}
            />
          </TouchableOpacity>
        </Card>
      </View>

      {/* App Branding */}
      <View style={styles.branding}>
        <View style={[styles.logo, { backgroundColor: colors.primary }]}>
          <MaterialCommunityIcons name="tea" size={32} color="#FFFFFF" />
        </View>
        <Text style={[styles.brandName, { color: colors.text }]}>
          {STRINGS.app.name}
        </Text>
        <Text style={[styles.brandSubtitle, { color: colors.textSecondary }]}>
          {STRINGS.app.subtitle}
        </Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: SPACING.lg,
  },
  title: {
    fontSize: TYPOGRAPHY.fontSize['2xl'],
    fontFamily: TYPOGRAPHY.fontFamily.bold,
  },
  section: {
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.semiBold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: SPACING.sm,
    marginLeft: SPACING.xs,
  },
  settingLabel: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    marginBottom: SPACING.md,
  },
  themeOptions: {
    gap: SPACING.sm,
  },
  themeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    gap: SPACING.md,
  },
  themeOptionText: {
    flex: 1,
    fontSize: TYPOGRAPHY.fontSize.base,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.base,
  },
  settingIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
  },
  settingDescription: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    marginTop: 2,
  },
  divider: {
    height: 1,
    marginHorizontal: SPACING.base,
  },
  branding: {
    alignItems: 'center',
    paddingVertical: SPACING['2xl'],
    marginTop: SPACING.lg,
  },
  logo: {
    width: 64,
    height: 64,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  brandName: {
    fontSize: TYPOGRAPHY.fontSize.xl,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    marginBottom: SPACING.xs,
  },
  brandSubtitle: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    textAlign: 'center',
    paddingHorizontal: SPACING.xl,
  },
});
