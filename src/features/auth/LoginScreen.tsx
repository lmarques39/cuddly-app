import { useTranslation } from 'react-i18next';
import React, { useState } from 'react';
import { Image, ImageSourcePropType, Pressable, Text, View } from 'react-native';
import { PasswordField } from '../../components/PasswordField';
import { TextField } from '../../components/TextField';
import { fontFamily, spacing } from '../../theme/tokens';
import { createStyles } from '../../theme/ThemeProvider';
import { AuthError, AuthLabel, AuthLayout } from './AuthLayout';
import { useGoogleSignIn } from './useGoogleSignIn';

const USER_ICON = require('../../../assets/design/field_user.png');
const PASSWORD_ICON = require('../../../assets/design/field_password.png');
const SIGN_IN_ICON = require('../../../assets/design/auth_sign_in.png');
const CREATE_ACCOUNT_ICON = require('../../../assets/design/auth_create_account.png');
const GOOGLE_ICON = require('../../../assets/design/google.png');

type Props = {
  onLogin: (email: string, password: string) => void;
  onContinueWithGoogle: (idToken: string) => void;
  onCreateAccount: () => void;
  onForgotPassword: () => void;
  error?: string | null;
};

/** A hand-drawn round button with its label on top — "Entrar" / "Criar conta". */
function RoundAction({ label, icon, size, onPress }: { label: string; icon: ImageSourcePropType; size: { width: number; height: number }; onPress: () => void }) {
  const styles = useStyles();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.roundAction, pressed && styles.pressed]}>
      <Text style={styles.roundLabel}>{label}</Text>
      <Image source={icon} style={size} accessibilityIgnoresInvertColors />
    </Pressable>
  );
}

/** Figma "Pagina Inicial" (#114). */
export function LoginScreen({ onLogin, onContinueWithGoogle, onCreateAccount, onForgotPassword, error }: Props) {
  const { t } = useTranslation();
  const styles = useStyles();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const google = useGoogleSignIn(onContinueWithGoogle);
  const shownError = error ?? google.error;

  return (
    <AuthLayout logo="large" bottomArt>
      {shownError && <AuthError message={shownError} />}

      <View style={styles.fields}>
        <View>
          <AuthLabel centered>{t('auth.email')}</AuthLabel>
          <TextField
            value={email}
            onChangeText={setEmail}
            placeholder={t('auth.emailPlaceholder')}
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            accessibilityLabel={t('auth.email')}
            icon={USER_ICON}
            iconStyle={styles.userIcon}
          />
        </View>
        <View>
          <AuthLabel centered>{t('auth.password')}</AuthLabel>
          <PasswordField
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
            accessibilityLabel={t('auth.password')}
            icon={PASSWORD_ICON}
            iconStyle={styles.passwordIcon}
            containerStyle={{ marginTop: 0 }}
          />
        </View>
      </View>

      <View style={styles.actions}>
        <RoundAction label={t('auth.login.signIn')} icon={SIGN_IN_ICON} size={{ width: 84, height: 84 }} onPress={() => onLogin(email, password)} />
        <RoundAction label={t('auth.login.createAccount')} icon={CREATE_ACCOUNT_ICON} size={{ width: 84, height: 82 }} onPress={onCreateAccount} />
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('auth.login.google')}
        onPress={google.start}
        disabled={!google.available}
        hitSlop={8}
        style={({ pressed }) => [styles.google, !google.available && styles.disabled, pressed && styles.pressed]}
      >
        <Image source={GOOGLE_ICON} style={styles.googleIcon} accessibilityIgnoresInvertColors />
      </Pressable>

      <Pressable accessibilityRole="button" onPress={onForgotPassword} style={({ pressed }) => [styles.forgot, pressed && styles.pressed]}>
        <Text style={styles.forgotLabel}>{t('auth.login.forgotPassword')}</Text>
      </Pressable>
    </AuthLayout>
  );
}

// Gaps follow the Figma frame (402×874): fields 333pt wide, the round
// buttons 33pt under them, Google 60pt lower, then the pill 37pt below.
const useStyles = createStyles((colors) => ({
  fields: { marginHorizontal: 11, gap: 13 },
  userIcon: { width: 35, height: 35 },
  passwordIcon: { width: 33, height: 33 },
  actions: { flexDirection: 'row', justifyContent: 'center', gap: 51, marginTop: 20 },
  roundAction: { alignItems: 'center', gap: 2 },
  roundLabel: { fontFamily: fontFamily.bodyBold, fontSize: 15, color: colors.ink },
  google: { alignSelf: 'center', marginTop: 44 },
  googleIcon: { width: 51, height: 51 },
  forgot: {
    alignSelf: 'center',
    marginTop: 21,
    minHeight: 35,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
    borderRadius: 39,
    borderWidth: 0.5,
    borderColor: colors.fieldOutline,
    backgroundColor: colors.pillBg,
    boxShadow: colors.pillShadow,
  },
  forgotLabel: { fontFamily: fontFamily.bodyBold, fontSize: 15, color: colors.ink },
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.4 },
}));
