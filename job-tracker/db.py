"""Shared SQLite schema and connection helper for the job tracker."""

import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).parent / "jobs.db"

SCHEMA = """
CREATE TABLE IF NOT EXISTS jobs (
    company TEXT NOT NULL,
    id TEXT NOT NULL,
    title TEXT NOT NULL,
    location TEXT,
    url TEXT,
    description TEXT,
    posted_date TEXT,
    first_seen TEXT NOT NULL,
    match INTEGER,
    reason TEXT,
    remote_confidence TEXT,
    scored_at TEXT,
    PRIMARY KEY (company, id)
);

CREATE INDEX IF NOT EXISTS idx_jobs_unscored ON jobs (match) WHERE match IS NULL;
CREATE INDEX IF NOT EXISTS idx_jobs_first_seen ON jobs (first_seen);
"""


def connect() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.execute("PRAGMA foreign_keys = ON")
    conn.executescript(SCHEMA)
    return conn
