import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Chip } from '@/components/Chip';
import { Icon } from '@/components/Icon';
import { PressableScale } from '@/components/PressableScale';
import { Sheet } from '@/components/Sheet';
import { ExerciseAnimation } from '@/features/workout/components/ExerciseAnimation';
import { DEMO_CREDIT, demoGroups, exerciseDemos, type DemoGroup, type ExerciseDemoItem } from '@/features/workout/demos';
import { colors, fonts, radii, scheme } from '@/theme/tokens';

type DemoLibrarySheetProps = {
  visible: boolean;
  onClose: () => void;
  onPick: (demo: ExerciseDemoItem) => void;
  /** Title of the sheet: adding an exercise or choosing the drawing for one. */
  title: string;
  /** Shown under the title, e.g. which exercise the drawing is for. */
  subtitle?: string;
  selectedId?: string | null;
};

const GAP = 10;

const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

/** Every exercise drawing, moving, with search and muscle-group filters. */
export function DemoLibrarySheet({ visible, onClose, onPick, title, subtitle, selectedId }: DemoLibrarySheetProps) {
  const { height } = useWindowDimensions();
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<DemoGroup | null>(null);
  // Two tiles per row, sized from the grid's width so they never shrink to their text.
  const [gridWidth, setGridWidth] = useState(0);
  const tileWidth = gridWidth > 0 ? (gridWidth - GAP) / 2 : undefined;

  const shown = useMemo(() => {
    const q = normalize(query.trim());
    return exerciseDemos.filter(
      (d) => (!group || d.group === group) && (!q || normalize(`${d.name} ${d.equipment}`).includes(q)),
    );
  }, [group, query]);

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      accessibilityLabel={title}
      header={
        <View style={styles.head}>
          <AppText variant="subheading">{title}</AppText>
          {subtitle ? (
            <AppText variant="small" tone="muted">
              {subtitle}
            </AppText>
          ) : null}
        </View>
      }
    >
      <View style={styles.search}>
        <Icon name="search" size={16} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Procurar exercício ou material"
          placeholderTextColor={colors.textMuted}
          selectionColor={colors.volt}
          keyboardAppearance={scheme}
          style={styles.searchInput}
          accessibilityLabel="Procurar exercício"
        />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.groups}>
        <Chip label="Todos" selected={group === null} onPress={() => setGroup(null)} />
        {demoGroups.map((g) => (
          <Chip key={g} label={g} selected={group === g} onPress={() => setGroup(group === g ? null : g)} />
        ))}
      </ScrollView>
      <ScrollView
        style={{ maxHeight: height * 0.52 }}
        contentContainerStyle={styles.grid}
        onLayout={(e) => setGridWidth(e.nativeEvent.layout.width)}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {shown.map((demo) => {
          const selected = demo.id === selectedId;
          return (
            <PressableScale
              key={demo.id}
              onPress={() => onPick(demo)}
              haptic="tick"
              pressedScale={0.97}
              style={[styles.tile, { width: tileWidth }, selected && styles.tileOn]}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={`${demo.name}, ${demo.equipment}`}
            >
              <View style={styles.art}>
                <ExerciseAnimation demoId={demo.id} playing={visible} style={styles.drawing} />
              </View>
              <AppText style={styles.name} numberOfLines={2}>
                {demo.name}
              </AppText>
              <AppText variant="caption" tone={selected ? 'volt' : 'muted'}>
                {selected ? 'Escolhido' : demo.equipment}
              </AppText>
            </PressableScale>
          );
        })}
        {shown.length === 0 ? (
          <AppText variant="small" tone="muted" style={styles.none}>
            Nenhum exercício com esse nome.
          </AppText>
        ) : null}
        <AppText variant="caption" tone="faint" style={styles.credit}>
          {DEMO_CREDIT}
        </AppText>
      </ScrollView>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  head: { gap: 2 },
  search: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.input,
  },
  searchInput: { flex: 1, height: '100%', fontFamily: fonts.ui, fontSize: 15, color: colors.text },
  groups: { gap: 8, paddingVertical: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP, paddingBottom: 8 },
  tile: {
    padding: 10,
    gap: 2,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceRaised,
  },
  tileOn: { borderColor: colors.volt },
  art: { height: 110, marginBottom: 6, borderRadius: radii.sm, backgroundColor: colors.viewport3d, padding: 6 },
  drawing: { flex: 1 },
  name: { fontFamily: fonts.uiMedium, fontSize: 13, color: colors.text },
  none: { paddingVertical: 24, width: '100%', textAlign: 'center' },
  credit: { width: '100%', textAlign: 'center', paddingTop: 6 },
});
