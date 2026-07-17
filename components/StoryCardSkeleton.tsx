import { View, StyleSheet } from 'react-native';
import Skeleton from './SkeletonLoader';

export default function StoryCardSkeleton() {
  return (
    <View style={styles.card}>
      <Skeleton height={130} style={styles.cover} />
      <View style={styles.content}>
        <Skeleton width={80} height={12} style={{ marginBottom: 8 }} />
        <Skeleton width="90%" height={18} style={{ marginBottom: 6 }} />
        <Skeleton width="70%" height={18} style={{ marginBottom: 12 }} />
        <Skeleton width="100%" height={12} style={{ marginBottom: 4 }} />
        <Skeleton width="60%" height={12} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff', borderRadius: 16,
    marginHorizontal: 16, marginBottom: 14, overflow: 'hidden',
  },
  cover: { borderRadius: 0 },
  content: { padding: 14 },
});