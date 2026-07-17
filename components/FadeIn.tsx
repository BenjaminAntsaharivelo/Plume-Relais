import { useEffect, useRef } from 'react';
import { Animated, ViewProps } from 'react-native';

type Props = ViewProps & {
  delay?: number;
  duration?: number;
  from?: 'bottom' | 'top' | 'left' | 'none';
};

export default function FadeIn({
  children, delay = 0, duration = 350,
  from = 'bottom', style, ...props
}: Props) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translate = useRef(new Animated.Value(from === 'none' ? 0 : 24)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1, duration, delay, useNativeDriver: true,
      }),
      Animated.timing(translate, {
        toValue: 0, duration, delay, useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const translateProp =
    from === 'top' ? { translateY: Animated.multiply(translate, -1) }
    : from === 'left' ? { translateX: Animated.multiply(translate, -1) }
    : from === 'bottom' ? { translateY: translate }
    : { translateY: translate };

  return (
    <Animated.View
      style={[{ opacity, transform: [translateProp] }, style]}
      {...props}
    >
      {children}
    </Animated.View>
  );
}