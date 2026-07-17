import { useEffect, useRef } from 'react';
import { View, Text, Animated, StyleSheet } from 'react-native';
import { useTurnTimer } from '../hooks/useTurnTimer';
import { Story } from '../types';

type Props = { story: Story; onExpire?: () => void };

const URGENCY_COLOR = {
  normal: '#6C47FF',
  warning: '#f59e0b',
  critical: '#ef4444',
};

export default function TurnTimer({ story, onExpire }: Props) {
  const { timeLeft, urgency, isExpired } = useTurnTimer(story);
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (urgency === 'critical') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, {
            toValue: 1.15, duration: 400, useNativeDriver: true,
          }),
          Animated.timing(pulse, {
            toValue: 1, duration: 400, useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulse.stopAnimation();
      pulse.setValue(1);
    }
  }, [urgency]);

  useEffect(() => {
    if (isExpired) onExpire?.();
  }, [isExpired]);

  const color = URGENCY_COLOR[urgency];

  return (
    <Animated.View
      style={[
        styles.container,
        { borderColor: color, transform: [{ scale: pulse }] },
      ]}
    >
      <Text style={styles.label}>⏱ Tour {story.current_turn}</Text>
      <Text style={[styles.time, { color }]}>
        {isExpired ? 'Temps écoulé' : timeLeft}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, borderWidth: 1.5, borderRadius: 20,
    paddingHorizontal: 14, paddingVertical: 6,
    backgroundColor: '#fff',
  },
  label: { fontSize: 12, color: '#888', fontWeight: '600' },
  time: { fontSize: 16, fontWeight: '800', fontVariant: ['tabular-nums'] },
});