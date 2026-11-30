import { admin, sendPush, type SubRow } from "@/lib/push-server";
import { isSlot, localParts, reminderFor } from "@/lib/reminders";
import type { GameState } from "@/lib/store";

/** Called hourly by Supabase pg_cron. Sends streak reminders to users whose local time hits a slot. */
export async function POST(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return new Response("unauthorized", { status: 401 });

  const db = admin();
  const { data: subs, error } = await db.from("push_subs").select("*");
  if (error) return Response.json({ error: error.message }, { status: 500 });

  const now = new Date();
  const due = (subs as SubRow[]).map((s) => ({ s, ...localParts(now, s.tz) })).filter(({ s, day, hour }) => isSlot(hour, s.remind_hour) && s.last_slot !== `${day}T${hour}`);
  if (!due.length) return Response.json({ checked: subs.length, sent: 0 });

  const users = [...new Set(due.map((d) => d.s.user_id))];
  const { data: saves } = await db.from("saves").select("user_id, data").in("user_id", users);
  const byUser = new Map((saves ?? []).map((r) => [r.user_id as string, r.data as GameState]));

  let sent = 0;
  let removed = 0;
  for (const { s, day, hour } of due) {
    const msg = reminderFor(byUser.get(s.user_id), day, hour, s.remind_hour);
    // Mark the slot handled either way so a retry in the same hour can't double-send.
    await db.from("push_subs").update({ last_slot: `${day}T${hour}` }).eq("endpoint", s.endpoint);
    if (!msg) continue;
    const r = await sendPush(s, { ...msg, url: "/" });
    if (r === "ok") sent++;
    if (r === "gone") {
      removed++;
      await db.from("push_subs").delete().eq("endpoint", s.endpoint);
    }
  }
  return Response.json({ checked: subs.length, due: due.length, sent, removed });
}
