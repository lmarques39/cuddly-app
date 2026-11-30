/**
 * Design tokens matched to the Cuddly moodboard (see project proposal artifact).
 * Spacing/radii/fonts are plain constants; colours come in a light and a dark
 * palette — screens read the active one through useTheme()/createStyles()
 * (ThemeProvider.tsx), never import a palette directly.
 */

// One pastel per tracking domain — black ink text throughout, matching the
// wireframe convention (fill carries the meaning, not text colour). The same
// in both themes: pastel chips with dark ink read fine on a dark ground too.
export const domainColors = {
  contractions: { bg: '#F2B84B', ink: '#1C1712' },
  breastfeeding: { bg: '#B7A3E0', ink: '#1C1712' },
  bottle: { bg: '#F6D888', ink: '#1C1712' },
  pumping: { bg: '#93C1E6', ink: '#1C1712' },
  diapers: { bg: '#EFA9BE', ink: '#1C1712' },
  sleep: { bg: '#C9A6D6', ink: '#1C1712' },
  foods: { bg: '#A9D4A0', ink: '#1C1712' },
} as const;

// Final Figma pass (2026-11-30, read straight from the Figma file): white
// ground under a hand-drawn doodle header (components/HeaderArt), soft grey
// outlined cards with an inner shadow, rounded-rectangle buttons with a drop
// shadow, Nunito throughout.
export const lightColors = {
  paper: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceSunken: '#F0E9D8',
  ink: '#1C1712',
  inkSecondary: '#6B6558',
  // 4.75:1 on white — placeholders must pass WCAG 1.4.3 too (was #948C7C, 3.3:1)
  inkMuted: '#7A7264',
  // Solid-reading (not a faint hairline) — every text input/toggle pill
  // in the wireframe has a visible ink outline, not a barely-there divider.
  border: 'rgba(28,23,18,0.55)',
  borderStrong: 'rgba(28,23,18,0.75)',
  // solid (non-alpha) ink border used on every card/button/input — the
  // wireframe's signature outline. Kept separate from `border` (which
  // stays a soft rgba hairline for subtler dividers).
  inkBorder: '#1C1712',

  primary: '#6B4E9C',
  primaryInk: '#FFFFFF',
  accent: '#4F8A3F',
  tertiary: '#D9724A',
  cream: '#F6D888', creamInk: '#1C1712',
  action: '#7FC993', actionInk: '#1C1712',
  coral: '#E0836F', coralBg: '#F8DAD2',
  cardBorder: '#1C1712',

  // Figma Dashboard (#114)
  cardOutline: '#757575',
  cardInnerShadow: 'inset 5px 4px 4px 0px rgba(0,0,0,0.25)',
  buttonOutline: '#E0DAEA',
  buttonShadow: '0px 7px 4px 0px rgba(0,0,0,0.15)',
  banner: '#FFF1C2',
  bannerOutline: '#CCC2DC',
  bannerShadow: '0px 7px 4px 0px rgba(0,0,0,0.25)',
  // #34C759 at 60% on white, as the Figma "Iniciar contração" button draws it
  go: '#85DD9B', goInk: '#000000',
  bullet: '#EFB8C8',

  // Figma Pagina Inicial / registo (#114)
  fieldBg: 'rgba(255,255,255,0.8)',
  fieldOutline: '#000000',
  fieldInnerShadow: 'inset 0px 4px 4px 0px rgba(0,0,0,0.25)',
  choiceOutline: '#CECED1',
  /** "Concluir" / "Confirmar" — the paler green of the sign-up frames */
  goSoft: '#D4F3DC',
  pillBg: '#F5F5F5',
  pillShadow: '0px 4px 4px 0px rgba(0,0,0,0.25)',
  // Figma Inicio-pós parto baby card: #AEAEB2 outline at 30%
  softCardOutline: '#E7E7E8',
  // WCAG 2.1 (1.4.3 / 1.4.11): the Figma pink (#E8899A) is only 2.2:1 on the
  // banner, and coral text 2.1:1 on its pale ground — darker versions here.
  backArrow: '#C2455E',
  errorInk: '#9A3624',
  // Figma tracker frames (#114): the pale-blue status panel (#DAE6F2 at 60%),
  // the pink "start" (#FAE1FA at 60%), the red "Terminar" (#FCB3AD at 60%)
  // and the 5-1-1 alert (#F9DEDC). The pastel buttons keep dark ink in
  // both themes, like the domain colours.
  statusBg: '#E9F0F7',
  statusShadow: '0px 1px 2px 0px rgba(0,0,0,0.18), 0px 2px 6px 2px rgba(0,0,0,0.09)',
  startBg: '#FCEDFC',
  stopBg: '#FDD1CE',
  alertBg: '#F9DEDC',
  softCardShadow: '0px 7px 4px 0px rgba(0,0,0,0.08)',
  // Figma Histórico / Privacidade (#114): the picked half of "Linha do tempo |
  // Tendências" (#958CA5-ish, ink 5.8:1), the pink "Eliminar conta" card
  // and its darker outline.
  segmentBg: '#9790A8',
  dangerBg: '#FCC9D6',
  dangerOutline: '#C2455E',

  domain: domainColors,
};

export type Palette = typeof lightColors;

// Dark theme (#117) — provisional until the final Figma palette (#114). Same
// keys as lightColors; the ink outlines turn light so the doodle look survives.
export const darkColors: Palette = {
  paper: '#171512',
  surface: '#221F1B',
  surfaceSunken: '#2C2823',
  ink: '#F3EDE2',
  inkSecondary: '#C2BAAB',
  inkMuted: '#8F8777',
  border: 'rgba(243,237,226,0.45)',
  borderStrong: 'rgba(243,237,226,0.65)',
  inkBorder: '#D9D0C1',

  primary: '#B9A0E6',
  primaryInk: '#171512',
  accent: '#7FBF6E',
  tertiary: '#E8916B',
  cream: '#F6D888', creamInk: '#1C1712',
  action: '#7FC993', actionInk: '#1C1712',
  coral: '#EE9A87', coralBg: '#4A2A23',
  cardBorder: '#D9D0C1',

  cardOutline: '#8F8777',
  cardInnerShadow: 'inset 5px 4px 4px 0px rgba(0,0,0,0.45)',
  buttonOutline: '#4A4453',
  buttonShadow: '0px 7px 4px 0px rgba(0,0,0,0.35)',
  banner: '#3A3322',
  bannerOutline: '#5A5168',
  bannerShadow: '0px 7px 4px 0px rgba(0,0,0,0.45)',
  go: '#85DD9B', goInk: '#000000',
  bullet: '#EFB8C8',

  fieldBg: '#221F1B',
  fieldOutline: '#D9D0C1',
  fieldInnerShadow: 'inset 0px 4px 4px 0px rgba(0,0,0,0.5)',
  choiceOutline: '#4A4453',
  goSoft: '#A6E3B5',
  pillBg: '#2C2823',
  pillShadow: '0px 4px 4px 0px rgba(0,0,0,0.45)',
  softCardOutline: '#3A3530',
  backArrow: '#E8899A',
  errorInk: '#EE9A87',
  statusBg: '#26303A',
  statusShadow: '0px 1px 2px 0px rgba(0,0,0,0.4), 0px 2px 6px 2px rgba(0,0,0,0.25)',
  startBg: '#FCEDFC',
  stopBg: '#FDD1CE',
  alertBg: '#4A2A23',
  softCardShadow: '0px 7px 4px 0px rgba(0,0,0,0.3)',
  segmentBg: '#5A5168',
  dangerBg: '#4A2A33',
  dangerOutline: '#E8899A',

  domain: domainColors,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
} as const;

export const radii = {
  sm: 10,
  md: 16,
  lg: 22,
  /** Figma buttons and the name banner */
  button: 15,
  /** Figma cards */
  card: 30,
  pill: 999,
} as const;

// tap targets stay large: this app is mostly used one-handed, half asleep
export const touchTarget = {
  minHeight: 56,
};

// Nunito everywhere, as in the Figma (#114) — loaded in App.tsx.
export const fontFamily = {
  display: 'Nunito_800ExtraBold',
  displayMedium: 'Nunito_700Bold',
  body: 'Nunito_400Regular',
  bodyMedium: 'Nunito_600SemiBold',
  bodyBold: 'Nunito_700Bold',
  bodyExtraBold: 'Nunito_800ExtraBold',
} as const;

/** Text styles for a palette — colour comes from the active theme (see ThemeProvider). */
export function makeType(c: Palette) {
  return {
    h1: { fontFamily: fontFamily.display, fontSize: 28, color: c.ink },
    h2: { fontFamily: fontFamily.display, fontSize: 20, color: c.ink },
    body: { fontFamily: fontFamily.body, fontSize: 15, color: c.ink },
    caption: { fontFamily: fontFamily.body, fontSize: 12.5, color: c.inkSecondary },
    data: { fontFamily: fontFamily.bodyBold, fontSize: 22, color: c.ink },
  } as const;
}

export type Typography = ReturnType<typeof makeType>;
