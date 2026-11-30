import "server-only";
import { timingSafeEqual } from "node:crypto";

/** Shared-secret check for calls coming from the Minecraft site. */
export function integrationAuthorized(request: Request) {
  const expected = process.env.MC_SITE_SECRET || "";
  const received = request.headers.get("x-integration-secret") || "";
  if (!expected || !received) return false;
  const a = Buffer.from(received);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
