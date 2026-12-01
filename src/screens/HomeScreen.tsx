import { appointmentDisplayTitle } from '../features/appointments/appointmentTypes';
import { useTranslation } from 'react-i18next';
import i18n, { currentLocale } from '../i18n';
import { useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import React, { useMemo } from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { BigButton } from '../components/BigButton';
import { Card } from '../components/Card';
import { ScreenHeader } from '../components/ScreenHeader';
import { QuickLogTiles } from '../components/QuickLogTiles';
import { useAppointments } from '../features/appointments/useAppointments';
import { useBottle } from '../features/bottle/useBottle';
import { useBreastfeeding } from '../features/breastfeeding/useBreastfeeding';
import { useContractions } from '../features/contractions/useContractions';
import { useDiapers } from '../features/diapers/useDiapers';
import { useBabyProfile } from '../features/profile/useBabyProfile';
import { useCurrentMember } from '../features/profile/useCurrentMember';
import { RootTabParamList } from '../navigation/types';
import { fontFamily, radii, spacing } from '../theme/tokens';
import { createStyles, useTheme } from '../theme/ThemeProvider';
import { Appointment, BabyProfile, BreastSide, ContractionEntry } from '../types/records';
import { entryDurationMs } from '../utils/sessionTime';
import { formatClock, formatDurationShort, formatSince } from '../utils/time';
import { useNow } from '../utils/useNow';

const CAMERA = require('../../assets/design/camera_circle.png');
const TIMER_ICON = require('../../assets/design/contraction_timer.png');
const ARROW = require('../../assets/design/arrow_right.png');

type Nav = BottomTabNavigationProp<RootTabParamList, 'Início'>;

type LatestEntry = { label: string; at: number };

const MS_PER_WEEK = 7 * 24 * 60 * 60 * 1000;

function weeksLeft(dueDate: number, now: number): number {
  return Math.max(0, Math.ceil((dueDate - now) / MS_PER_WEEK));
}

function pregnancyWeek(dueDate: number, now: number): number {
  return Math.min(42, Math.max(1, 40 - weeksLeft(dueDate, now)));
}

function formatDate(epochMs: number): string {
  return new Date(epochMs).toLocaleDateString(currentLocale(), { day: '2-digit', month: 'short', year: 'numeric' });
}

/** "21 jul 2026" — the baby card's birth date, as the Figma writes it ("12 mai 2026"). */
function formatLongDate(epochMs: number): string {
  // The month on its own: some engines spell pt-PT "day month year" with a numeric month.
  const date = new Date(epochMs);
  const month = date.toLocaleDateString(currentLocale(), { month: 'short' }).replace('.', '');
  return `${date.getDate()} ${month} ${date.getFullYear()}`;
}

function formatDayAndTime(epochMs: number): string {
  return new Date(epochMs).toLocaleString(currentLocale(), { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}

/** Today's entries just show the time; older ones the day as well. */
function formatWhen(epochMs: number, now: number): string {
  return new Date(epochMs).toDateString() === new Date(now).toDateString() ? formatClock(epochMs) : formatDayAndTime(epochMs);
}

/** The Dashboard's stopwatch always shows hours too — "00:00:00". */
function formatStopwatch(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${pad(Math.floor(total / 3600))}:${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`;
}

function babyAge(birthDate: number): string {
  const days = Math.floor((Date.now() - birthDate) / (24 * 60 * 60 * 1000));
  if (days < 14) return i18n.t('age.days', { count: days });
  const weeks = Math.floor(days / 7);
  if (weeks < 12) return i18n.t('age.weeks', { count: weeks });
  return i18n.t('age.months', { count: Math.floor(days / 30) });
}

/** "4m 2s" — the Figma's Idade box. */
function babyAgeShort(birthDate: number): string {
  const days = Math.max(0, Math.floor((Date.now() - birthDate) / (24 * 60 * 60 * 1000)));
  const months = Math.floor(days / 30.44);
  if (months > 0) return i18n.t('age.short', { months, weeks: Math.floor((days - months * 30.44) / 7) });
  if (days >= 7) return i18n.t('age.shortWeeks', { weeks: Math.floor(days / 7), days: days % 7 });
  return i18n.t('age.shortDays', { days });
}

function formatNumber(value: number): string {
  return value.toLocaleString(currentLocale(), { maximumFractionDigits: 1 });
}

function Bullet({ text }: { text: string }) {
  const styles = useStyles();
  return (
    <View style={styles.bulletRow}>
      <View style={styles.bulletDot} />
      <Text style={styles.bulletText} numberOfLines={1}>
        {text}
      </Text>
    </View>
  );
}

/** Figma "Dashboard" (#114) — Início while pregnant. */
function PregnancyDashboard({
  dueDate,
  upcoming,
  contractions,
  runningSince,
  onStart,
  onStop,
  now,
  onOpenBabyProfile,
  onOpenAppointments,
  onOpenContractions,
}: {
  dueDate: number | undefined;
  upcoming: Appointment[];
  contractions: ContractionEntry[];
  runningSince: number | null;
  onStart: () => void;
  onStop: () => void;
  now: number;
  onOpenBabyProfile: () => void;
  onOpenAppointments: () => void;
  onOpenContractions: () => void;
}) {
  const { t } = useTranslation();
  const { colors, type } = useTheme();
  const styles = useStyles();
  const running = runningSince != null;
  const tick = useNow(1000, running);
  const elapsed = running ? tick - runningSince : 0;

  return (
    <>
      <Pressable accessibilityRole="button" onPress={onOpenBabyProfile} style={({ pressed }) => pressed && styles.pressed}>
        <Card style={styles.pregnancyCard}>
          <View style={styles.pregnancyText}>
            <Text style={styles.cardTitle}>{t('home.weeksLeftQuestion')}</Text>
            <View>
              <Text style={styles.bigValue}>{dueDate ? t('home.weeksLeft', { count: weeksLeft(dueDate, now) }) : '—'}</Text>
              <Text style={type.caption}>
                {dueDate ? t('home.week', { week: pregnancyWeek(dueDate, now) }) : t('home.setDueDate')}
              </Text>
            </View>
            <Text style={styles.cardTitle}>
              {t('home.dueDate')} <Text style={styles.cardValue}>{dueDate ? formatDate(dueDate) : '—'}</Text>
            </Text>
          </View>
          <View style={styles.photo}>
            <Image source={CAMERA} style={styles.cameraImage} accessibilityIgnoresInvertColors />
            <Text style={styles.photoHint}>{t('home.ultrasoundHint')}</Text>
          </View>
        </Card>
      </Pressable>

      <BigButton
        label={running ? t('contractions.stop') : t('contractions.start')}
        background={colors.go}
        foreground={colors.goInk}
        onPress={running ? onStop : onStart}
        style={styles.contractionButton}
        labelStyle={styles.contractionButtonLabel}
      />

      <View style={styles.timerRow} accessibilityLabel={t('trackers.currentDuration')}>
        <Image source={TIMER_ICON} style={styles.timerIcon} accessibilityIgnoresInvertColors />
        <Text style={styles.timerText}>{formatStopwatch(elapsed)}</Text>
      </View>

      <Card style={styles.listCard}>
        <Pressable accessibilityRole="button" onPress={onOpenAppointments} style={({ pressed }) => [styles.listSection, pressed && styles.pressed]}>
          <Text style={styles.cardTitle}>{t('home.nextAppointmentTitle')}</Text>
          {upcoming.length === 0 ? (
            <Bullet text={t('home.noAppointments')} />
          ) : (
            upcoming.slice(0, 2).map((a) => <Bullet key={a.id} text={`${appointmentDisplayTitle(a)} · ${formatDayAndTime(a.scheduledAt)}`} />)
          )}
        </Pressable>
        <Pressable accessibilityRole="button" onPress={onOpenContractions} style={({ pressed }) => [styles.listSection, pressed && styles.pressed]}>
          <Text style={styles.cardTitle}>{t('home.contractionHistory')}</Text>
          {contractions.length === 0 ? (
            <Bullet text={t('home.noContractions')} />
          ) : (
            contractions
              .slice(0, 5)
              .map((c) => <Bullet key={c.id} text={`${formatWhen(c.startedAt, now)} · ${formatDurationShort(entryDurationMs(c))}`} />)
          )}
        </Pressable>
      </Card>
    </>
  );
}

/** Figma "Inicio-pós parto" (#114) — Início once the baby is born. */
function PostpartumHome({
  profile,
  firstName,
  upcoming,
  latest,
  suggestedSide,
  onOpenBabyProfile,
  onOpenAppointments,
}: {
  profile: BabyProfile | null;
  firstName: string | undefined;
  upcoming: Appointment[];
  latest: LatestEntry[];
  suggestedSide: BreastSide;
  onOpenBabyProfile: () => void;
  onOpenAppointments: () => void;
}) {
  const { t } = useTranslation();
  const styles = useStyles();
  const birthDate = profile?.birthDate;
  const measures: { label: string; value: string | null }[] = [
    { label: t('home.weight'), value: profile?.weightKg ? `${formatNumber(profile.weightKg)} kg` : null },
    { label: t('home.height'), value: profile?.heightCm ? `${formatNumber(profile.heightCm)} cm` : null },
    { label: t('home.age'), value: birthDate ? babyAgeShort(birthDate) : null },
  ];

  return (
    <>
      <View style={styles.greeting}>
        <Text style={styles.greetingTitle}>{firstName ? t('home.hello', { name: firstName }) : t('home.helloAnon')}</Text>
        <Text style={styles.greetingSub}>{t('home.aboutBaby')}</Text>
      </View>

      <Pressable accessibilityRole="button" onPress={onOpenBabyProfile} style={({ pressed }) => [styles.babyCard, pressed && styles.pressed]}>
        <Image source={CAMERA} style={styles.babyPhoto} accessibilityIgnoresInvertColors />
        <View style={styles.babyInfo}>
          <Text style={styles.babyName} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>
            {profile?.name?.trim() || t('home.theBaby')}
          </Text>
          {birthDate ? (
            <>
              <Text style={styles.babyLine}>{babyAge(birthDate)}</Text>
              <Text style={styles.babyLine}>{t('home.bornOn', { date: formatLongDate(birthDate) })}</Text>
            </>
          ) : null}
        </View>
        <Image source={ARROW} style={styles.arrow} accessibilityIgnoresInvertColors />
      </Pressable>

      <View style={styles.measures}>
        {measures.map((m) => (
          <View key={m.label} style={styles.measure}>
            <Text style={styles.measureLabel}>{m.label}</Text>
            <View style={styles.measureBox}>
              <Text style={styles.measureValue} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
                {m.value ?? '—'}
              </Text>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.quickLog}>
        <QuickLogTiles mode="posparto" suggestedSide={suggestedSide} compact />
      </View>

      <Pressable accessibilityRole="button" onPress={onOpenAppointments} style={({ pressed }) => [styles.appointmentWrap, pressed && styles.pressed]}>
        <Card style={styles.appointmentCard}>
          <View style={[styles.listSection, { flex: 1 }]}>
            <Text style={styles.cardTitle}>{t('home.nextAppointmentTitle')}</Text>
            <Bullet text={upcoming[0] ? `${appointmentDisplayTitle(upcoming[0])} · ${formatDayAndTime(upcoming[0].scheduledAt)}` : t('home.noAppointments')} />
          </View>
          <Image source={ARROW} style={styles.arrow} accessibilityIgnoresInvertColors />
        </Card>
      </Pressable>

      <Card style={styles.latestCard}>
        <Text style={styles.cardTitle}>{t('home.latestTitle')}</Text>
        {latest.length === 0 ? (
          <Bullet text={t('home.noEntries')} />
        ) : (
          latest.map((item, index) => (
            <View key={index} style={styles.bulletRow}>
              <View style={styles.bulletDot} />
              <Text style={styles.bulletText} numberOfLines={1}>
                {item.label}
              </Text>
              <Text style={styles.latestWhen}>{formatSince(item.at)}</Text>
            </View>
          ))
        )}
      </Card>
    </>
  );
}

export function HomeScreen() {
  const { t } = useTranslation();
  const styles = useStyles();
  const navigation = useNavigation<Nav>();
  const { profile, mode } = useBabyProfile();
  const { member } = useCurrentMember();
  const firstName = member?.name?.trim().split(/\s+/)[0];
  const { entries: contractions, runningSince, start: startContraction, stop: stopContraction } = useContractions();
  const { entries: breastfeeding, suggestedSide } = useBreastfeeding();
  const { entries: bottle } = useBottle();
  const { entries: diapers } = useDiapers();
  const { appointments } = useAppointments();
  const now = useNow(60000);

  // Each of these hooks already stays live via its own Firestore
  // subscription — no refetch-on-focus needed, just derive the view.
  const latest = useMemo(() => {
    const items: LatestEntry[] = [
      contractions[0] && { label: t('home.latestContraction'), at: contractions[0].startedAt },
      breastfeeding[0] && {
        label: t('home.latestBreastfeeding', { side: t(breastfeeding[0].side === 'left' ? 'side.left' : 'side.right') }),
        at: breastfeeding[0].startedAt,
      },
      bottle[0] && { label: t('home.latestBottle', { ml: bottle[0].amountMl }), at: bottle[0].at },
      diapers[0] && { label: t('home.latestDiaper'), at: diapers[0].at },
    ].filter(Boolean) as LatestEntry[];
    return items.sort((a, b) => b.at - a.at);
  }, [contractions, breastfeeding, bottle, diapers, t]);

  const upcoming = useMemo(
    () => appointments.filter((a) => a.scheduledAt >= now).sort((a, b) => a.scheduledAt - b.scheduledAt),
    [appointments, now],
  );

  const openAppointments = () => navigation.navigate('Registar', { screen: 'MarcarConsulta', initial: false });

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <ScreenHeader title={profile?.name?.trim() || t('home.theBaby')} inset={23} />

        {mode === 'gravida' ? (
          <View>
            <PregnancyDashboard
              dueDate={profile?.dueDate}
              upcoming={upcoming}
              contractions={contractions}
              runningSince={runningSince}
              onStart={startContraction}
              onStop={stopContraction}
              now={now}
              onOpenBabyProfile={() => navigation.navigate('Perfil', { screen: 'PerfilDoBebe', initial: false })}
              onOpenAppointments={openAppointments}
              onOpenContractions={() => navigation.navigate('Registar', { screen: 'Contrações', initial: false })}
            />
          </View>
        ) : (
          <PostpartumHome
            profile={profile}
            firstName={firstName}
            upcoming={upcoming}
            latest={latest}
            suggestedSide={suggestedSide}
            onOpenBabyProfile={() => navigation.navigate('Perfil', { screen: 'PerfilDoBebe', initial: false })}
            onOpenAppointments={openAppointments}
          />
        )}
      </ScrollView>
    </View>
  );
}

// Spacing follows the Figma frames (402×874). Dashboard: 23pt side margins,
// the first card right under the doodles, then 33 / 17 / 25 between blocks.
// Inicio-pós parto: greeting, baby card 25 below, measures 34 below that,
// then the cards 34 / 25 apart.
const useStyles = createStyles((colors, type) => ({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { paddingHorizontal: 23, paddingBottom: spacing.xl },
  pressed: { opacity: 0.85 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },

  cardTitle: { fontFamily: fontFamily.bodyExtraBold, fontSize: 15, color: colors.ink },
  cardValue: { fontFamily: fontFamily.bodyBold, fontSize: 15, color: colors.ink },
  bigValue: { fontFamily: fontFamily.bodyExtraBold, fontSize: 30, color: colors.ink },

  pregnancyCard: { minHeight: 193, flexDirection: 'row', paddingTop: 10, paddingBottom: 12, paddingLeft: 18, paddingRight: 24, gap: spacing.sm },
  pregnancyText: { flex: 1, justifyContent: 'space-between', gap: spacing.sm },
  photo: { alignItems: 'center', justifyContent: 'center', gap: 4, paddingTop: 18 },
  cameraImage: { width: 104, height: 103 },
  photoHint: { fontFamily: fontFamily.bodyBold, fontSize: 10, color: colors.ink },

  contractionButton: { alignSelf: 'center', width: 251, minHeight: 47, marginTop: 33, paddingHorizontal: spacing.sm },
  contractionButtonLabel: { fontSize: 22 },

  timerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, marginTop: 17 },
  timerIcon: { width: 32, height: 35 },
  timerText: {
    fontFamily: fontFamily.bodyBold,
    fontSize: 25,
    color: colors.ink,
    textShadowColor: 'rgba(0,0,0,0.25)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 4,
    fontVariant: ['tabular-nums'],
  },

  listCard: { minHeight: 237, marginTop: 25, paddingTop: 17, paddingHorizontal: 18, gap: 22 },
  listSection: { gap: 3 },
  bulletRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  bulletDot: { width: 13, height: 13, borderRadius: 6.5, backgroundColor: colors.bullet },
  bulletText: { flex: 1, fontFamily: fontFamily.bodyMedium, fontSize: 13, color: colors.ink },

  greeting: { marginTop: -spacing.xs },
  greetingTitle: { fontFamily: fontFamily.bodyExtraBold, fontSize: 20, color: colors.ink },
  greetingSub: { fontFamily: fontFamily.bodyBold, fontSize: 13, color: colors.ink },
  babyCard: {
    marginTop: 25,
    marginHorizontal: 13,
    minHeight: 112,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 16,
    paddingRight: 28,
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radii.button,
    borderWidth: 1,
    borderColor: colors.softCardOutline,
    boxShadow: colors.softCardShadow,
  },
  babyPhoto: { width: 62, height: 61 },
  babyInfo: { flex: 1, alignItems: 'center' },
  babyName: { fontFamily: fontFamily.bodyExtraBold, fontSize: 35, color: colors.ink },
  babyLine: { fontFamily: fontFamily.bodyExtraBold, fontSize: 15, color: colors.ink, textAlign: 'center' },
  arrow: { width: 44, height: 28 },
  measures: { flexDirection: 'row', gap: 13, marginTop: 34 },
  measure: { flex: 1, alignItems: 'center', gap: 11 },
  measureLabel: { fontFamily: fontFamily.bodyBold, fontSize: 15, color: colors.ink },
  measureBox: {
    alignSelf: 'stretch',
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    borderRadius: 25,
    borderWidth: 0.5,
    borderColor: colors.fieldOutline,
    backgroundColor: colors.fieldBg,
    boxShadow: colors.fieldInnerShadow,
  },
  measureValue: { fontFamily: fontFamily.bodyExtraBold, fontSize: 18, color: colors.ink },
  quickLog: { marginTop: 25 },
  appointmentWrap: { marginTop: 25 },
  appointmentCard: { minHeight: 86, flexDirection: 'row', alignItems: 'center', paddingVertical: 17, paddingLeft: 16, paddingRight: 31, gap: spacing.sm },
  latestCard: { minHeight: 153, marginTop: 25, paddingTop: 17, paddingHorizontal: 16, gap: 6 },
  latestWhen: { fontFamily: fontFamily.bodyMedium, fontSize: 12, color: colors.inkSecondary },
}));
