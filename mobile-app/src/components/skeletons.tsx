import { StyleSheet, View } from 'react-native';

import { Bone, SkCard, SkeletonPage, SkGreeting, SkLabel, SkList, SkTitle } from '@/components/Skeleton';

/* What each page looks like while it loads: the same blocks, in grey. */

function Search() {
  return <Bone h={44} r={14} />;
}

function Chips({ widths }: { widths: number[] }) {
  return (
    <View style={styles.chips}>
      {widths.map((w, i) => (
        <Bone key={i} w={w} h={32} r={16} />
      ))}
    </View>
  );
}

export function TodaySkeleton() {
  return (
    <SkeletonPage>
      <SkGreeting />
      <SkCard h={92}>
        <Bone w="60%" h={14} />
        <Bone w="75%" h={11} />
      </SkCard>
      <SkCard h={300}>
        <Bone w={90} h={11} />
        <Bone w="55%" h={24} r={8} />
        <Bone w="40%" h={12} />
        <View style={styles.fill} />
        <Bone h={52} r={16} />
      </SkCard>
      <SkCard h={78} style={styles.inline}>
        <Bone w={46} h={46} r={23} />
        <View style={styles.lines}>
          <Bone w="50%" h={16} />
          <Bone w="80%" h={11} />
        </View>
      </SkCard>
      <SkList count={1} lead="avatar" />
    </SkeletonPage>
  );
}

export function TrainSkeleton() {
  return (
    <SkeletonPage>
      <SkTitle w={130} />
      <SkList count={1} lead="avatar" trailing={false} />
      <SkLabel w={90} />
      <SkList count={3} lead="icon" />
      <SkLabel w={120} />
      <SkList count={3} lead="icon" />
    </SkeletonPage>
  );
}

export function NutritionSkeleton() {
  return (
    <SkeletonPage>
      <SkTitle w={150} action={90} />
      <SkCard h={150} style={styles.inline}>
        <Bone w={104} h={104} r={52} />
        <View style={styles.lines}>
          <Bone h={10} />
          <Bone h={10} />
          <Bone h={10} />
        </View>
      </SkCard>
      <SkLabel w={80} />
      <SkList count={4} trailing />
    </SkeletonPage>
  );
}

export function ProgressSkeleton() {
  return (
    <SkeletonPage>
      <SkTitle w={160} action={170} />
      <SkCard h={150} style={styles.streak}>
        <View style={styles.inline}>
          <Bone w={46} h={46} r={23} />
          <View style={styles.lines}>
            <Bone w={60} h={10} />
            <Bone w="60%" h={20} r={8} />
          </View>
        </View>
        <Bone h={8} r={4} />
        <Bone w="70%" h={11} />
      </SkCard>
      <SkList count={4} lead="avatar" />
      <SkCard h={330}>
        <Bone w="45%" h={15} />
        <View style={styles.figures}>
          <Bone w={100} h={210} r={40} />
          <Bone w={100} h={210} r={40} />
        </View>
      </SkCard>
      <SkLabel w={150} />
      <SkList count={3} />
    </SkeletonPage>
  );
}

export function ProfileSkeleton() {
  return (
    <SkeletonPage gap={14}>
      <View style={styles.inline}>
        <Bone w={56} h={56} r={28} />
        <View style={styles.lines}>
          <Bone w="50%" h={20} r={8} />
          <Bone w={70} h={22} r={8} />
        </View>
      </View>
      <SkLabel w={100} />
      <SkList count={5} trailing />
      <SkLabel w={70} />
      <SkList count={2} lead="avatar" />
      <SkLabel w={90} />
      <SkList count={2} trailing />
    </SkeletonPage>
  );
}

export function TrainersSkeleton() {
  return (
    <SkeletonPage>
      <SkTitle w={180} />
      <Search />
      <Chips widths={[70, 60, 66, 76, 64]} />
      <SkList count={4} lead="avatar" />
    </SkeletonPage>
  );
}

export function TrainerHomeSkeleton() {
  return (
    <SkeletonPage>
      <SkGreeting />
      <SkCard h={84} style={styles.stats}>
        <Bone w={60} h={34} r={8} />
        <Bone w={60} h={34} r={8} />
        <Bone w={60} h={34} r={8} />
      </SkCard>
      <SkLabel w={140} />
      <SkList count={3} lead="avatar" trailing={false} />
      <SkLabel w={60} />
      <SkList count={2} lead="icon" />
    </SkeletonPage>
  );
}

export function StudentsSkeleton() {
  return (
    <SkeletonPage>
      <SkTitle w={110} action={100} />
      <Search />
      <Chips widths={[76, 150, 80]} />
      <SkList count={7} lead="avatar" />
    </SkeletonPage>
  );
}

export function PlansSkeleton() {
  return (
    <SkeletonPage>
      <SkTitle w={110} action={84} />
      <Bone h={44} r={14} />
      <SkList count={5} lead="icon" />
    </SkeletonPage>
  );
}

export function MessagesSkeleton() {
  return (
    <SkeletonPage>
      <SkTitle w={160} />
      <Search />
      <SkList count={6} lead="avatar" />
    </SkeletonPage>
  );
}

export function EarningsSkeleton() {
  return (
    <SkeletonPage>
      <SkTitle w={110} action={110} />
      <SkCard h={112}>
        <Bone w={120} h={11} />
        <Bone w="55%" h={32} r={8} />
        <Bone w={150} h={12} />
      </SkCard>
      <SkCard h={64} style={styles.inline}>
        <Bone w={36} h={36} r={10} />
        <View style={styles.lines}>
          <Bone w="50%" h={13} />
          <Bone w="35%" h={10} />
        </View>
      </SkCard>
      <SkLabel w={150} />
      <SkList count={4} lead="avatar" />
    </SkeletonPage>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  lines: { flex: 1, gap: 10 },
  chips: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  figures: { flexDirection: 'row', justifyContent: 'center', gap: 40, paddingTop: 16 },
  streak: { justifyContent: 'space-between' },
  stats: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around' },
});
