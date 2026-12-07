# Replacing the WordPress site at mahamudra.com with the Next.js app

This guide moves **mahamudra.com** from the current WordPress site to the
Next.js app that now runs at **new.mahamudra.com**, on the same GoDaddy cPanel
account.

Because both sites are on the same server, **you don't need to change DNS**.
The switch is:

1. Move the WordPress files out of the domain's document root.
2. Attach a cPanel Node.js app to `mahamudra.com`.
3. Point the deploy pipeline at the new folder.

Email, the database and the domain registration are not affected.

| | Before | After |
|---|---|---|
| `mahamudra.com` | WordPress (PHP) in `/home/mahamudr/public_html` | Next.js (Node.js app) in `/home/mahamudr/mahamudra.com` |
| `new.mahamudra.com` | Next.js test site | Redirect to `mahamudra.com` (or keep as staging) |
| WordPress files | `public_html` | Archived in `/home/mahamudr/wordpress-archive` |

> **Paths:** this guide assumes the cPanel user is `mahamudr` and that
> `mahamudra.com` is the account's primary domain (document root
> `public_html`). Check this in **cPanel → Domains**. If the document root is
> different, use that path wherever this guide says `public_html`.

**Estimated time:** prepare 1–3 days ahead (Phases 1–3). The cut-over itself
(Phases 4–7) takes 30–60 minutes and can be undone (Phase 10).

---

## Phase 1: Make the Next.js app ready to replace the live site

Do these first and test them on `new.mahamudra.com`. Don't switch the domain
until every box is ticked.

### 1.1 Fix the go-live blockers in the code

- [ ] **Registration form must work for visitors.** In `src/middleware.ts`,
  add `"/api/registrations"` to `isPublicRoute`. Right now the form posts to
  `/api/registrations` but the public list has `/api/register`, so visitors
  are sent to sign-in.
- [ ] **Unknown URLs must return 404, not a sign-in page.** Middleware
  currently forces sign-in on any route not in the public list. After the
  switch, Google and old bookmarks will request old WordPress URLs. They
  should get a redirect or a 404, never a login screen. The simplest fix is
  to protect only admin routes:

  ```ts
  // src/middleware.ts
  import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
  import { NextResponse } from "next/server";

  const isAdminRoute = createRouteMatcher(["/admin(.*)", "/api/admin(.*)"]);

  export default clerkMiddleware(async (auth, req) => {
    if (!isAdminRoute(req)) return NextResponse.next();

    const { userId, sessionClaims, redirectToSignIn } = await auth();
    if (!userId) return redirectToSignIn({ returnBackUrl: req.url });

    const role = (sessionClaims?.metadata as { role?: string } | undefined)?.role;
    if (role && role !== "admin") {
      return NextResponse.redirect(new URL("/admin/unauthorized", req.url));
    }
    return NextResponse.next();
  });

  export const config = {
    matcher: ["/((?!_next|.*\\..*).*)", "/(api|trpc)(.*)"],
  };
  ```
  The admin layout and every admin API route still call `requireAdmin()`, so
  the admin area stays protected.
- [ ] **Save all registration fields.** Add `age`, `gender`, `address` and
  `profession` to `registrationSchema` (`src/lib/validation.ts`) and to
  `createRegistration()` (`src/server/services/registration.service.ts`).

### 1.2 Replace sample content with real content

- [ ] Remove the seed/sample programs, teachers and testimonials (Unsplash
  placeholder images), or edit them to real ones.
- [ ] Add the real programs from **/admin → Programs**.
- [ ] Check every page against the WordPress site: About Us, Code of
  Conduct, Support Us (bank/donation details), Contact Us (address, phone,
  email). Anything on WordPress you still want must exist on the new site
  before WordPress goes offline.

### 1.3 Test on new.mahamudra.com

- [ ] Home page loads, all carousels show data.
- [ ] Registration form submits **while signed out**, and the entry appears
  in **/admin → Registrations** with all fields.
- [ ] Contact form submits while signed out.
- [ ] Admin sign-in works; non-admins see `/admin/unauthorized`.
- [ ] Pages look correct on a phone.
- [ ] Visiting a made-up URL (e.g. `/does-not-exist`) shows a 404 page, not
  sign-in.

---

## Phase 2: Collect everything you need from WordPress

### 2.1 Full backup (required)

1. **cPanel → Files → Backup Wizard → Back Up → Full Backup.** Choose "Home
   Directory" as the destination. Download the `.tar.gz` to your computer when
   it's ready.
2. Also download the WordPress database by itself: **cPanel → Databases →
   phpMyAdmin** → select the WordPress database (its name is in
   `public_html/wp-config.php`, `DB_NAME`) → **Export → Quick → SQL → Go**.
3. Keep both files somewhere safe, off the server (your computer plus cloud
   storage).

### 2.2 List every public WordPress URL

You need this list to set up redirects so search rankings and old links keep
working.

1. Open the WordPress sitemap in a browser. Try these until one works:
   - `https://mahamudra.com/wp-sitemap.xml` (built into WordPress)
   - `https://mahamudra.com/sitemap_index.xml` (Yoast / Rank Math)
   - `https://mahamudra.com/sitemap.xml`
2. Copy every page and post URL into a spreadsheet.
3. If you use **Google Search Console**, open **Performance → Pages** and
   export the top pages. These matter most.
4. Next to each old URL, write the new URL it should go to, for example:

| Old WordPress URL | New Next.js URL |
|---|---|
| `/about/` | `/about-us` |
| `/contact/` | `/contact-us` |
| `/register/` or `/registration-form/` | `/registration` |
| `/donate/` | `/support-us` |
| `/code-of-conduct/` | `/code-of-conduct` (same, no redirect needed) |
| `/retreats/some-retreat/` | `/` or `/registration` |
| `/category/news/`, `/2024/05/some-post/` | `/` (or a new page if worth keeping) |

### 2.3 Export data that only exists in WordPress

Check WordPress admin for data you may still need and export it:

- [ ] Contact form submissions (Contact Form 7 + Flamingo, WPForms, etc.)
- [ ] Registration/booking submissions from WordPress plugins
- [ ] Donation records
- [ ] Newsletter subscribers
- [ ] Images in **Media Library** you want to reuse. Download them, put the
  ones you need in `public/images/`, and commit.

### 2.4 Check email (so you don't break it)

**cPanel → Email Accounts.** If addresses like `info@mahamudra.com` are listed,
email is hosted here. This guide doesn't touch MX/DNS records, so email keeps
working. Just don't delete the domain or change its DNS zone.

---

## Phase 3: Prepare the production settings

### 3.1 Add old-URL redirects to the Next.js app

Edit `next.config.mjs`, using your table from step 2.2:

```js
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  images: {
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
  },

  async redirects() {
    return [
      // www and the old test subdomain → main domain
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.mahamudra.com" }],
        destination: "https://mahamudra.com/:path*",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "new.mahamudra.com" }],
        destination: "https://mahamudra.com/:path*",
        permanent: true,
      },

      // Old WordPress pages → new pages (edit to match your list)
      { source: "/about", destination: "/about-us", permanent: true },
      { source: "/contact", destination: "/contact-us", permanent: true },
      { source: "/donate", destination: "/support-us", permanent: true },

      // WordPress system URLs
      { source: "/wp-admin/:path*", destination: "/", permanent: true },
      { source: "/wp-login.php", destination: "/", permanent: true },
      { source: "/feed/:path*", destination: "/", permanent: true },
      { source: "/category/:path*", destination: "/", permanent: true },
      { source: "/tag/:path*", destination: "/", permanent: true },
    ];
  },
};

export default nextConfig;
```

Notes:

- Next.js removes trailing slashes automatically, so `/about/` becomes
  `/about` and then redirects to `/about-us`. You only need the version
  without the slash.
- **Add the `new.mahamudra.com` rule only if you won't keep the subdomain as
  a staging site** (see Phase 9).
- **Optional:** if other websites link directly to WordPress images
  (`/wp-content/uploads/...`), copy the `wp-content/uploads` folder from the
  backup to `public/wp-content/uploads` so those links keep working.

### 3.2 Add a sitemap and robots.txt

Create `src/app/sitemap.ts`:

```ts
import type { MetadataRoute } from "next";

const BASE = "https://mahamudra.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/about-us", "/registration", "/code-of-conduct", "/support-us", "/contact-us"].map(
    (path) => ({ url: `${BASE}${path}`, lastModified: new Date() })
  );
}
```

Create `src/app/robots.ts`:

```ts
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api"] },
    sitemap: "https://mahamudra.com/sitemap.xml",
  };
}
```

In `src/app/layout.tsx`, add `metadataBase` so social-share links use the
right domain:

```ts
export const metadata: Metadata = {
  metadataBase: new URL("https://mahamudra.com"),
  title: "Mahamudra — Meditation Retreats & Practice",
  description: "…",
};
```

Commit and push these to `main`. They will deploy to `new.mahamudra.com`
first, so you can test the redirects there.

### 3.3 Switch Clerk to a production instance

The current keys (`pk_test_…` / `sk_test_…`) are a **development** instance.
Development instances show a "Development mode" badge, have usage limits, and
are not meant for a live domain.

1. **Clerk Dashboard →** your application **→ Create production instance**
   (top switcher "Development" → "Production"). Choose to clone settings
   from development.
2. Set the production domain to **`mahamudra.com`**.
3. Clerk shows several **DNS records** (CNAMEs such as `clerk`, `accounts`,
   `clkmail`, `clk._domainkey`, `clk2._domainkey`). Add each one in
   **cPanel → Domains → Zone Editor → mahamudra.com → + Add Record →
   CNAME**, exactly as Clerk shows them.
   (If your DNS is managed at GoDaddy's domain panel instead of cPanel, add
   them there.)
4. Wait until Clerk shows all records **Verified** (minutes to a few hours),
   then click **Deploy certificates**.
5. Copy the production **`pk_live_…`** and **`sk_live_…`** keys.
6. **Recreate admin users.** Users don't move from development to
   production. Sign up again on the live site once it's up, then in the
   **production** instance set Public metadata to `{ "role": "admin" }`. Also
   add the session token claim
   `{ "metadata": "{{user.public_metadata}}" }` under **Sessions → Customize
   session token** in the production instance.

> Don't put the live keys into GitHub/cPanel until cut-over day (Phase 5).
> Production keys only work on `mahamudra.com`, so `new.mahamudra.com` would
> stop working if you switched early.

### 3.4 Pick a quiet time

Choose a low-traffic time, such as late evening in Nepal time. Tell anyone
who edits the WordPress site not to make changes from now on.

---

## Phase 4: Cut-over, part 1: take WordPress off the domain

Use **cPanel → Terminal** (or SSH) for speed. File Manager works too; the
equivalent clicks are listed below each command.

### 4.1 Archive the WordPress files

```bash
cd /home/mahamudr
mkdir -p wordpress-archive
shopt -s dotglob
mv public_html/* wordpress-archive/
shopt -u dotglob
```

```bash
mkdir -p public_html/.well-known
cp -a wordpress-archive/.well-known/. public_html/.well-known/ 2>/dev/null || true
```

What this does: moves everything (including hidden files like `.htaccess`)
from `public_html` into `wordpress-archive`, leaving `public_html` empty. It
then puts back `.well-known`, which cPanel uses for SSL certificate renewal.

*File Manager:* open `public_html` → **Settings → Show Hidden Files** →
**Select All** → **Move** → `/wordpress-archive`. Then move the `.well-known`
folder back into `public_html`.

> **Don't delete the `public_html` folder itself**, only its contents. Don't
> delete the WordPress MySQL database. You need both for rollback.

`mahamudra.com` now shows an empty directory listing or a 403 error. That's
expected for the next few minutes.

---

## Phase 5: Cut-over, part 2: create the Node.js app for mahamudra.com

### 5.1 Create the application

**cPanel → Software → Setup Node.js App → + Create Application**

| Field | Value |
|---|---|
| Node.js version | **20.x** (same as CI) |
| Application mode | **Production** |
| Application root | `mahamudra.com` (creates `/home/mahamudr/mahamudra.com`) |
| Application URL | choose **mahamudra.com** from the dropdown, leave the path empty |
| Application startup file | `server.js` |
| Passenger log file | `/home/mahamudr/logs/mahamudra.com.log` (optional, helps debugging) |

Add **Environment variables** (click **+ Add Variable** for each):

| Name | Value |
|---|---|
| `NODE_ENV` | `production` |
| `DATABASE_URL` | same as the current site |
| `DIRECT_URL` | same as the current site |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | `pk_live_…` (production, from 3.3) |
| `CLERK_SECRET_KEY` | `sk_live_…` (production, from 3.3) |

Click **Create**.

cPanel now writes a `.htaccess` into `public_html` with a block like this.
**Don't edit or delete it:**

```
# DO NOT REMOVE. CLOUDLINUX PASSENGER CONFIGURATION BEGIN
PassengerAppRoot "/home/mahamudr/mahamudra.com"
PassengerBaseURI "/"
PassengerNodejs "/home/mahamudr/nodevenv/mahamudra.com/20/bin/node"
PassengerAppType node
PassengerStartupFile server.js
# DO NOT REMOVE. CLOUDLINUX PASSENGER CONFIGURATION END
```

Check that `public_html/.htaccess` has **no** leftover WordPress lines
(`# BEGIN WordPress … RewriteRule . /index.php`). Phase 4 should have moved
them out, so the file should contain only the block above.

### 5.2 Update GitHub settings for production

In **GitHub → repository → Settings → Environments → production**:

1. Add **secrets**. Secrets are hidden; variables are visible in plain text.
   - `CLERK_SECRET_KEY` = `sk_live_…`
   - `DATABASE_URL`, `DIRECT_URL` (move them from Variables to Secrets)
2. Update the **variable** `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` = `pk_live_…`.
   It's public by design, and Next.js bakes it into the build, so it must be
   set in CI, not only in cPanel.
3. Add a **variable** `APP_DIR` = `/home/mahamudr/mahamudra.com`.
4. Delete the old plain-text variables `CLERK_SECRET_KEY`, `DATABASE_URL`
   and `DIRECT_URL` once the secrets exist.

### 5.3 Point the workflows at the new folder

In `.github/workflows/ci.yml`, change the four env references from
`vars.` to `secrets.` for the secret values. The publishable key stays
`vars.`:

```yaml
        env:
          DATABASE_URL: ${{ secrets.DATABASE_URL }}
          DIRECT_URL: ${{ secrets.DIRECT_URL }}
          NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: ${{ vars.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY }}
          CLERK_SECRET_KEY: ${{ secrets.CLERK_SECRET_KEY }}
```

(Do this in the "Verify environment variables", "Generate Prisma Client" and
"Build Next.js application" steps.)

In `.github/workflows/cd.yml`, replace the `script:` of the **Extract and
restart on GoDaddy** step with:

```yaml
          script: |
            set -e
            APP_DIR="${{ vars.APP_DIR }}"
            cd /home/mahamudr
            rm -rf release-new
            mkdir -p release-new
            tar -xzf deploy.tar.gz -C release-new
            rm deploy.tar.gz

            rm -rf "$APP_DIR/.next" "$APP_DIR/node_modules"
            cp -a release-new/. "$APP_DIR/"
            rm -rf release-new

            mkdir -p "$APP_DIR/tmp"
            touch "$APP_DIR/tmp/restart.txt"
```

Also change the last step's message:

```yaml
      - name: Deployment summary
        run: echo "Deployed commit ${{ github.event.workflow_run.head_sha }} to mahamudra.com"
```

### 5.4 Deploy

Commit and push the workflow changes to `main`. CI builds with the live
Clerk key, then CD uploads to `/home/mahamudr/mahamudra.com` and restarts the
app. Watch both runs in **GitHub → Actions**.

*If you can't wait for CI:* follow "Manual deployment to cPanel" in
`README.md`, but extract the zip into `/home/mahamudr/mahamudra.com` instead.
Build with `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_…` set locally.

### 5.5 Apply database migrations (only if the schema changed)

The live site uses the same database as `new.mahamudra.com`, so normally
nothing is needed. If you changed `schema.prisma`, run this from your
computer with the production `DIRECT_URL` in `.env`:

```bash
npx prisma migrate deploy
```

### 5.6 Restart

**Setup Node.js App → mahamudra.com → Restart.** (CD already touched
`tmp/restart.txt`, but restarting here also picks up the env vars from 5.1.)

---

## Phase 6: HTTPS and www

1. **cPanel → Security → SSL/TLS Status.** Make sure `mahamudra.com` and
   `www.mahamudra.com` have valid certificates. If not, click **Run
   AutoSSL** and wait a few minutes.
2. **cPanel → Domains →** turn on **Force HTTPS Redirect** for
   `mahamudra.com`.
3. `www.mahamudra.com` → `mahamudra.com` is handled by the `has: host`
   redirect from step 3.1.

---

## Phase 7: Check everything (right after cut-over)

Open a **private/incognito** window so old WordPress caches and cookies don't
interfere.

- [ ] `https://mahamudra.com` shows the Next.js home page with all carousels.
- [ ] All six public pages load from the navbar.
- [ ] Submit the **registration form signed out**; check it in
  `/admin → Registrations`.
- [ ] Submit the **contact form**; check it in `/admin → Messages`.
- [ ] Sign up/sign in with your admin account (production Clerk), set the
  admin role (3.3 step 6), and open `/admin`.
- [ ] No "Development mode" Clerk badge.
- [ ] Padlock shows a valid certificate.
- [ ] Redirects work. From a terminal:
  ```bash
  curl -sI http://mahamudra.com | grep -i -E "^(HTTP|location)"
  ```
  ```bash
  curl -sI https://www.mahamudra.com/about | grep -i -E "^(HTTP|location)"
  ```
  ```bash
  curl -sI https://mahamudra.com/about | grep -i -E "^(HTTP|location)"
  ```
  Each should return a `301`/`308` with the expected `location:`.
- [ ] `https://mahamudra.com/sitemap.xml` and `/robots.txt` load.
- [ ] A made-up URL shows a 404, not a sign-in page.
- [ ] Send a test email to and from your `@mahamudra.com` address.

If something is broken and you can't fix it quickly, roll back (Phase 10).

---

## Phase 8: Tell Google (same day)

1. **Google Search Console** (https://search.google.com/search-console):
   add or open the `mahamudra.com` property. A **Domain** property verified
   by a DNS TXT record in cPanel Zone Editor is best.
2. **Sitemaps →** submit `https://mahamudra.com/sitemap.xml`. Remove the old
   WordPress sitemap entries.
3. **URL Inspection →** inspect the home page and the main pages → **Request
   indexing**.
4. Over the next 2–4 weeks, check **Pages → Not found (404)**. Add redirects
   in `next.config.mjs` for any old URLs that still get traffic.
5. Update the website link anywhere else it appears (Google Business
   Profile, Facebook, Instagram, YouTube, email signatures).

---

## Phase 9: Clean up (after 2–4 stable weeks)

- [ ] **`new.mahamudra.com`:** choose one option.
  - **Retire it.** In **Setup Node.js App**, stop and delete the
    `new.mahamudra.com` app, then add **cPanel → Domains → Redirects**:
    `new.mahamudra.com` → `https://mahamudra.com` (301).
  - **Keep it as staging.** Deploy the `develop` branch there with
    development Clerk keys, and make sure it isn't indexed (add a
    `robots.ts` that disallows everything when the host isn't
    `mahamudra.com`, or protect it with **cPanel → Directory Privacy**).
    You'd need a second CD job for this.
- [ ] Remove WordPress **cron jobs** (**cPanel → Cron Jobs**) that reference
  `wp-cron.php` or `public_html`.
- [ ] After a final backup, delete the WordPress database and its MySQL user
  (**cPanel → MySQL Databases**).
- [ ] Delete `/home/mahamudr/wordpress-archive` (keep the downloaded backup
  from 2.1 on your computer for at least a year).
- [ ] Cancel WordPress-only paid services (premium plugins/themes, WordPress
  backup or security services).
- [ ] Keep the redirects in `next.config.mjs` for **at least a year**.

---

## Phase 10: Rollback (if the new site has a serious problem)

You can restore WordPress in about 5 minutes, as long as you haven't done
Phase 9:

1. **Setup Node.js App →** `mahamudra.com` → **Stop App**, then **Destroy**
   (the code in `/home/mahamudr/mahamudra.com` stays). This removes the
   Passenger block from `public_html/.htaccess`.
2. Put WordPress back:
   ```bash
   cd /home/mahamudr
   ```
   ```bash
   rm -f public_html/.htaccess
   ```
   ```bash
   shopt -s dotglob && cp -a wordpress-archive/* public_html/ && shopt -u dotglob
   ```
3. Visit `https://mahamudra.com`. WordPress is back, with its original
   database.
4. Fix the problem on `new.mahamudra.com`, then repeat from Phase 4.

---

## Troubleshooting

| Symptom | Likely cause / fix |
|---|---|
| `503 Service Unavailable` or "Incomplete response received from application" | The app crashed on start. Check the Passenger log file from 5.1 or `/home/mahamudr/mahamudra.com/stderr.log`. Usually a missing env var or a missing `server.js` (bundle extracted into a subfolder instead of the app root). |
| WordPress page still appears | Browser or CDN cache. Try incognito. Make sure `public_html` contains no `index.php` and `.htaccess` contains only the Passenger block. |
| `Prisma Client could not locate the Query Engine` | See README → Troubleshooting. Rebuild in CI so `debian-openssl-1.0.x` is included. |
| Clerk error "Production keys are only allowed for domain mahamudra.com" | You're on `new.mahamudra.com` or `www` with live keys. Use the main domain; `www` should redirect. |
| Clerk sign-in fails right after switching | DNS records from 3.3 aren't verified yet. Check the Clerk dashboard → Domains. |
| Forms return 401 / redirect to sign-in | Middleware fix from 1.1 isn't deployed. |
| Images missing | Images must be in `public/` in the repo, or served from an allowed host in `next.config.mjs`. |
| SSL certificate didn't renew | Run **SSL/TLS Status → Run AutoSSL**. Check `public_html/.well-known` exists. If AutoSSL still fails, contact GoDaddy support and ask them to use DNS-based validation for the domain. |
| Emails stopped | Something changed the MX records or DNS zone. Compare **Zone Editor** with your pre-change state. Nothing in this guide changes MX records. |
