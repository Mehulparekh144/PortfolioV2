"""Phase 4: write a markdown digest of matched postings from the last 24h.

Usage:
    python digest.py                  # writes digest.md
    python digest.py --hours 48       # wider window
"""

import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

from db import connect

DIGEST_PATH = Path(__file__).parent / "digest.md"


def build_digest(hours: int = 24) -> str:
    conn = connect()
    since = (datetime.now(timezone.utc) - timedelta(hours=hours)).isoformat()
    rows = conn.execute(
        "SELECT company, title, location, url, reason, remote_confidence, first_seen "
        "FROM jobs WHERE match = 1 AND first_seen >= ? "
        "ORDER BY remote_confidence = 'high' DESC, company, title",
        (since,),
    ).fetchall()
    conn.close()

    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    lines = [f"# Job Digest — {today}", ""]

    if not rows:
        lines.append(f"No new matches in the last {hours}h.")
        return "\n".join(lines) + "\n"

    lines.append(f"{len(rows)} new match(es) in the last {hours}h.\n")
    for company, title, location, url, reason, confidence, first_seen in rows:
        lines.append(f"## [{title}]({url})")
        lines.append(f"**{company}** · {location or 'location not specified'} · remote confidence: {confidence}")
        lines.append(f"> {reason}")
        lines.append("")

    return "\n".join(lines)


def run(hours: int = 24):
    content = build_digest(hours=hours)
    DIGEST_PATH.write_text(content)
    print(f"Wrote {DIGEST_PATH}")
    return content


if __name__ == "__main__":
    hours = 24
    if "--hours" in sys.argv:
        hours = int(sys.argv[sys.argv.index("--hours") + 1])
    run(hours=hours)
