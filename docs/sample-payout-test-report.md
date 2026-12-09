# Synthetic payout test fixtures

The eight PNGs in `client/public/sample-payouts/` are fictional test images. They contain no real worker data and can be loaded individually from the Payout Decoder upload panel.

| Fixture | Expected extraction and verification | Manual review |
|---|---|---|
| `01-matched.png` | Date 2026-12-01; 24 trips and deliveries; base ₹6,800; incentive ₹1,000; bonus ₹0; penalties ₹200; deductions ₹250; other deductions ₹0; displayed ₹7,350. Calculated total is ₹7,350 (`MATCHED`). | Check OCR output and correct any values if local recognition varies. |
| `02-mismatch.png` | Date 2026-12-02; 20 trips and deliveries; base ₹5,200; incentive ₹900; bonus ₹100; penalties ₹250; deductions ₹300; other deductions ₹0; displayed ₹6,000. Calculated total is ₹5,650 (`NEEDS REVIEW`); difference is -₹350. | Compare the displayed and calculated totals. |
| `03-incomplete.png` | Date 2026-12-03; 18 trips; base ₹4,300; bonus ₹0; displayed ₹4,250. Incentive is unclear and deductions are omitted, so the record remains `INCOMPLETE`. | Fill missing fields only from the original statement. |
| `04-weekly-matched.png` | Date 2026-12-04; SAMPLE-104; QuickDrop; 32 trips and deliveries; base ₹7,250; incentive ₹1,200; bonus ₹350; penalties ₹0; deductions ₹400; other deductions ₹50; displayed ₹8,350. Calculated total is ₹8,350 (`MATCHED`). | Synthetic sample; verify all extracted fields before saving. |
| `05-deduction-review.png` | Date 2026-12-05; SAMPLE-105; CityCart; 28 trips and deliveries; base ₹6,400; incentive ₹850; bonus ₹200; penalties ₹150; deductions ₹400; other deductions ₹50; displayed ₹6,700. Calculated total is ₹6,850 (`NEEDS REVIEW`); difference is ₹150. | Compare the displayed total against the listed components. |
| `06-weekly-matched.png` | Date 2026-12-06; SAMPLE-106; DashNow; 35 trips and deliveries; base ₹7,850; incentive ₹1,350; bonus ₹400; penalties ₹100; deductions ₹525; other deductions ₹75; displayed ₹8,900. Calculated total is ₹8,900 (`MATCHED`). | Synthetic sample; verify all extracted fields before saving. |
| `07-small-matched.png` | Date 2026-12-07; SAMPLE-107; GoCourier; 19 trips and deliveries; base ₹5,125; incentive ₹625; bonus ₹150; penalties ₹25; deductions ₹200; other deductions ₹0; displayed ₹5,675. Calculated total is ₹5,675 (`MATCHED`). | Synthetic sample; verify all extracted fields before saving. |
| `08-incomplete-incentive.png` | Date 2026-12-08; SAMPLE-108; LocalLoop; 23 trips and deliveries; base ₹6,000; incentive is not listed; bonus ₹300; penalties ₹0; deductions ₹250; other deductions ₹0; displayed ₹6,050. The record remains `INCOMPLETE`. | Do not assume the missing incentive is zero; only correct it from a real statement. |

OCR results depend on the configured provider and image quality. This table describes the fixture data and expected arithmetic, not an assertion that every OCR provider extracts every field perfectly.
