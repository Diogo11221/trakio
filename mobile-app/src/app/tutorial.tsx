import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Icon, type IconName } from '@/components/Icon';
import { Mascot } from '@/components/Mascot';
import { PressableScale } from '@/components/PressableScale';
import { useTour } from '@/features/tour/Tour';
import { markTutorialSeen } from '@/features/tutorial/seen';
import { useAuth } from '@/state/auth';
import { colors, fonts, pagePadding, withAlpha } from '@/theme/tokens';

type Slide = {
  title: string;
  text: string;
  /** Centre of the illustration. */
  art: { icon: IconName; size?: number; tint?: string } | 'mascot';
  /** Little labels floating around it. */
  chips: string[];
};

const clientSlides: Slide[] = [
  {
    title: 'Bem-vindo ao Trakio',
    text: 'Vamos mostrar-te onde está tudo em menos de um minuto. Podes rever isto quando quiseres em Perfil.',
    art: { icon: 'logoRing', size: 64 },
    chips: ['Treino', 'Nutrição', 'Progresso'],
  },
  {
    title: 'O teu dia num ecrã',
    text: 'Em Hoje vês o treino do dia, se estás pronto para carga, as calorias e a tua ofensiva. Puxa a página para baixo para atualizar.',
    art: { icon: 'tabToday', tint: colors.volt },
    chips: ['Prontidão', 'Ofensiva', 'Calorias'],
  },
  {
    title: 'Treina série a série',
    text: 'Em Treinar começas o treino do plano ou um treino livre. Registas peso e repetições, e o descanso conta sozinho.',
    art: { icon: 'dumbbell', tint: colors.volt },
    chips: ['Descanso', 'Recordes', 'Plano'],
  },
  {
    title: 'O Grão faz as contas',
    text: 'Em Nutrição, escreve o que comeste ou junta uma foto. O Grão calcula calorias e proteína, e tu confirmas antes de gravar.',
    art: 'mascot',
    chips: ['Calorias', 'Proteína', 'Foto'],
  },
  {
    title: 'Vê a tua evolução',
    text: 'Em Progresso tens a ofensiva de semanas seguidas, o ranking com os colegas do teu PT e o mapa do corpo com os músculos que treinaste.',
    art: { icon: 'flame' },
    chips: ['Ranking', 'Músculos', 'Recordes'],
  },
  {
    title: 'Treina com um PT',
    text: 'Em Perfil encontras Personal Trainers, falas com o teu pelo chat e tens as calculadoras e as definições.',
    art: { icon: 'users', tint: colors.volt },
    chips: ['Chat', 'Planos', 'Calculadoras'],
  },
];

const trainerSlides: Slide[] = [
  {
    title: 'Bem-vindo ao Trakio',
    text: 'Vamos mostrar-te como acompanhar os teus alunos. Podes rever isto quando quiseres no menu da tua foto, em Início.',
    art: { icon: 'logoRing', size: 64 },
    chips: ['Alunos', 'Planos', 'Ganhos'],
  },
  {
    title: 'Os teus alunos de relance',
    text: 'Em Início vês quem precisa de atenção hoje, as próximas sessões e as mensagens por responder.',
    art: { icon: 'ptTabHome', tint: colors.volt },
    chips: ['Atenção', 'Sessões', 'Hoje'],
  },
  {
    title: 'Cada aluno numa ficha',
    text: 'Em Alunos abres a ficha de cada um: prontidão, treinos da semana, músculos trabalhados e medidas.',
    art: { icon: 'ptTabStudents', tint: colors.volt },
    chips: ['Prontidão', 'Volume', 'Medidas'],
  },
  {
    title: 'Planos em minutos',
    text: 'Em Planos crias treinos a partir de modelos e envias ao aluno. Ele vê-os logo no telemóvel.',
    art: { icon: 'ptTabPlans', tint: colors.volt },
    chips: ['Modelos', 'Exercícios', 'Enviar'],
  },
  {
    title: 'Fala com os alunos',
    text: 'Em Mensagens respondes a dúvidas e envias planos, fotos e resultados das calculadoras.',
    art: { icon: 'ptTabMessages', tint: colors.volt },
    chips: ['Chat', 'Fotos', 'Planos'],
  },
  {
    title: 'Recebe e cresce',
    text: 'Em Ganhos vês os pagamentos. Verifica o teu perfil para apareceres no marketplace e receberes novos alunos.',
    art: { icon: 'ptTabEarnings', tint: colors.volt },
    chips: ['Pagamentos', 'Marketplace', 'Verificado'],
  },
];

/** Where the floating labels sit around the illustration, as offsets from its centre. */
const chipSpots = [
  { x: -118, y: -70 },
  { x: 96, y: -24 },
  { x: -92, y: 78 },
];

/** First-run tour of the app; also opened from Perfil → Ver tutorial. */
export default function Tutorial() {
  const params = useLocalSearchParams<{ role?: string }>();
  const { account } = useAuth();
  const role = params.role === 'trainer' || params.role === 'client' ? params.role : account?.role === 'trainer' ? 'trainer' : 'client';
  const slides = role === 'trainer' ? trainerSlides : clientSlides;
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const pager = useRef<ComponentRef<typeof ScrollView>>(null);
  const [index, setIndex] = useState(0);
  const last = index === slides.length - 1;

  const { start } = useTour();
  const close = async (thenTour = false) => {
    await markTutorialSeen(account?.id);
    if (router.canGoBack()) router.back();
    else router.replace(role === 'trainer' ? '/pt/home' : '/today');
    // The guided tour runs on the real screens, once this one has gone.
    if (thenTour) setTimeout(() => start(role), 450);
  };

  const next = () => {
    if (last) {
      close(true);
      return;
    }
    pager.current?.scrollTo({ x: (index + 1) * width, animated: true });
    setIndex(index + 1);
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top + 8, paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
      <View style={styles.top}>
        <AppText variant="caption" tone="muted">
          {index + 1} de {slides.length}
        </AppText>
        {last ? null : (
          <PressableScale onPress={() => close()} haptic="tap" accessibilityRole="button" style={styles.skip}>
            <AppText variant="label" tone="muted">
              Saltar
            </AppText>
          </PressableScale>
        )}
      </View>

      <ScrollView
        ref={pager}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={(e) => {
          const page = Math.round(e.nativeEvent.contentOffset.x / width);
          if (page !== index && page >= 0 && page < slides.length) setIndex(page);
        }}
        style={styles.pager}
      >
        {slides.map((slide, i) => (
          <View key={slide.title} style={[styles.slide, { width }]}>
            <Illustration slide={slide} active={i === index} />
            <View style={styles.copy}>
              <AppText style={styles.title}>{slide.title}</AppText>
              <AppText variant="body" tone="soft" style={styles.text}>
                {slide.text}
              </AppText>
            </View>
          </View>
        ))}
      </ScrollView>

      <View style={styles.bottom}>
        <View style={styles.dots}>
          {slides.map((slide, i) => (
            <View key={slide.title} style={[styles.dot, i === index && styles.dotOn]} />
          ))}
        </View>
        <Button label={last ? 'Mostrar-me a app' : 'Seguinte'} onPress={next} />
        {last ? (
          <PressableScale onPress={() => close()} haptic="tap" accessibilityRole="button" style={styles.later}>
            <AppText variant="label" tone="muted">
              Agora não
            </AppText>
          </PressableScale>
        ) : null}
      </View>
    </View>
  );
}

function Illustration({ slide, active }: { slide: Slide; active: boolean }) {
  const reduceMotion = useReducedMotion();
  const pulse = useSharedValue(0);
  useEffect(() => {
    if (reduceMotion) return;
    pulse.set(withRepeat(withTiming(1, { duration: 2600, easing: Easing.out(Easing.quad) }), -1));
  }, [pulse, reduceMotion]);
  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + pulse.get() * 0.35 }],
    opacity: 0.5 * (1 - pulse.get()),
  }));

  return (
    <View style={styles.art}>
      <View style={[styles.ring, styles.ringOuter]} />
      <View style={[styles.ring, styles.ringMiddle]} />
      <Animated.View style={[styles.ring, styles.ringPulse, ringStyle]} />
      <View style={styles.core}>
        {slide.art === 'mascot' ? (
          <Mascot size={112} mood={active ? 'happy' : 'idle'} />
        ) : (
          <Icon name={slide.art.icon} size={slide.art.size ?? 52} tint={slide.art.tint} />
        )}
      </View>
      {slide.chips.map((chip, i) => (
        <FloatingChip key={chip} label={chip} index={i} active={active} />
      ))}
    </View>
  );
}

function FloatingChip({ label, index, active }: { label: string; index: number; active: boolean }) {
  const reduceMotion = useReducedMotion();
  const shown = useSharedValue(0);
  const float = useSharedValue(0);
  useEffect(() => {
    shown.set(active ? withDelay(180 + index * 120, withTiming(1, { duration: 380 })) : withTiming(0, { duration: 160 }));
  }, [active, index, shown]);
  useEffect(() => {
    if (reduceMotion) return;
    float.set(
      withDelay(
        index * 400,
        withRepeat(
          withSequence(
            withTiming(1, { duration: 1700, easing: Easing.inOut(Easing.sin) }),
            withTiming(0, { duration: 1700, easing: Easing.inOut(Easing.sin) }),
          ),
          -1,
        ),
      ),
    );
  }, [float, index, reduceMotion]);
  const spot = chipSpots[index % chipSpots.length];
  const style = useAnimatedStyle(() => ({
    opacity: shown.get(),
    transform: [
      { translateX: spot.x },
      { translateY: spot.y + (1 - shown.get()) * 10 - float.get() * 6 },
    ],
  }));
  return (
    <Animated.View style={[styles.chip, style]}>
      <View style={styles.chipDot} />
      <AppText style={styles.chipText}>{label}</AppText>
    </Animated.View>
  );
}

const ART = 260;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  top: {
    height: 40,
    paddingHorizontal: pagePadding,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  skip: { paddingVertical: 8, paddingLeft: 16 },
  pager: { flex: 1 },
  slide: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: pagePadding, gap: 28 },
  art: { width: ART, height: ART, alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', borderRadius: ART, borderWidth: 1 },
  ringOuter: { width: ART, height: ART, borderColor: withAlpha(colors.volt, 0.08) },
  ringMiddle: { width: ART * 0.72, height: ART * 0.72, borderColor: withAlpha(colors.volt, 0.16) },
  ringPulse: { width: ART * 0.5, height: ART * 0.5, borderColor: colors.voltBorder },
  core: {
    width: ART * 0.5,
    height: ART * 0.5,
    borderRadius: ART,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chip: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.volt },
  chipText: { fontFamily: fonts.uiMedium, fontSize: 12, color: colors.text },
  copy: { gap: 10, alignItems: 'center', maxWidth: 360 },
  title: { fontFamily: fonts.displayBold, fontSize: 28, lineHeight: 34, color: colors.text, textAlign: 'center' },
  text: { textAlign: 'center', lineHeight: 22 },
  bottom: { paddingHorizontal: pagePadding, gap: 20 },
  later: { alignItems: 'center', marginTop: -8, paddingVertical: 4 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.borderStrong },
  dotOn: { width: 20, backgroundColor: colors.volt },
});
