import React from 'react';
import { Image, ImageSourcePropType, ImageStyle, StyleProp, TextInput, TextInputProps, View, ViewStyle } from 'react-native';
import { fontFamily, spacing } from '../theme/tokens';
import { createStyles, useTheme } from '../theme/ThemeProvider';

type Props = TextInputProps & {
  /** A hand-drawn icon inside the field, on the left (Figma login fields). */
  icon?: ImageSourcePropType;
  iconStyle?: StyleProp<ImageStyle>;
  /** Something after the text — PasswordField's show/hide toggle. */
  right?: React.ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
  /** The inner TextInput — e.g. to focus it when a value is missing. */
  ref?: React.Ref<TextInput>;
};

/** The Figma text field (#114): a rounded pill with a thin outline and a soft inner shadow. */
export function TextField({ icon, iconStyle, right, containerStyle, style, ref, ...input }: Props) {
  const { colors } = useTheme();
  const styles = useStyles();
  return (
    <View style={[styles.field, containerStyle]}>
      {icon && <Image source={icon} style={iconStyle} accessibilityIgnoresInvertColors />}
      <TextInput ref={ref} placeholderTextColor={colors.inkMuted} style={[styles.input, style]} {...input} />
      {right}
    </View>
  );
}

const useStyles = createStyles((colors) => ({
  field: {
    minHeight: 49,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: 25,
    borderWidth: 0.5,
    borderColor: colors.fieldOutline,
    backgroundColor: colors.fieldBg,
    boxShadow: colors.fieldInnerShadow,
  },
  input: { flex: 1, paddingVertical: 10, fontFamily: fontFamily.bodyMedium, fontSize: 16, color: colors.ink },
}));
