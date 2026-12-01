import { useTranslation } from 'react-i18next';
import React, { useState } from 'react';
import { ActivityIndicator, Linking, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { KeyboardAvoidingScreen } from '../../components/KeyboardAvoidingScreen';
import { ListCard, ListRow } from '../../components/SettingsUI';
import { PasswordField } from '../../components/PasswordField';
import { auth } from '../../services/firebase';
import { fontFamily, radii, spacing } from '../../theme/tokens';
import { createStyles, useTheme } from '../../theme/ThemeProvider';
import { confirmDestructive } from '../../utils/confirm';
import { useCuidadores } from '../caregivers/useCuidadores';
import { AccountDeletionError, deleteMyAccount, usesPassword } from './deleteAccount';
import { ExportFormat, exportMyData } from './exportData';
import { ScreenHeader } from '../../components/ScreenHeader';

// Public pages in docs/ (#92) — served once GitHub Pages is switched on for the repo.
export const PRIVACY_POLICY_URL = 'https://lmarques39.github.io/cuddly-app/privacidade.html';

/**
 * Data export (#67) and immediate account deletion (#68, #69). The full
 * privacy policy lives on the website (#92) rather than inside the app, so
 * there's one copy to keep up to date.
 */
export function PrivacidadeScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useStyles();
  const [exporting, setExporting] = useState<ExportFormat | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  const exportData = async (format: ExportFormat) => {
    setExporting(format);
    setExportError(null);
    try {
      await exportMyData(format);
    } catch (e) {
      setExportError(e instanceof Error ? e.message : t('privacy.exportFailed'));
    } finally {
      setExporting(null);
    }
  };

  const { members } = useCuidadores();
  const uid = auth.currentUser?.uid;
  const otherMembers = members.filter((m) => m.id !== uid).length;
  const needsPassword = auth.currentUser ? usesPassword(auth.currentUser) : false;

  const [confirmingDeletion, setConfirmingDeletion] = useState(false);
  const [password, setPassword] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const cancelDeletion = () => {
    setConfirmingDeletion(false);
    setPassword('');
    setDeleteError(null);
  };

  const deleteAccount = async () => {
    const confirmed = await confirmDestructive(
      t('privacy.deleteTitle'),
      otherMembers > 0 ? t('privacy.confirmShared') : t('privacy.confirmAlone'),
      t('common.delete')
    );
    if (!confirmed) return;

    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteMyAccount(needsPassword ? password : undefined);
      // Success signs the user out — App.tsx swaps this screen for the login flow.
    } catch (e) {
      setDeleteError(
        e instanceof AccountDeletionError ? e.message : t('privacy.deleteFailed')
      );
      setDeleting(false);
    }
  };

  const exportButton = (format: ExportFormat, label: string) => (
    <Pressable
      key={format}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: exporting != null, busy: exporting === format }}
      disabled={exporting != null}
      onPress={() => exportData(format)}
      style={({ pressed }) => [styles.exportButton, pressed && { opacity: 0.85 }]}
    >
      {exporting === format ? <ActivityIndicator color={colors.ink} /> : <Text style={styles.exportLabel}>{label}</Text>}
    </Pressable>
  );

  const deleteBody = otherMembers > 0 ? t('privacy.deleteBodyShared', { count: otherMembers }) : t('privacy.deleteBodyAlone');

  return (
    <KeyboardAvoidingScreen style={styles.screen} edges={[]}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <ScreenHeader title={t('privacy.title')} inset={23} />

        <View style={styles.notice}>
          <Text style={styles.noticeTitle}>{t('privacy.noticeTitle')}</Text>
          <Text style={styles.noticeBody}>{t('privacy.intro')}</Text>
        </View>

        <ListCard>
          <ListRow title={t('privacy.exportTitle')} detail={t('privacy.exportBody')}>
            <View style={styles.exportRow}>
              {exportButton('json', t('privacy.exportJson'))}
              {exportButton('csv', t('privacy.exportCsv'))}
            </View>
            {exportError && <Text style={styles.error}>{exportError}</Text>}
          </ListRow>
          <ListRow title={t('privacy.readPolicy')} accessibilityRole="link" onPress={() => Linking.openURL(PRIVACY_POLICY_URL)} />
          {/* The OS settings page for Cuddly — there's no such page on the web. */}
          {Platform.OS !== 'web' && (
            <ListRow title={t('privacy.permissions')} detail={t('privacy.permissionsDetail')} onPress={() => Linking.openSettings()} />
          )}
        </ListCard>

        <View style={styles.danger}>
          {confirmingDeletion ? (
            <>
              <Text style={styles.dangerTitle}>{t('privacy.deleteAccountAndData')}</Text>
              <Text style={styles.dangerBody}>{deleteBody}</Text>
              {needsPassword && (
                <View>
                  <Text style={styles.dangerBody}>{t('privacy.typePassword')}</Text>
                  <PasswordField value={password} onChangeText={setPassword} placeholder={t('auth.password')} />
                </View>
              )}
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: deleting, busy: deleting }}
                disabled={deleting}
                onPress={deleteAccount}
                style={styles.deleteButton}
              >
                {deleting ? <ActivityIndicator color={colors.paper} /> : <Text style={styles.deleteLabel}>{t('privacy.deletePermanently')}</Text>}
              </Pressable>
              {!deleting && (
                <Pressable accessibilityRole="button" onPress={cancelDeletion} hitSlop={8} style={styles.cancel}>
                  <Text style={styles.cancelLabel}>{t('common.cancel')}</Text>
                </Pressable>
              )}
            </>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('privacy.deleteAccountAndData')}
              accessibilityHint={deleteBody}
              onPress={() => setConfirmingDeletion(true)}
              style={({ pressed }) => pressed && { opacity: 0.85 }}
            >
              <Text style={styles.dangerTitle}>{t('privacy.deleteAccountAndData')}</Text>
              <Text style={styles.dangerBody}>{deleteBody}</Text>
            </Pressable>
          )}
          {deleteError && <Text style={styles.error}>{deleteError}</Text>}
        </View>
      </ScrollView>
    </KeyboardAvoidingScreen>
  );
}

// Figma "Privacidade e dados" (#114): the purple-outlined promise, the
// panel of rows, and the pink "Eliminar conta e dados" card.
const useStyles = createStyles((colors) => ({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { paddingHorizontal: 23, paddingBottom: spacing.xl, gap: 30 },
  notice: {
    gap: 4,
    paddingVertical: spacing.md,
    paddingHorizontal: 18,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
    boxShadow: colors.cardInnerShadow,
  },
  noticeTitle: { fontFamily: fontFamily.bodyExtraBold, fontSize: 15, color: colors.primary },
  noticeBody: { fontFamily: fontFamily.bodyBold, fontSize: 13, color: colors.ink },
  exportRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  exportButton: {
    flexGrow: 1,
    minHeight: 44,
    paddingHorizontal: spacing.md,
    borderRadius: radii.button,
    borderWidth: 1,
    borderColor: colors.choiceOutline,
    backgroundColor: colors.surface,
    boxShadow: colors.buttonShadow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exportLabel: { fontFamily: fontFamily.bodyExtraBold, fontSize: 14, color: colors.ink },
  error: { fontFamily: fontFamily.bodyMedium, fontSize: 12.5, color: colors.errorInk },
  danger: {
    gap: spacing.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: 18,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: colors.dangerOutline,
    backgroundColor: colors.dangerBg,
  },
  dangerTitle: { fontFamily: fontFamily.bodyExtraBold, fontSize: 15, color: colors.ink },
  dangerBody: { fontFamily: fontFamily.bodyMedium, fontSize: 14, color: colors.ink },
  deleteButton: {
    minHeight: 47,
    borderRadius: radii.button,
    backgroundColor: colors.errorInk,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xs,
  },
  cancel: { alignSelf: 'center' },
  cancelLabel: { fontFamily: fontFamily.bodyBold, fontSize: 13, color: colors.ink },
  // white on errorInk (#9A3624): 7.9:1
  deleteLabel: { fontFamily: fontFamily.bodyExtraBold, fontSize: 16, color: colors.paper },
}));
