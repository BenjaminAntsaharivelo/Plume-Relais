import { useState, useEffect, useCallback } from 'react';
import { Story } from '../types';

type TimerState = {
  timeLeft: string;
  secondsLeft: number;
  isExpired: boolean;
  urgency: 'normal' | 'warning' | 'critical';
};

export function useTurnTimer(story: Story | null): TimerState {
  const [secondsLeft, setSecondsLeft] = useState(0);

  const computeSecondsLeft = useCallback(() => {
    if (!story || story.status === 'finished') return 0;

    // Calcule la date de fin du tour à partir de created_at
    // En production, stocke turn_started_at dans la DB
    const turnDurationMs = story.turn_duration_minutes * 60 * 1000;
    const storyStart = new Date(story.created_at).getTime();
    const turnStart = storyStart + (story.current_turn - 1) * turnDurationMs;
    const turnEnd = turnStart + turnDurationMs;
    const now = Date.now();
    return Math.max(0, Math.floor((turnEnd - now) / 1000));
  }, [story]);

  useEffect(() => {
    setSecondsLeft(computeSecondsLeft());
    const interval = setInterval(() => {
      setSecondsLeft(computeSecondsLeft());
    }, 1000);
    return () => clearInterval(interval);
  }, [computeSecondsLeft]);

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const timeLeft = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  const isExpired = secondsLeft === 0;

  let urgency: TimerState['urgency'] = 'normal';
  if (secondsLeft < 60) urgency = 'critical';
  else if (secondsLeft < 300) urgency = 'warning';

  return { timeLeft, secondsLeft, isExpired, urgency };
}