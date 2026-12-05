# VIRUPPAM — TiDB Cloud Serverless + Vercel Deployment Guide

Follow these steps to store all VIRUPPAM Admin Panel data (stock, offers, sub-admins, orders, pressing batches, distributor enquiries, contact messages, subscribers, settings & audit logs) in **TiDB Cloud Serverless (free tier available)** and connect it to **Vercel**.

---

## Step 1 — Create a Free TiDB Cloud Serverless Cluster

1. Go to [https://tidbcloud.com](https://tidbcloud.com) and sign in (Google, GitHub, or email).
2. Click **Create Cluster** → choose **Starter / Serverless** (free tier includes 5 GiB storage + 50M Request Units/month).
3. **Cloud Provider & Region:** Pick **AWS → Singapore (`ap-southeast-1`)** or **Mumbai (`ap-south-1`)** (closest to Tamil Nadu & Vercel `bom1`/`sin1` regions for fastest response).
4. **Cluster Name:** `viruppam-db` → click **Create**.
5. Wait ~30 seconds until status shows **Available**.

---

## Step 2 — Copy Your TiDB Connection String & Password

1. Inside your cluster page, click **Connect** (top right).
2. Set:
   - **Connection Type:** `Public`
   - **Connect With:** `Node.js` (or `mysql2` / `General`)
3. Click **Generate Password** — **copy and save it immediately** (TiDB only shows it once!).
4. Note the values (or the single `mysql://...` URL):
   - **Host:** e.g. `gateway01.ap-southeast-1.prod.aws.tidbcloud.com`
   - **Port:** `4000`
   - **Username:** e.g. `3aBcDeFgHiJk.root`
   - **Password:** `<your generated password>`
   - **Database:** `viruppam`

> **IP Allowlist:** TiDB Cloud Serverless uses `Public` endpoint with TLS 1.2+ encryption enabled by default (`0.0.0.0/0`), which works smoothly with Vercel's dynamic serverless IPs.

---

## Step 3 — Add Credentials to Local `.env` & Create the Tables

1. Open `/home/user/.env` (this file is **ignored by `.gitignore`** so it will NOT be pushed to GitHub).
2. Fill in **Option A (`DATABASE_URL`)** — *or* **Option B (`TIDB_HOST`, `TIDB_USER`, `TIDB_PASSWORD`)**:

```env
# Option A (recommended)
DATABASE_URL="mysql://YOUR_USER:YOUR_PASSWORD@gateway01.ap-southeast-1.prod.aws.tidbcloud.com:4000/viruppam?ssl=%7B%22rejectUnauthorized%22%3Atrue%7D"

# Strong random secret for signing HttpOnly admin session cookies
SESSION_SECRET="<paste 64-char hex from command below>"

# Initial Super Admin account (hashed with salted scrypt in DB)
ADMIN_EMAIL="ennembodi@gmail.com"
ADMIN_PASSWORD="bodi9965"
ADMIN_NAME="VIRUPPAM Owner"
```

Generate a strong `SESSION_SECRET` for production:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

3. Now create all **11 tables** and seed the super admin + 15 VIRUPPAM oil SKUs using **either** method:

### Method A — One Command (Recommended)
```bash
npm run db:init
```
This script creates database `viruppam`, applies `database/schema.sql`, hashes your `ADMIN_PASSWORD` with salted `scrypt`, and inserts all 15 oil SKUs + default settings idempotently.

### Method B — Paste SQL into TiDB Cloud Web Console
1. In TiDB Cloud dashboard → open **SQL Editor** in the left menu.
2. Open `database/schema.sql` from this project, copy all SQL, paste it in the editor, and click **Run**.
3. The first time you visit `/admin/login` and sign in on Vercel, the app **automatically seeds** the initial Super Admin (`ADMIN_EMAIL` / `ADMIN_PASSWORD`), 15 oil SKUs, sample offers, batches, and settings if `admin_users` is empty!

> **URL-encoding note:** If your TiDB password contains special characters like `@`, `#`, `/`, `%`, or `?`, either URL-encode them inside `DATABASE_URL` **or** leave `DATABASE_URL=""` and use the separate `TIDB_HOST`, `TIDB_PORT`, `TIDB_USER`, `TIDB_PASSWORD`, `TIDB_DATABASE`, `TIDB_SSL="true"` variables instead (safer with special characters!).

---

## Step 4 — Connect GitHub & Add Environment Variables in Vercel

1. Push your Next.js code to GitHub (`.gitignore` automatically skips `.env`, `node_modules`, `.next`, and `data/local-db.json` while keeping `.env.example` and `database/schema.sql`).
2. Go to [https://vercel.com/dashboard](https://vercel.com/dashboard) → open your **viruppam** project (or **Add New → Project** → import repo).
3. Go to **Settings → Environment Variables**.
4. Add each variable for **Production** (and Preview if desired):

| Key | Value |
| --- | --- |
| `DATABASE_URL` | `mysql://USER:PASS@HOST:4000/viruppam?ssl=%7B%22rejectUnauthorized%22%3Atrue%7D` *(or use `TIDB_HOST`, `TIDB_PORT`, `TIDB_USER`, `TIDB_PASSWORD`, `TIDB_DATABASE`, `TIDB_SSL`)* |
| `SESSION_SECRET` | Your fresh 64-char random hex string |
| `ADMIN_EMAIL` | `ennembodi@gmail.com` |
| `ADMIN_PASSWORD` | Your initial admin password *(change inside `/admin?tab=settings` after first login!)* |
| `ADMIN_NAME` | `VIRUPPAM Owner` |
| `NEXT_PUBLIC_SITE_URL` | `https://viruppam.vercel.app` |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | `917639781546` |

*(Optional: Under **Settings → Functions → Function Region**, pick **Mumbai `bom1`** or **Singapore `sin1`** to match your TiDB cluster region for ~10–25ms database latency!)*

5. Go to **Deployments → Redeploy** (or push a new commit).

---

## Step 5 — Verify Live TiDB Connection

1. Open `https://viruppam.vercel.app/admin/login`.
2. Sign in with `ennembodi@gmail.com` and your password.
3. Check the top-right status pill — it should show **`TiDB Cloud · Live`** in green!
4. Open **Settings & TiDB** in the left sidebar → click **Test Connection** to see TiDB engine version and latency in milliseconds.
5. Submit a test enquiry on your public `/distributor` or `/contact` page and confirm it appears instantly inside **Distributors** / **Inbox & Subscribers** in the Admin Panel!
6. **Recommended Security Step:** Inside **Settings & TiDB → Change My Password**, update the default password to a strong unique password once live.
