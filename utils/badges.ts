export type Badge = {
  id: string;
  emoji: string;
  label: string;
  description: string;
  unlocked: boolean;
};

export function computeBadges(stats: {
  storiesCreated: number;
  storiesJoined: number;
  canonContributions: number;
  score: number;
}): Badge[] {
  return [
    {
      id: 'first_story',
      emoji: '📖',
      label: 'Premier récit',
      description: 'Créer ta première histoire',
      unlocked: stats.storiesCreated >= 1,
    },
    {
      id: 'storyteller',
      emoji: '🏛️',
      label: 'Conteur',
      description: 'Créer 5 histoires',
      unlocked: stats.storiesCreated >= 5,
    },
    {
      id: 'first_canon',
      emoji: '⭐',
      label: 'Élu !',
      description: 'Première contribution canon',
      unlocked: stats.canonContributions >= 1,
    },
    {
      id: 'canon_master',
      emoji: '🏆',
      label: 'Maître du canon',
      description: '10 contributions canon',
      unlocked: stats.canonContributions >= 10,
    },
    {
      id: 'explorer',
      emoji: '🧭',
      label: 'Explorateur',
      description: 'Rejoindre 3 histoires',
      unlocked: stats.storiesJoined >= 3,
    },
    {
      id: 'legend',
      emoji: '🌟',
      label: 'Légende',
      description: 'Atteindre 100 points',
      unlocked: stats.score >= 100,
    },
  ];
}