import unittest

from analyze_payouts import analyze


class PayoutAnalysisTests(unittest.TestCase):
    def test_requires_five_records_before_reporting_outliers(self):
        result = analyze([{"date": "2026-12-01", "displayedPayoutPaise": 1000}])
        self.assertEqual(result["status"], "insufficient-data")
        self.assertEqual(result["findings"], [])

    def test_reports_outlier_as_exploratory_not_fraud(self):
        records = [
            {"date": f"2026-12-0{day}", "displayedPayoutPaise": 10000}
            for day in range(1, 6)
        ]
        records.append({"date": "2026-12-06", "displayedPayoutPaise": 100000})
        result = analyze(records)
        self.assertEqual(result["status"], "analyzed")
        self.assertEqual(result["findings"][0]["date"], "2026-12-06")
        self.assertIn("not a fraud finding", result["limitation"])


if __name__ == "__main__":
    unittest.main()
