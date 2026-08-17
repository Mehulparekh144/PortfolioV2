"""Phase 5: orchestrate pull -> filter -> digest for the scheduled daily run."""

import sys
import time

import digest
import filter_jobs
import pull_jobs

try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass


def run():
    start = time.time()

    print("=== Phase 2: pulling jobs ===")
    pull_jobs.run()

    print("\n=== Phase 3: filtering with Claude Haiku ===")
    filter_jobs.run()

    print("\n=== Phase 4: writing digest ===")
    digest.run()

    print(f"\nDone in {time.time() - start:.1f}s")


if __name__ == "__main__":
    run()
    sys.exit(0)
