import { admin, sendPush, type SubRow } from "@/lib/push-server";

/** Sends a test notification to the signed-in user's devices. */
export async function POST(req: Request) {
  const token = req.headers.get("authorization")?.replace(/^Bearer /, "");
  if (!token) return new Response("unauthorized", { status: 401 });
  const db = admin();
  const { data: user, error } = await db.auth.getUser(token);
  if (error || !user.user) return new Response("unauthorized", { status: 401 });

  const { data: subs } = await db.from("push_subs").select("*").eq("user_id", user.user.id);
  let sent = 0;
  for (const s of (subs ?? []) as SubRow[]) {
    const r = await sendPush(s, { title: "🔔 Streak reminders are on", body: "We'll nudge you before your streak runs out. Now go train!", url: "/" });
    if (r === "ok") sent++;
    if (r === "gone") await db.from("push_subs").delete().eq("endpoint", s.endpoint);
  }
  return Response.json({ sent });
}
