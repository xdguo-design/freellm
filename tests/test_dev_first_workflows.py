"""Regression tests for scheduled repository writes.

These workflows used to commit only to ``dev``. Because Vercel publishes from
``main``, every daily refresh landed on a branch nobody served: the live site
sat at 2026-10-17 for six weeks while each run reported success. The rule is
now that a scheduled writer must publish the branch production reads from.
"""

import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PRODUCTION_BRANCH = "main"
WRITERS = (
    ".github/workflows/daily-log.yml",
    ".github/workflows/update-tools-data.yml",
)


class ProductionWriterWorkflowTests(unittest.TestCase):
    def test_scheduled_writers_publish_the_production_branch(self):
        for filename in WRITERS:
            with self.subTest(workflow=filename):
                contents = (ROOT / filename).read_text(encoding="utf-8")
                self.assertIn("schedule:", contents)
                self.assertIn(
                    f"- uses: actions/checkout@v4\n        with:\n          ref: {PRODUCTION_BRANCH}\n",
                    contents,
                )
                self.assertIn(f"git push origin HEAD:{PRODUCTION_BRANCH}", contents)
                self.assertNotIn("git push origin HEAD:${{ github.ref_name }}", contents)
                self.assertNotIn("\n            git push\n", contents)

    def test_daily_log_keeps_dev_fast_forwarded(self):
        """dev must not drift behind production again.

        The daily writer publishes main, then fast-forwards dev in a step that
        is allowed to fail: dev may hold reviewed work of its own, and that
        must not block the production refresh.
        """
        contents = (ROOT / ".github/workflows/daily-log.yml").read_text(encoding="utf-8")
        self.assertIn("git push origin HEAD:dev", contents)
        self.assertIn("continue-on-error: true", contents)
        # The dev fast-forward has to come after the production push.
        self.assertLess(
            contents.index(f"git push origin HEAD:{PRODUCTION_BRANCH}"),
            contents.index("git push origin HEAD:dev"),
        )

    def test_weekly_discovery_pr_targets_dev_not_main(self):
        path = ROOT / ".github/workflows/discovery-pr.yml"
        content = path.read_text(encoding="utf-8")
        self.assertIn("schedule:", content)
        self.assertIn("- uses: actions/checkout@v4\n        with:\n          ref: dev\n", content)
        self.assertIn("BASE_BRANCH: dev", content)
        self.assertIn('gh pr create --base "$BASE_BRANCH"', content)
        self.assertNotIn("github.event.repository.default_branch", content)


if __name__ == "__main__":
    unittest.main()
