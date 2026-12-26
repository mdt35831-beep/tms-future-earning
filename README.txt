TMS FUTURE EARNING — secure manual payment API starter

Files:
- netlify/functions/submit-payment.js: signed-in user submits activation/deposit TrxID
- netlify/functions/review-payment.js: owner-only manual approve/reject
- netlify/functions/_firebase.js: Firebase Admin initialization

Netlify environment variable required:
FIREBASE_SERVICE_ACCOUNT_JSON = complete JSON service-account document (keep secret; never commit it)

Deploy requirements:
1. Merge these files into the site's GitHub repository, preserving the existing index.html.
2. Ensure package.json, netlify.toml and netlify/functions are at repository root.
3. Trigger a fresh deploy and check Functions logs.
4. Existing Firestore rules must deny client writes to tms_payment_requests and all balance/activation fields. Only Admin SDK functions write them.
5. Frontend must call /.netlify/functions/submit-payment with Authorization: Bearer <Firebase ID token> and JSON {type,method,sender,trxId,amount}; admin calls review-payment with {id,decision}.

IMPORTANT: This API does NOT automatically verify bKash/Nagad/Rocket payments. Owner must independently confirm each TrxID in the payment provider account before approving. The existing frontend must be integrated with these endpoints before this is live. Do not promise earnings or accept real payments until integration and security testing are complete.
