import { useTranslation } from 'react-i18next';
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { BigButton } from '../../components/BigButton';
import { TextField } from '../../components/TextField';
import { fontFamily, spacing } from '../../theme/tokens';
import { createStyles, useTheme } from '../../theme/ThemeProvider';

type Props = {
  onInvite: (email: string) => Promise<void>;
};

/**
 * Just the "convidar" form (email + button) — deliberately not the whole
 * Cuidadores screen. #54 replaces CuidadoresScreen's placeholder with the
 * real member/invite list and embeds this alongside it.
 */
export function InviteCaregiverForm({ onInvite }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useStyles();
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = email.trim().length > 0 && !sending;

  const handleInvite = async () => {
    if (!canSubmit) return;
    setSending(true);
    setError(null);
    try {
      await onInvite(email.trim());
      setSent(true);
      setEmail('');
    } catch {
      setError(t('caregivers.inviteFailed'));
    } finally {
      setSending(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{t('caregivers.emailLabel')}</Text>
      <TextField
        value={email}
        onChangeText={(text) => {
          setEmail(text);
          setSent(false);
        }}
        placeholder={t('caregivers.emailPlaceholder')}
        accessibilityLabel={t('caregivers.emailLabel')}
        autoCapitalize="none"
        keyboardType="email-address"
      />

      {error && <Text style={styles.errorText}>{error}</Text>}
      {sent && <Text style={styles.successText}>{t('caregivers.sent')}</Text>}

      <BigButton
        label={sending ? t('caregivers.inviting') : t('caregivers.invite')}
        background={colors.go}
        foreground={colors.goInk}
        onPress={handleInvite}
        disabled={!canSubmit}
        style={styles.button}
        labelStyle={styles.buttonLabel}
      />
    </View>
  );
}

const useStyles = createStyles((colors, type) => ({
  container: { gap: spacing.sm },
  label: { fontFamily: fontFamily.bodyBold, fontSize: 15, color: colors.ink },
  button: { alignSelf: 'center', minWidth: 251, minHeight: 47 },
  buttonLabel: { fontSize: 20 },
  errorText: { fontFamily: fontFamily.bodyMedium, fontSize: 13, color: colors.errorInk },
  successText: { fontFamily: fontFamily.bodyMedium, fontSize: 13, color: colors.ink },
}));
