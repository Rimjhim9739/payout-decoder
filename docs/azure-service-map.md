# Azure service integration status

The application stays usable locally and never provisions Azure resources. Credentials belong only in the ignored `server/.env` file.

| Service | Backend integration | Local behavior without Azure |
|---|---|---|
| Azure AI Vision | Image Analysis Read OCR adapter in `server/services/ocr/azureVision.js` | Browser Tesseract OCR |
| Azure OpenAI | Structured payout extraction and authenticated assistant replies | Strict local field parsing; assistant requires an AI provider |
| Azure AI Speech | Authenticated audio synthesis endpoint | Browser SpeechSynthesis |
| Azure AI Translator | Used for assistant Hindi/Kannada translation when configured | Assistant responds in the selected language; UI uses bundled translations |
| Azure AI Language | Optional question entity analysis and financial intent classification | Local keyword and amount/date parsing |
| Azure AI Content Safety | Optional moderation of assistant messages and replies | No remote moderation; assistant system policy and UI safeguards remain active |
| Python/pandas | Exploratory IQR analysis of numeric payout history | Deterministic JavaScript review rules |

Azure APIs are only actually used when their corresponding endpoint, region/deployment and key are configured. Never share keys in chat or commit them.

## Deployment and cost notes

The Vite frontend can be deployed as static assets; the Express API and MongoDB remain separate services. App Service, Static Web Apps, AI Vision, Azure OpenAI, Speech, Translator, Language, Content Safety and Key Vault may incur charges according to their tiers and usage. Check the Azure Pricing Calculator for the selected region and SKU before provisioning. No Azure resource or subscription has been created or verified from this workspace; Azure CLI was not available during inspection.

Production deployment still needs an approved infrastructure plan, managed identity/Key Vault configuration, secure production CORS/cookies, and deployment testing. This document is a service map, not a deployment claim.
