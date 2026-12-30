import { z } from "zod";
import { gmailService } from "@/server-only/services/gmail.service";

const schema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().max(200).pipe(z.email()),
  message: z.string().trim().min(1).max(5000),
  website: z.string().optional(), // hidden field: people leave it empty, bots fill it in
});

// A light limit per visitor. It lives in memory, so it only slows down repeated sends to one instance.
const LIMIT = 5;
const WINDOW = 10 * 60 * 1000;
const recent = new Map<string, number[]>();

function tooMany(ip: string) {
  const now = Date.now();
  const times = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW);
  if (times.length >= LIMIT) return true;
  if (recent.size > 5000) recent.clear();
  recent.set(ip, [...times, now]);
  return false;
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ message: "Please check your name, email and message." }, { status: 400 });
  }

  const { website, ...mail } = parsed.data;
  if (website) return Response.json({ ok: true });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (tooMany(ip)) {
    return Response.json({ message: "Too many messages. Try again in a few minutes." }, { status: 429 });
  }

  try {
    await gmailService.sendEmail(mail);
  } catch {
    return Response.json({ message: "The message could not be sent." }, { status: 502 });
  }
  return Response.json({ ok: true });
}
