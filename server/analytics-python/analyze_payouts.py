import json
import sys

import pandas as pd


def analyze(records):
    frame = pd.DataFrame(records)
    if frame.empty or "displayedPayoutPaise" not in frame:
        return {
            "status": "insufficient-data",
            "method": "interquartile-range",
            "findings": [],
            "limitation": "No payout history is available for comparison.",
        }

    frame["displayedPayoutPaise"] = pd.to_numeric(
        frame["displayedPayoutPaise"], errors="coerce"
    )
    frame = frame.dropna(subset=["displayedPayoutPaise"])
    if len(frame) < 5:
        return {
            "status": "insufficient-data",
            "method": "interquartile-range",
            "findings": [],
            "limitation": "At least five numeric payouts are required for an exploratory comparison.",
        }

    q1 = frame["displayedPayoutPaise"].quantile(0.25)
    q3 = frame["displayedPayoutPaise"].quantile(0.75)
    spread = q3 - q1
    lower = q1 - 1.5 * spread
    upper = q3 + 1.5 * spread
    unusual = frame[
        (frame["displayedPayoutPaise"] < lower)
        | (frame["displayedPayoutPaise"] > upper)
    ]
    findings = [
        {
            "date": str(row.get("date") or ""),
            "displayedPayoutPaise": int(row["displayedPayoutPaise"]),
        }
        for _, row in unusual.iterrows()
    ]
    return {
        "status": "analyzed",
        "method": "interquartile-range",
        "findings": findings,
        "limitation": "Exploratory statistical flags only; not a fraud finding or validated predictive model.",
    }


def main():
    payload = json.load(sys.stdin)
    records = payload.get("records", [])
    if not isinstance(records, list) or len(records) > 500:
        raise ValueError("records must be a list with no more than 500 items")
    json.dump(analyze(records), sys.stdout)


if __name__ == "__main__":
    main()
