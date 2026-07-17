import { Share } from 'react-native';
import { Story } from '../types';

export async function shareStory(story: Story): Promise<void> {
  const canonText = `📖 "${story.title}"\n\n${story.opening_paragraph}\n\n[...]\n\nLis la suite sur Plume Relais !`;

  await Share.share({
    title: story.title,
    message: canonText,
    // url fonctionne sur iOS uniquement
    url: `https://plumerelais.app/story/${story.id}`,
  });
}

export function buildStoryText(
  story: Story,
  paragraphs: { content: string; author: string }[]
): string {
  const lines = [
    `📖 ${story.title}`,
    `${'─'.repeat(40)}`,
    `${story.opening_paragraph}`,
    '',
    ...paragraphs.map(
      (p, i) => `§${i + 1} — ${p.author}\n${p.content}`
    ),
    '',
    `— Écrit à plusieurs mains sur Plume Relais`,
  ];
  return lines.join('\n\n');
}