"""Phase 2: pull job postings from each company's ATS and store them in SQLite.

Standalone and idempotent - safe to re-run. Only inserts postings that aren't
already in the DB (matched by company+id), so re-running never touches
existing rows (including ones already scored by filter_jobs.py).

Usage:
    python pull_jobs.py            # pull all companies, print a summary
    python pull_jobs.py --validate # just check each board token resolves, no writes
"""

import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path

import requests

from db import connect

COMPANIES_PATH = Path(__file__).parent / "companies.json"
REQUEST_TIMEOUT = 20

# Only fetch descriptions/store postings that look like software engineering
# roles - keeps the DB and the downstream LLM filtering bill small. Loosely
# matched against the job title.
TITLE_KEYWORDS = re.compile(
    r"engineer|developer|\bsde\b|\bswe\b|programmer", re.IGNORECASE
)
TITLE_EXCLUDES = re.compile(
    r"intern|internship|co-op|apprentice", re.IGNORECASE
)


def load_companies():
    data = json.loads(COMPANIES_PATH.read_text())
    return [c for c in data["companies"] if c["ats_type"] != "manual"]


def is_relevant_title(title: str) -> bool:
    return bool(TITLE_KEYWORDS.search(title)) and not TITLE_EXCLUDES.search(title)


def fetch_greenhouse(token: str):
    url = f"https://boards-api.greenhouse.io/v1/boards/{token}/jobs?content=true"
    resp = requests.get(url, timeout=REQUEST_TIMEOUT)
    resp.raise_for_status()
    jobs = resp.json().get("jobs", [])
    out = []
    for j in jobs:
        out.append({
            "id": str(j["id"]),
            "title": j.get("title", ""),
            "location": (j.get("location") or {}).get("name", ""),
            "url": j.get("absolute_url", ""),
            "description": j.get("content", "") or "",
            "posted_date": j.get("first_published") or j.get("updated_at", ""),
        })
    return out


def fetch_lever(token: str):
    url = f"https://api.lever.co/v0/postings/{token}?mode=json"
    resp = requests.get(url, timeout=REQUEST_TIMEOUT)
    resp.raise_for_status()
    jobs = resp.json()
    out = []
    for j in jobs:
        categories = j.get("categories", {}) or {}
        created = j.get("createdAt")
        posted_date = ""
        if created:
            try:
                posted_date = datetime.fromtimestamp(
                    int(created) / 1000, tz=timezone.utc
                ).isoformat()
            except (ValueError, TypeError):
                posted_date = ""
        out.append({
            "id": str(j["id"]),
            "title": j.get("text", ""),
            "location": categories.get("location", ""),
            "url": j.get("hostedUrl", ""),
            "description": j.get("descriptionPlain") or j.get("description", "") or "",
            "posted_date": posted_date,
        })
    return out


def fetch_ashby(token: str):
    url = f"https://api.ashbyhq.com/posting-api/job-board/{token}"
    resp = requests.get(url, timeout=REQUEST_TIMEOUT)
    resp.raise_for_status()
    jobs = resp.json().get("jobs", [])
    out = []
    for j in jobs:
        out.append({
            "id": str(j["id"]),
            "title": j.get("title", ""),
            "location": j.get("location", ""),
            "url": j.get("jobUrl", ""),
            "description": j.get("descriptionPlain") or j.get("descriptionHtml", "") or "",
            "posted_date": j.get("publishedAt", ""),
        })
    return out


FETCHERS = {
    "greenhouse": fetch_greenhouse,
    "lever": fetch_lever,
    "ashby": fetch_ashby,
}


def pull_company(company: dict, validate_only: bool = False):
    ats_type = company["ats_type"]
    token = company["board_token"]
    fetcher = FETCHERS[ats_type]
    jobs = fetcher(token)
    if validate_only:
        return len(jobs), 0
    relevant = [j for j in jobs if is_relevant_title(j["title"])]
    return len(jobs), relevant


def run(validate_only: bool = False):
    companies = load_companies()
    now = datetime.now(timezone.utc).isoformat()

    conn = None if validate_only else connect()
    total_fetched = 0
    total_inserted = 0
    failures = []

    for company in companies:
        name = company["name"]
        try:
            if validate_only:
                total, _ = pull_company(company, validate_only=True)
                print(f"OK   {name:20s} ({company['ats_type']}/{company['board_token']}): {total} jobs")
                continue

            total, relevant = pull_company(company)
            total_fetched += total
            inserted = 0
            for j in relevant:
                cur = conn.execute(
                    "INSERT OR IGNORE INTO jobs "
                    "(company, id, title, location, url, description, posted_date, first_seen) "
                    "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                    (name, j["id"], j["title"], j["location"], j["url"],
                     j["description"], j["posted_date"], now),
                )
                inserted += cur.rowcount
            conn.commit()
            total_inserted += inserted
            print(f"OK   {name:20s}: {total} total postings, {len(relevant)} engineering roles, {inserted} new")
        except requests.RequestException as e:
            failures.append(name)
            print(f"FAIL {name:20s}: {e}")
        except (KeyError, ValueError, json.JSONDecodeError) as e:
            failures.append(name)
            print(f"FAIL {name:20s}: unexpected response shape - {e}")

    if conn:
        conn.close()

    if not validate_only:
        print(f"\nTotal: {total_fetched} postings fetched, {total_inserted} new rows inserted.")
    if failures:
        print(f"\n{len(failures)} companies failed - check their board_token in companies.json: {', '.join(failures)}")

    return len(failures) == 0


if __name__ == "__main__":
    validate = "--validate" in sys.argv
    ok = run(validate_only=validate)
    sys.exit(0 if ok else 1)
