import { useEffect, useRef } from 'react';
import { Animated, Text, StyleSheet } from 'react-native';

type Props = {
  message: string;
  type?: 'success' | 'error' | 'info';
  onHide: () => void;
};

const BG = { success: '#22c55e', error: '#ef4444', info: '#6C47FF' };

export default function Toast({ message, type = 'info', onHide }: Props) {
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(opacity, { toValue: 1, duration: 250, useNativeDriver: true }),
      Animated.delay(2000),
      Animated.timing(opacity, { toValue: 0, duration: 350, useNativeDriver: true }),
    ]).start(onHide);
  }, []);

  return (
    <Animated.View style={[styles.toast, { opacity, backgroundColor: BG[type] }]}>
      <Text style={styles.text}>{message}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute', bottom: 100, alignSelf: 'center',
    paddingHorizontal: 20, paddingVertical: 12,
    borderRadius: 24, zIndex: 999,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2, shadowRadius: 8, elevation: 8,
  },
  text: { color: '#fff', fontWeight: '700', fontSize: 14 },
});