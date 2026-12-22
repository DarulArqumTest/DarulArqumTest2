import { ORG, SITE_URL } from "@/lib/links";

/**
 * Maintenance mode.
 *
 * ── THE SWITCH ───────────────────────────────────────────────────────────
 *
 * Flip MAINTENANCE_DEFAULT to false and push, and the site is back. That is
 * the whole mechanism — nothing else has to be touched, and no page, route
 * or component was changed to put the site down, so there is nothing to
 * undo afterwards.
 *
 * If you need it off (or on) without waiting for a deploy, set an
 * environment variable named MAINTENANCE in Vercel:
 *
 *     MAINTENANCE=off     the site is live, whatever the line below says
 *     MAINTENANCE=on      the site is down, whatever the line below says
 *
 * Vercel needs a redeploy to pick up a changed variable, so in practice the
 * line below is the faster of the two. The variable is there so that someone
 * who does not have the repository in front of them can still take the site
 * down from the dashboard.
 *
 * ── WHY THE PAGE IS BUILT HERE AND NOT AS A ROUTE ────────────────────────
 *
 * A maintenance page has one job: to work when the rest of the site does
 * not. So it is a single self-contained document served straight out of the
 * middleware — no React, no client JavaScript, no data fetch, no dependency
 * on the app building or the settings store answering. If the thing being
 * repaired is the app itself, this page still comes up.
 *
 * It also lets the response carry a real 503. A page component cannot set
 * its own status code, and the status matters here: see the note in
 * middleware.ts.
 */

/** THE SWITCH. true = the public site shows the maintenance page. */
const MAINTENANCE_DEFAULT = false;

export const MAINTENANCE_MODE =
  process.env.MAINTENANCE === "off" ? false : process.env.MAINTENANCE === "on" ? true : MAINTENANCE_DEFAULT;

/**
 * How long to tell crawlers to wait, in seconds.
 *
 * Paired with the 503 this is what keeps the site's search ranking intact
 * while it is down: it reads as "closed, come back", not "gone".
 */
export const RETRY_AFTER_SECONDS = 3600;

/** our own constants rather than user input, but text going into markup
 *  gets escaped on principle, not on a judgement about the source */
function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * The lantern, down off its hook and open on the bench.
 *
 * The site's three held states are one lantern in three conditions, so they
 * read as a family rather than three unrelated drawings: the 404's has gone
 * out, because the page genuinely is not there; the 500's is on the ground
 * with a cracked pane, still burning, because the thing to say is "try
 * again". This one is neither broken nor out. It has been lifted down on
 * purpose, its decorated pane swung open, and the flame is still going while
 * somebody sees to it. The cord above is empty and waiting, which is the
 * whole message of the page: this was done deliberately and it is going back
 * up.
 */
const LANTERN = `
<svg class="art" viewBox="0 0 240 300" width="100%" height="100%" role="presentation" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="m-brass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#e3c56a"/>
      <stop offset="52%" stop-color="#a9861f"/>
      <stop offset="100%" stop-color="#6d5613"/>
    </linearGradient>
    <linearGradient id="m-glass" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#17352a"/>
      <stop offset="100%" stop-color="#0a1a12"/>
    </linearGradient>
    <radialGradient id="m-flame" cx="50%" cy="50%">
      <stop offset="0%" stop-color="#ffe6a8"/>
      <stop offset="42%" stop-color="#e8a63c" stop-opacity="0.8"/>
      <stop offset="100%" stop-color="#e8a63c" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <g class="stars">
    <circle cx="36" cy="44" r="1.7" fill="#f6f3ea" opacity="0.5"/>
    <circle cx="206" cy="72" r="1.3" fill="#f6f3ea" opacity="0.4"/>
    <circle cx="60" cy="96" r="1" fill="#e3c56a" opacity="0.55"/>
    <circle cx="196" cy="120" r="1.1" fill="#f6f3ea" opacity="0.3"/>
  </g>

  <!-- the cord it came down from, and the hook left hanging empty.
       This is the beat the whole drawing turns on, so it is drawn to be
       read at a glance: a cord that plainly carries on past the top of the
       frame, and a hook with nothing in it. -->
  <!-- flat brass, not the gradient: a dead-vertical line has a zero-width
       bounding box, and an objectBoundingBox gradient on one of those is
       undefined — the cord simply did not draw, leaving the hook floating
       with nothing above it. -->
  <g fill="none" stroke="#c9a227" stroke-opacity="0.85" stroke-linecap="round">
    <path d="M182 0 V54" stroke-width="2.4"/>
    <path d="M182 54 C182 71 164 73 164 61 C164 53 172 52 175 57" stroke-width="3"/>
  </g>

  <!-- the bench it is resting on -->
  <rect x="30" y="250" width="180" height="7" rx="2.5" fill="url(#m-brass)" opacity="0.55"/>
  <rect x="30" y="257" width="180" height="3" rx="1.5" fill="#000" opacity="0.3"/>

  <!-- the wick scissors, set down beside it. Two rings and two crossed
       blades: at this size a shape has to be something you already know,
       and scissors are. -->
  <g stroke="url(#m-brass)" fill="none" stroke-linecap="round">
    <circle cx="44" cy="237" r="4.6" stroke-width="2"/>
    <circle cx="44" cy="249" r="4.6" stroke-width="2"/>
    <path d="M48.4 238.6 L84 246" stroke-width="2.6"/>
    <path d="M48.4 247.4 L84 240" stroke-width="2.6"/>
    <circle cx="62" cy="243" r="1.9" fill="url(#m-brass)" stroke="none"/>
  </g>

  <!-- the lantern, standing open -->
  <g>
    <circle cx="108" cy="112" r="4.5" fill="url(#m-brass)"/>
    <path d="M108 116 L138 134 L78 134 Z" fill="url(#m-brass)"/>
    <rect x="76" y="133" width="64" height="7" rx="3" fill="url(#m-brass)"/>

    <path d="M80 140 C68 166 68 202 80 228 L136 228 C148 202 148 166 136 140 Z"
          fill="url(#m-glass)" stroke="url(#m-brass)" stroke-width="3" stroke-linejoin="round"/>

    <!-- the flame, low but going -->
    <circle class="glow" cx="108" cy="200" r="30" fill="url(#m-flame)"/>
    <path class="flame" d="M108 180 C 116 190 120 197 120 203 a12 12 0 0 1-24 0 c0-7 6-13 12-23 Z" fill="#ffcf82"/>
    <path d="M108 192 c4 5 6 9 6 12a6 6 0 0 1-12 0c0-3 3-7 6-12Z" fill="#fff4cf"/>

    <rect x="76" y="226" width="64" height="8" rx="3" fill="url(#m-brass)"/>
    <path d="M92 234 L124 234 L130 250 L86 250 Z" fill="url(#m-brass)"/>
  </g>

  <!-- the decorated pane, hinged open to the right.
       Held at 0.4 so it reads as glass in a brass frame rather than the
       solid gold wing it was at 0.92, with a highlight down the leading
       edge and two hinge knuckles where it meets the body. -->
  <g>
    <path d="M139 147 L177 157 L177 215 L139 225 Z" fill="url(#m-glass)" fill-opacity="0.4"
          stroke="url(#m-brass)" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M172 160 L172 212" stroke="#f6f3ea" stroke-opacity="0.16" stroke-width="3"
          stroke-linecap="round" fill="none"/>
    <g stroke="#e3c56a" stroke-opacity="0.55" stroke-width="1.5" fill="none">
      <rect x="146" y="174" width="22" height="22"/>
      <rect x="146" y="174" width="22" height="22" transform="rotate(45 157 185)"/>
    </g>
    <circle cx="138" cy="160" r="2.8" fill="url(#m-brass)"/>
    <circle cx="138" cy="212" r="2.8" fill="url(#m-brass)"/>
  </g>

  <ellipse cx="120" cy="262" rx="74" ry="7" fill="#000" opacity="0.38"/>
  <ellipse cx="112" cy="252" rx="46" ry="5" fill="#e8a63c" opacity="0.14"/>
</svg>`;

/**
 * The whole page, as one document.
 *
 * Inline CSS and no script on purpose: nothing here should be able to fail
 * separately from the HTML it styles. The Google Fonts link is the one
 * outbound request, and the fallback stack carries the page on its own if
 * that request never lands.
 */
export function maintenanceHtml(): string {
  const title = `Back shortly · ${ORG.name}`;
  const description = `${ORG.name} is briefly offline for maintenance. Call ${ORG.phone} or email ${ORG.email} in the meantime.`;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<!-- Deliberately NO noindex. Google's own guidance for planned downtime is a
     503 and nothing else: a noindex left in place long enough to be crawled
     drops the pages from the index for real, which is the opposite of what a
     temporary closure wants. The 503 on this response says "closed, come
     back" and the ranking survives it. -->
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(ORG.name)}">
<meta property="og:url" content="${esc(SITE_URL)}">
<meta name="theme-color" content="#0e2419">
<link rel="icon" href="/icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;1,500&family=Work+Sans:wght@400;500;600;700&display=swap">
<style>
  *, *::before, *::after { box-sizing: border-box; }
  html { -webkit-text-size-adjust: 100%; }
  body {
    margin: 0;
    min-height: 100vh;
    min-height: 100dvh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: clamp(28px, 7vw, 72px) clamp(16px, 5vw, 28px);
    background:
      radial-gradient(ellipse 80% 55% at 50% 0%, rgba(201,162,39,0.13), transparent 68%),
      linear-gradient(170deg, #0e2419 0%, #10301f 55%, #0a1f15 100%);
    background-attachment: fixed;
    color: #f6f3ea;
    font-family: "Work Sans", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .wrap { width: 100%; max-width: 620px; text-align: center; }

  .plate {
    display: inline-flex;
    align-items: center;
    gap: 11px;
    padding: 7px 16px 7px 7px;
    border: 1px solid rgba(201,162,39,0.34);
    border-radius: 999px;
    background: rgba(246,243,234,0.04);
  }
  .plate img { display: block; width: 30px; height: 30px; border-radius: 8px; }
  .plate b {
    font-family: "Cormorant Garamond", Georgia, serif;
    font-weight: 500;
    font-size: 17px;
    letter-spacing: 0.01em;
    line-height: 1;
  }

  .art-box { width: min(216px, 56vw); margin: clamp(16px, 3.6vw, 28px) auto clamp(4px, 2vw, 10px); }
  .art { display: block; overflow: visible; }

  .eyebrow {
    margin: 0 0 14px;
    font-size: 11.5px;
    font-weight: 700;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: #c9a227;
  }
  h1 {
    margin: 0 0 18px;
    font-family: "Cormorant Garamond", Georgia, serif;
    font-weight: 500;
    font-size: clamp(31px, 6.4vw, 52px);
    line-height: 1.08;
    letter-spacing: -0.01em;
    text-wrap: balance;
  }
  h1 em { font-style: italic; color: #e3c56a; }
  .lede {
    margin: 0 auto;
    max-width: 44ch;
    font-size: clamp(14.5px, 1.9vw, 16.5px);
    line-height: 1.68;
    color: rgba(246,243,234,0.74);
    text-wrap: pretty;
  }

  .rule {
    display: flex;
    align-items: center;
    gap: 12px;
    margin: clamp(28px, 5vw, 40px) auto clamp(20px, 4vw, 28px);
    max-width: 300px;
  }
  .rule i { flex: 1; height: 1px; background: linear-gradient(90deg, transparent, rgba(201,162,39,0.5)); }
  .rule i + i { background: linear-gradient(90deg, rgba(201,162,39,0.5), transparent); }
  .rule b { color: #c9a227; font-size: 9px; line-height: 1; }

  .contact { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; }
  .contact a {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 44px;
    padding: 10px 18px;
    border-radius: 12px;
    font-size: 14px;
    font-weight: 600;
    text-decoration: none;
    transition: filter 0.2s ease, background 0.2s ease, border-color 0.2s ease;
  }
  .contact .call { background: #c9a227; color: #0e2419; }
  .contact .call:hover { filter: brightness(1.08); }
  .contact .mail {
    border: 1px solid rgba(246,243,234,0.2);
    background: rgba(246,243,234,0.04);
    color: #f6f3ea;
  }
  .contact .mail:hover { background: rgba(246,243,234,0.09); border-color: rgba(201,162,39,0.45); }
  .contact svg { flex: 0 0 auto; }

  .addr {
    margin: clamp(18px, 3.5vw, 24px) 0 0;
    font-size: 13px;
    line-height: 1.6;
    color: rgba(246,243,234,0.62);
  }
  .addr a { color: inherit; text-decoration: none; border-bottom: 1px solid rgba(201,162,39,0.35); }
  .addr a:hover { color: #e3c56a; }
  .fine {
    margin: 14px 0 0;
    font-size: 11.5px;
    line-height: 1.6;
    /* 0.62 clears 4.5:1 on this green; the quieter greys on the old footer
       measured 2.75 and had to be lifted for exactly this reason */
    color: rgba(246,243,234,0.62);
  }

  @keyframes flicker {
    0%, 100% { transform: scaleY(1)   translateY(0);     opacity: 1; }
    28%      { transform: scaleY(1.07) translateY(-1.5px); opacity: 0.93; }
    54%      { transform: scaleY(0.95) translateY(1px);    opacity: 1; }
    76%      { transform: scaleY(1.04) translateY(-1px);   opacity: 0.96; }
  }
  @keyframes breathe { 0%, 100% { opacity: 0.85; } 50% { opacity: 1; } }
  @keyframes twinkle { 0%, 100% { opacity: 0.25; } 50% { opacity: 0.75; } }
  .flame { transform-origin: 108px 215px; animation: flicker 3.4s ease-in-out infinite; }
  .glow { animation: breathe 3.4s ease-in-out infinite; }
  .stars circle { animation: twinkle 3.6s ease-in-out infinite; }
  .stars circle:nth-child(2) { animation-duration: 4.4s; animation-delay: 0.7s; }
  .stars circle:nth-child(3) { animation-duration: 3s;   animation-delay: 1.2s; }
  .stars circle:nth-child(4) { animation-duration: 5s;   animation-delay: 0.3s; }

  @media (prefers-reduced-motion: reduce) {
    .flame, .glow, .stars circle { animation: none; }
  }

  /* A short phone, not a narrow one — the lantern is the tallest thing here
     and on a 667px screen it pushed the phone number below the fold. The
     message and both ways of reaching us have to land without scrolling;
     the drawing is what gives way. */
  @media (max-height: 760px) {
    body { padding-top: 22px; padding-bottom: 22px; }
    .art-box { width: min(166px, 42vw); margin-top: 12px; }
    h1 { font-size: clamp(27px, 5.6vw, 38px); margin-bottom: 14px; }
    .lede { font-size: 14px; line-height: 1.6; }
    .rule { margin: 20px auto 16px; }
    .addr { margin-top: 16px; }
  }
</style>
</head>
<body>
  <main class="wrap">
    <span class="plate">
      <img src="/assets/logo-icon.png" alt="" width="30" height="30">
      <b>${esc(ORG.name)}</b>
    </span>

    <div class="art-box">${LANTERN}</div>

    <p class="eyebrow">Temporarily offline</p>
    <h1>The lamp is down <em>off its hook.</em></h1>
    <p class="lede">
      We have taken the website down for a short while to work on it &mdash; it
      will be back shortly, insha&rsquo;Allah. Only the site is affected; the
      number below still reaches us.
    </p>

    <div class="rule" aria-hidden="true"><i></i><b>&#10022;</b><i></i></div>

    <div class="contact">
      <a class="call" href="${esc(ORG.phoneHref)}">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .3 1.9.6 2.8a2 2 0 0 1-.4 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.4 1.8.6 2.8.7a2 2 0 0 1 1.8 2z"/></svg>
        ${esc(ORG.phone)}
      </a>
      <a class="mail" href="${esc(ORG.emailHref)}">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 7 10 6 10-6"/></svg>
        ${esc(ORG.email)}
      </a>
    </div>

    <p class="addr"><a href="${esc(ORG.mapsUrl)}" target="_blank" rel="noopener noreferrer">${esc(ORG.address)}</a></p>
    <p class="fine">${esc(ORG.tagline)} &middot; CRA registered charity #${esc(ORG.charityReg)}</p>
  </main>
</body>
</html>`;
}
