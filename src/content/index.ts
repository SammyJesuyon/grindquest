import type { Question, Topic, Track } from "@/lib/types";
import { foundations, dsa, craft } from "./tracks-a";
import { apis, data, scale, distributed } from "./tracks-b";
import { bosses, getBoss } from "./bosses";

export const tracks: Track[] = [foundations, dsa, craft, apis, data, scale, distributed];

/** Hours of deliberate practice from zero to "pro" for the interview arena (boss fights + mocks). */
export const BOSS_HOURS = 50;

export const TOTAL_HOURS = tracks.reduce((s, t) => s + t.hoursToPro, 0) + BOSS_HOURS;

export const allTopics: (Topic & { trackId: string; index: number })[] = tracks.flatMap((t) =>
  t.topics.map((topic, index) => ({ ...topic, trackId: t.id, index })),
);

export const getTopic = (id: string) => allTopics.find((t) => t.id === id);
export const getTrack = (id: string) => tracks.find((t) => t.id === id);

export const cardId = (topicId: string, i: number) => `${topicId}#${i}`;

export const allCards = allTopics.flatMap((t) =>
  t.flashcards.map((c, i) => ({ ...c, id: cardId(t.id, i), topicId: t.id })),
);

export type PlacementQuestion = Question & { trackId: string; id: string };

/** Two questions per track: one from an early topic, one from a later topic. */
export const placementQuestions: PlacementQuestion[] = tracks.flatMap((t) => [
  { ...t.topics[0].quiz[0], trackId: t.id, id: `${t.topics[0].id}-p` },
  { ...t.topics[2].quiz[1], trackId: t.id, id: `${t.topics[2].id}-p` },
]);

export { bosses, getBoss };
