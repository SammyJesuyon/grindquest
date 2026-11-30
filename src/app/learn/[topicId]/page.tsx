import { notFound } from "next/navigation";
import { allTopics, getTopic } from "@/content";
import LessonView from "@/components/LessonView";

export function generateStaticParams() {
  return allTopics.map((t) => ({ topicId: t.id }));
}

export default async function LessonPage({ params }: PageProps<"/learn/[topicId]">) {
  const { topicId } = await params;
  if (!getTopic(topicId)) notFound();
  return <LessonView id={topicId} />;
}
