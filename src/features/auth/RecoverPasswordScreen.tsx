import { useTranslation } from 'react-i18next';
import React, { useState } from 'react';
import { View } from 'react-native';
import { BigButton } from '../../components/BigButton';
import { TextField } from '../../components/TextField';
import { createStyles, useTheme } from '../../theme/ThemeProvider';
import { AuthError, AuthLabel, AuthLayout, AuthTitle } from './AuthLayout';

type Props = {
  onSend: (email: string) => Promise<void>;
  onBack: () => void;
  error?: string | null;
};

// Firebase can only email a reset link — it can't accept a new password
// directly here, that would mean anyone who knows an email address could
// "recover" someone else's account. Deliberately simpler than the Figma
// frame for this reason (see #5's discussion).
export function RecoverPasswordScreen({ onSend, onBack, error }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useStyles();
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const canSubmit = email.trim().length > 0 && !sending;

  const handleSend = async () => {
    if (!canSubmit) return;
    setSending(true);
    try {
      await onSend(email.trim());
      setSent(true);
    } finally {
      setSending(false);
    }
  };

  return (
    <AuthLayout
      onBack={onBack}
      footer={
        !sent && (
          <BigButton
            label={sending ? t('auth.recover.sending') : t('auth.recover.send')}
            background={colors.goSoft}
            foreground={colors.goInk}
            onPress={handleSend}
            disabled={!canSubmit}
            style={styles.mainButton}
            labelStyle={styles.mainButtonLabel}
          />
        )
      }
    >
      <AuthTitle title={t('auth.recover.title')} subtitle={sent ? t('auth.recover.sent') : t('auth.recover.intro')} />

      {!sent && (
        <>
          {error && <AuthError message={error} />}
          <View>
            <AuthLabel>{t('auth.email')}</AuthLabel>
            <TextField
              value={email}
              onChangeText={setEmail}
              placeholder={t('auth.emailPlaceholder')}
              accessibilityLabel={t('auth.email')}
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
            />
          </View>
        </>
      )}
    </AuthLayout>
  );
}

const useStyles = createStyles(() => ({
  mainButton: { width: 251, minHeight: 47 },
  mainButtonLabel: { fontSize: 22 },
}));
