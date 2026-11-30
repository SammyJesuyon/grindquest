import { notFound } from "next/navigation";
import { bosses, getBoss } from "@/content/bosses";
import BossView from "@/components/BossView";

export function generateStaticParams() {
  return bosses.map((b) => ({ bossId: b.id }));
}

export default async function BossPage({ params }: PageProps<"/arena/[bossId]">) {
  const { bossId } = await params;
  if (!getBoss(bossId)) notFound();
  return <BossView id={bossId} />;
}
