"""The public-source scan gate must separate our mistakes from a flaky internet.

Before 2026-12-01 ``crawler.cli scan`` returned a non-zero exit for every
``failed`` row, so a third-party timeout turned the daily job red. The run
reported failure for weeks while nothing was actually broken, and the useful
signal (which source is dead) was buried. The gate now fails only on rows the
repository can fix.
"""

import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from crawler import cli


class ScanGateTests(unittest.TestCase):
    def _run_scan(self, rows):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            sources = root / "sources.json"
            sources.write_text(
                json.dumps(
                    [
                        {
                            "offerId": row["offerId"],
                            "providerId": row["offerId"],
                            "urls": [row["url"]],
                            "allowedDomains": ["official.example"],
                        }
                        for row in rows
                    ]
                ),
                encoding="utf-8",
            )
            out = root / "scan.json"
            with patch("crawler.cli.fetch_public_page", side_effect=lambda *a, **k: dict(rows.pop(0) | {"url": a[0]})):
                code = cli.main(
                    ["scan", "--sources", str(sources), "--out", str(out), "--timeout", "1"]
                )
            return code

    def test_transient_failure_does_not_fail_the_gate(self):
        code = self._run_scan(
            [
                {"offerId": "a", "url": "https://official.example/a", "status": "ok"},
                {
                    "offerId": "b",
                    "url": "https://official.example/b",
                    "status": "failed",
                    "reason": "<urlopen error timed out>",
                },
                {
                    "offerId": "c",
                    "url": "https://official.example/c",
                    "status": "failed",
                    "reason": "HTTP 503",
                },
            ]
        )
        self.assertEqual(code, 0)

    def test_dead_url_fails_the_gate(self):
        code = self._run_scan(
            [
                {
                    "offerId": "a",
                    "url": "https://official.example/a",
                    "status": "failed",
                    "reason": "HTTP 404",
                }
            ]
        )
        self.assertEqual(code, 1)

    def test_rejected_source_fails_the_gate(self):
        code = self._run_scan(
            [
                {
                    "offerId": "a",
                    "url": "https://official.example/a",
                    "status": "rejected",
                    "reason": "only HTTPS URLs on an allowed public domain are supported",
                }
            ]
        )
        self.assertEqual(code, 1)


if __name__ == "__main__":
    unittest.main()
