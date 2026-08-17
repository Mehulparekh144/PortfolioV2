"""Phase 3: score unscored postings against the filter criteria using Claude Haiku.

Only processes rows where match IS NULL, so re-running is cheap and safe.

Usage:
    python filter_jobs.py
"""

import concurrent.futures
import json
import os
import sys
from datetime import datetime, timezone

from anthropic import Anthropic

from db import connect

MODEL = "claude-haiku-4-5-20251001"
MAX_WORKERS = 5
DESCRIPTION_CHAR_LIMIT = 6000  # keep prompts (and cost) small

FILTER_CRITERIA = """\
- Fully remote-first (not hybrid, not "remote-eligible in select roles only")
- India / Mumbai-eligible specifically (the candidate is based in Mumbai, India)
- Product-first engineering org (not IT services / staffing / consulting shops)
- Signals of good work-life balance in the posting language
- Software engineer roles, mid-to-senior level (not intern, not entry-level new-grad,
  not principal/staff-only unless the title also fits mid/senior)"""

SYSTEM_PROMPT = f"""You are screening job postings for a candidate with this criteria:

{FILTER_CRITERIA}

Read the job posting (title, location, description) and decide if it's a match.
Be strict about remote eligibility and India/Mumbai eligibility - if the location
field or description implies onsite/hybrid only, or restricts remote work to
specific non-India countries/regions, it is NOT a match even if the role is
otherwise a great fit.

Respond with ONLY a JSON object, no other text, in exactly this shape:
{{"match": true or false, "reason": "one or two sentence explanation", "remote_confidence": "high" or "medium" or "low"}}

remote_confidence reflects how explicit the posting is about remote+India eligibility:
- high: posting explicitly states fully remote and India (or worldwide/APAC-remote) eligible
- medium: posting is remote-friendly but doesn't explicitly confirm India eligibility
- low: remote status is ambiguous or has to be inferred"""


def score_job(client: Anthropic, job: dict) -> dict:
    description = (job["description"] or "")[:DESCRIPTION_CHAR_LIMIT]
    user_prompt = (
        f"Company: {job['company']}\n"
        f"Title: {job['title']}\n"
        f"Location: {job['location']}\n\n"
        f"Description:\n{description}"
    )
    response = client.messages.create(
        model=MODEL,
        max_tokens=300,
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": user_prompt}],
    )
    text = response.content[0].text.strip()
    # Models occasionally wrap JSON in a code fence despite instructions.
    if text.startswith("```"):
        text = text.strip("`")
        text = text[text.find("{"):text.rfind("}") + 1]
    parsed = json.loads(text)
    return {
        "match": bool(parsed["match"]),
        "reason": str(parsed.get("reason", "")),
        "remote_confidence": str(parsed.get("remote_confidence", "low")),
    }


def run():
    api_key = os.environ.get("ANTHROPIC_API_KEY")
    if not api_key:
        print("ANTHROPIC_API_KEY not set - skipping filter step.")
        return False

    conn = connect()
    rows = conn.execute(
        "SELECT company, id, title, location, description FROM jobs WHERE match IS NULL"
    ).fetchall()
    columns = ["company", "id", "title", "location", "description"]
    jobs = [dict(zip(columns, row)) for row in rows]

    if not jobs:
        print("No unscored postings.")
        conn.close()
        return True

    client = Anthropic(api_key=api_key)
    print(f"Scoring {len(jobs)} unscored postings with {MODEL}...")

    scored = 0
    errors = 0

    def _score(job):
        try:
            return job, score_job(client, job), None
        except Exception as e:  # noqa: BLE001 - one bad job shouldn't kill the run
            return job, None, e

    with concurrent.futures.ThreadPoolExecutor(max_workers=MAX_WORKERS) as pool:
        for job, result, err in pool.map(_score, jobs):
            if err is not None:
                errors += 1
                print(f"  ERROR scoring {job['company']} / {job['title'][:50]}: {err}")
                continue
            now = datetime.now(timezone.utc).isoformat()
            conn.execute(
                "UPDATE jobs SET match = ?, reason = ?, remote_confidence = ?, scored_at = ? "
                "WHERE company = ? AND id = ?",
                (int(result["match"]), result["reason"], result["remote_confidence"],
                 now, job["company"], job["id"]),
            )
            conn.commit()
            scored += 1

    conn.close()
    print(f"Scored {scored} postings ({errors} errors, left unscored for next run).")
    return errors == 0


if __name__ == "__main__":
    ok = run()
    sys.exit(0 if ok else 1)
