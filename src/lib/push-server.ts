import { createClient } from "@supabase/supabase-js";
import { sendNotification, setVapidDetails } from "web-push";

/** Server-only helpers. Never import from client components. */
export function admin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Supabase server env missing");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

let vapidSet = false;
function vapid() {
  if (vapidSet) return;
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const priv = process.env.VAPID_PRIVATE_KEY;
  if (!pub || !priv) throw new Error("VAPID env missing");
  setVapidDetails(process.env.VAPID_SUBJECT ?? "https://grindquest-ivory.vercel.app", pub, priv);
  vapidSet = true;
}

export type SubRow = { endpoint: string; user_id: string; p256dh: string; auth: string; tz: string; remind_hour: number; last_slot: string | null };

/** Send one notification. Returns "gone" when the subscription has expired and should be deleted. */
export async function sendPush(sub: SubRow, payload: { title: string; body: string; url?: string }): Promise<"ok" | "gone" | "error"> {
  vapid();
  try {
    await sendNotification({ endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } }, JSON.stringify({ url: "/", ...payload }), { TTL: 60 * 60 * 2, urgency: "high" });
    return "ok";
  } catch (e) {
    const code = (e as { statusCode?: number }).statusCode;
    return code === 404 || code === 410 ? "gone" : "error";
  }
}
