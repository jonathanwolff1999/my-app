import { cookies } from "next/headers";
import { prisma } from "./db";
import { sha256Base64Url } from "@/lib/security";

const SESSION_COOKIE = "session";

export async function getCurrentUserId(): Promise<string | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value?.trim();
  if (!token) return null;

  const tokenHash = sha256Base64Url(token);

  const session = await prisma.session.findUnique({
    where: { tokenHash },
    select: { userId: true, expiresAt: true },
  });

  if (!session) return null;
  if (session.expiresAt.getTime() < Date.now()) return null;

  // lastSeenAt (non-blocking)
  prisma.session
    .update({ where: { tokenHash }, data: { lastSeenAt: new Date() } })
    .catch(() => {});

  return session.userId;
}
