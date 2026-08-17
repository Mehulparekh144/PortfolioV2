# Remote Job Tracker

Pulls new job postings from ~27 target companies' ATS APIs, filters them
against your criteria with Claude Haiku, and writes a markdown digest.

## Filter criteria

- Fully remote-first (not hybrid, not "select roles only")
- India / Mumbai-eligible
- Product-first engineering org (not IT services / staffing)
- Good work-life balance signals in the posting
- Software engineer roles, mid-to-senior level

## How it works

1. **`companies.json`** — one-time ATS mapping for each company (Greenhouse /
   Lever / Ashby board tokens). Companies without a standard ATS API are
   marked `"ats_type": "manual"` and skipped by the puller.
2. **`pull_jobs.py`** — hits each board's public JSON API, keeps only
   postings that look like engineering roles by title, and inserts new ones
   into `jobs.db` (SQLite). Dedup key is `(company, id)`, so it's safe to
   re-run any time.
3. **`filter_jobs.py`** — sends every unscored posting to Claude Haiku
   (`claude-haiku-4-5-20251001`) with the filter criteria and stores
   `match` / `reason` / `remote_confidence` back on the row. Only rows with
   `match IS NULL` are processed, so re-runs are cheap.
4. **`digest.py`** — writes `digest.md` with everything matched in the last
   24h (`--hours N` to widen the window).
5. **`run_daily.py`** — runs all three phases in order. This is what the
   scheduled workflow calls.

## Local setup

```bash
cd job-tracker
pip install -r requirements.txt
cp .env.example .env   # fill in ANTHROPIC_API_KEY
python pull_jobs.py --validate   # sanity-check every board token resolves
python pull_jobs.py
python filter_jobs.py
python digest.py
cat digest.md
```

Because ATS mapping in `companies.json` was researched without live access to
the ATS APIs, run `python pull_jobs.py --validate` first — it hits every
board and reports which tokens are wrong without writing to the DB. Two
tokens are flagged `"verified": false` in `companies.json` (Chargebee,
Supabase) as the ones most likely to need a fix; several companies are
already marked `"ats_type": "manual"` because they don't run on a standard
ATS (Workday, SmartRecruiters, Trakstar, or fully custom — see the `note`
field on each).

## Scheduling

`.github/workflows/job-tracker.yml` runs `run_daily.py` once a day (03:00 UTC
/ 08:30 IST) via GitHub Actions, then commits the updated `jobs.db` and
`digest.md` back to the repo — this is the $0 storage approach from the plan
(no external DB/hosting needed). Add your key as a repo secret:

Settings → Secrets and variables → Actions → New repository secret →
`ANTHROPIC_API_KEY`

You can also trigger it manually from the Actions tab (`workflow_dispatch`).

## Cost

Haiku calls are the only recurring cost. At ~30-60 relevant postings/day
across 27 companies (after the title pre-filter), each call is a few hundred
input tokens + a small JSON output — this comfortably stays in the $0-5/month
range described in the plan. GitHub Actions on a public/free-tier repo costs
nothing for a job this short.

## Extending delivery

`digest.md` is the v1 delivery mechanism. To add email (Resend free tier) or
Telegram, add a step at the end of `run_daily.py` that reads `digest.md` and
sends it — the pipeline doesn't need to change.
