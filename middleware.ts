import { NextResponse, type NextRequest } from "next/server";
import { MAINTENANCE_MODE, RETRY_AFTER_SECONDS, maintenanceHtml } from "@/lib/maintenance";

/**
 * The maintenance gate.
 *
 * While lib/maintenance.ts has the switch on, every public address answers
 * with the maintenance page. Nothing else in the app was touched to put the
 * site down, so turning it back on is one boolean and a push.
 *
 * ── WHY 503 AND NOT A REDIRECT OR A 200 ──────────────────────────────────
 *
 * This is a registered charity whose visitors mostly arrive from a search
 * for prayer times, so how the closure reads to a crawler is not a detail.
 *
 *   - A redirect to /maintenance would tell Google every page on the site
 *     had permanently moved to one page.
 *   - A 200 would tell it that "we have taken the website down" is now the
 *     content of the home page, the prayer times page and every programme
 *     page, and it would index that.
 *   - A 503 says the address is fine and the server is temporarily unable
 *     to serve it. Google keeps the page in its index and comes back. That
 *     is the documented, intended answer for planned downtime, and the
 *     Retry-After header is the part that tells it when.
 *
 * The address is left alone as well — no redirect — so that whatever link
 * someone followed still works the moment the switch goes off.
 *
 * ── WHAT STAYS OPEN, AND WHY ─────────────────────────────────────────────
 *
 *   /admin        or the panel that changes prayer times and the finances
 *                 would be locked behind the closure along with everything
 *                 else. It asks for its own password, so it is not exposed
 *                 by being reachable.
 *   /api          the prayer-times feed, and the unsubscribe endpoint.
 *   /unsubscribe  the confirm page that endpoint sends people to.
 *
 * The last two are not a convenience. Every newsletter this charity has
 * sent carries a one-click unsubscribe pointing here, and under Canada's
 * anti-spam law that link has to work and be honoured promptly. A dead
 * unsubscribe is a compliance problem that does not pause because the rest
 * of the site is down. See the note at the top of lib/newsletter-send.ts.
 */
const ALWAYS_OPEN = [/^\/admin(?:\/|$)/, /^\/api(?:\/|$)/, /^\/unsubscribe(?:\/|$)/];

export function middleware(req: NextRequest) {
  if (!MAINTENANCE_MODE) return NextResponse.next();

  const { pathname } = req.nextUrl;
  if (ALWAYS_OPEN.some((rx) => rx.test(pathname))) return NextResponse.next();

  return new NextResponse(maintenanceHtml(), {
    status: 503,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "retry-after": String(RETRY_AFTER_SECONDS),
      /* the closure is a state of the server, not a page worth keeping:
         a cached 503 would outlive the switch being turned off */
      "cache-control": "no-store, must-revalidate",
    },
  });
}

export const config = {
  /**
   * Everything except Next's own build output and anything that looks like a
   * file. The page asks for /assets/logo-icon.png and /icon.png, so static
   * files have to keep being served while the gate is up.
   */
  matcher: ["/((?!_next/static|_next/image|.*\\.[\\w]+$).*)"],
};
