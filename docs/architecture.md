# Architecture

The frontend is a React single-page application. It communicates with the Express API through `/api` and uses HttpOnly cookies for authentication.

The backend uses Mongoose models for users, payout records, expenses and savings goals. Financial values are stored as integer paise. Uploads are private and every payout, expense and savings operation is filtered by the authenticated user ID.

OCR runs in the browser through Tesseract.js. The original OCR values are sent separately from corrected values, and payout reconciliation uses integer paise without silently changing extracted values.
