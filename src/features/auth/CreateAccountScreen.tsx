import { useTranslation } from 'react-i18next';
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { BigButton } from '../../components/BigButton';
import { PasswordField } from '../../components/PasswordField';
import { TextField } from '../../components/TextField';
import { fontFamily, spacing } from '../../theme/tokens';
import { createStyles, useTheme } from '../../theme/ThemeProvider';
import { AuthError, AuthLabel, AuthLayout, AuthTitle } from './AuthLayout';

type Props = {
  onCreateAccount: (email: string, password: string) => void;
  onBack: () => void;
  error?: string | null;
};

export function CreateAccountScreen({ onCreateAccount, onBack, error }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useStyles();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const passwordTooShort = password.length > 0 && password.length < 6;
  const passwordsMatch = password.length > 0 && password === confirmPassword;
  const canSubmit = email.trim().length > 0 && password.length >= 6 && passwordsMatch;

  return (
    <AuthLayout
      onBack={onBack}
      footer={
        <BigButton
          label={t('auth.create.title')}
          background={colors.goSoft}
          foreground={colors.goInk}
          onPress={() => canSubmit && onCreateAccount(email.trim(), password)}
          disabled={!canSubmit}
          style={styles.mainButton}
          labelStyle={styles.mainButtonLabel}
        />
      }
    >
      <AuthTitle title={t('auth.create.title')} subtitle={t('auth.create.subtitle')} />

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

      <View>
        <AuthLabel>{t('auth.password')}</AuthLabel>
        <PasswordField value={password} onChangeText={setPassword} placeholder={t('auth.create.passwordPlaceholder')} accessibilityLabel={t('auth.password')} containerStyle={{ marginTop: 0 }} />
        {passwordTooShort && <Text style={styles.mismatchText}>{t('auth.create.passwordTooShort')}</Text>}
      </View>

      <View>
        <AuthLabel>{t('auth.create.confirm')}</AuthLabel>
        <PasswordField value={confirmPassword} onChangeText={setConfirmPassword} placeholder={t('auth.create.confirmPlaceholder')} accessibilityLabel={t('auth.create.confirm')} containerStyle={{ marginTop: 0 }} />
        {password.length > 0 && confirmPassword.length > 0 && !passwordsMatch && (
          <Text style={styles.mismatchText}>{t('auth.create.mismatch')}</Text>
        )}
      </View>
    </AuthLayout>
  );
}

const useStyles = createStyles((colors) => ({
  mainButton: { width: 251, minHeight: 47 },
  mainButtonLabel: { fontSize: 22 },
  mismatchText: { marginTop: spacing.xs, fontFamily: fontFamily.body, fontSize: 12, color: colors.errorInk },
}));
