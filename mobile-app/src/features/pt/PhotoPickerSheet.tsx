import { Image } from 'expo-image';
import { useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Chip } from '@/components/Chip';
import { PressableScale } from '@/components/PressableScale';
import { Sheet } from '@/components/Sheet';
import { photoTypes, photoUri, workoutPhotos, type PhotoType } from '@/features/workout/photos';
import { colors, radii } from '@/theme/tokens';

const GAP = 10;

type PhotoPickerSheetProps = {
  visible: boolean;
  onClose: () => void;
  onPick: (photoId: string) => void;
  /** Which workout the photo is for, e.g. "Treino A · Peito". */
  workout: string;
  selectedId: string;
};

/** Cover photos by type of workout, for the PT to choose what the student sees on Hoje. */
export function PhotoPickerSheet({ visible, onClose, onPick, workout, selectedId }: PhotoPickerSheetProps) {
  const { height } = useWindowDimensions();
  const [type, setType] = useState<PhotoType | null>(null);
  const [gridWidth, setGridWidth] = useState(0);
  const tileWidth = gridWidth > 0 ? (gridWidth - GAP) / 2 : undefined;
  const shown = workoutPhotos.filter((p) => !type || p.type === type);

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      accessibilityLabel="Imagem do treino"
      header={
        <View style={styles.head}>
          <AppText variant="subheading">Imagem do treino</AppText>
          <AppText variant="small" tone="muted">
            Para {workout}: é o que o aluno vê no cartão do treino de hoje.
          </AppText>
        </View>
      }
    >
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.types}>
        <Chip label="Todas" selected={type === null} onPress={() => setType(null)} />
        {photoTypes.map((t) => (
          <Chip key={t} label={t} selected={type === t} onPress={() => setType(type === t ? null : t)} />
        ))}
      </ScrollView>
      <ScrollView
        style={{ maxHeight: height * 0.55 }}
        contentContainerStyle={styles.grid}
        onLayout={(e) => setGridWidth(e.nativeEvent.layout.width)}
        showsVerticalScrollIndicator={false}
      >
        {shown.map((photo) => {
          const selected = photo.id === selectedId;
          return (
            <PressableScale
              key={photo.id}
              onPress={() => onPick(photo.id)}
              haptic="tick"
              pressedScale={0.97}
              style={[styles.tile, { width: tileWidth }, selected && styles.tileOn]}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={`Imagem de ${photo.type}`}
            >
              <Image source={{ uri: photoUri(photo.id) }} style={styles.photo} contentFit="cover" transition={150} />
              <View style={styles.label}>
                <AppText variant="caption" tone={selected ? 'volt' : 'muted'}>
                  {selected ? 'Escolhida' : photo.type}
                </AppText>
              </View>
            </PressableScale>
          );
        })}
        <AppText variant="caption" tone="faint" style={styles.credit}>
          Fotografias: Unsplash
        </AppText>
      </ScrollView>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  head: { gap: 2 },
  types: { gap: 8, paddingBottom: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP, paddingBottom: 8 },
  tile: {
    borderRadius: radii.lg,
    borderWidth: 2,
    borderColor: 'transparent',
    backgroundColor: colors.surfaceRaised,
    overflow: 'hidden',
  },
  tileOn: { borderColor: colors.volt },
  photo: { height: 96 },
  label: { paddingHorizontal: 10, paddingVertical: 8 },
  credit: { width: '100%', textAlign: 'center', paddingTop: 6 },
});
