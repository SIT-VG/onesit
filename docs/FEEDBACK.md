# Feedback

Students use [onesit.app/feedback](https://onesit.app/feedback). Share that address or the [QR code](media/feedback-qr.svg). No account is required.

- New feedback is public only. The API rejects private or unspecified audiences, including submissions from older pages. Private messages sent before the switch remain in a restricted archive and cannot be published.
- Public suggestions appear as soon as the database accepts them. Refresh the list to see new posts. Each browser can upvote a suggestion and undo its vote.
- Moderators use a private link. The link opens the live feedback page and shows the public board first. The server checks the key before showing controls for status changes, removal and the private archive. Open the link again to resume after exiting or refreshing. Anyone who has it can moderate, so keep it in a private location. Never put it in commits, issues or shared screenshots.
- Only the moderator view shows statuses. They are New, Under Review, In Progress and Resolved. Removing an entry also removes its votes. Changing a status does not remove the entry.

## Contributing

Run `npm run check` and the [browser tests](SETUP.md). The feedback tests use synthetic data. No contributor needs production credentials. If the local preview has no feedback API, it offers a link to the live board. The preview never forwards drafts to production. On the live board, the form keeps the draft if a request fails.

The page lives in `src/pages/Feedback.tsx`. Only this page loads the feedback API. The Node function in `api/feedback.js` checks requests and passes an explicit set of fields to Supabase. Pending edits to categories or statuses must match both `src/data/feedback.json` and the database constraints.

## Data and access

The database stores the message, category, audience, status, time and a random entry ID. Moderators cannot see an IP address or voter code in the interface. Hosting providers process connection data. Avoid entering personal details in messages. Messages remain until removed. There is no email notification or automated moderation.

A random browser value per suggestion lets someone undo their vote. The database keeps a keyed hash scoped to that suggestion. Clearing storage or changing browser can allow another vote. These counts indicate interest and cannot verify the identity or enrolment of voters.

To limit spam the function derives separate counters for submissions and votes from the network address and a ten-minute window. It passes a keyed hash to the database. Counters do not appear on message records. The limits are 12 submissions and 120 vote changes per network per window. Expired counters are purged on later writes. People on shared Wi-Fi may share these limits.

## Operating an independent instance

Use a separate Supabase project. Apply the SQL in `supabase/migrations` before connecting it. Keep the `feedback` schema private and row security enabled. Tables have no anonymous access policies. The only exposed operation is the `onesit_feedback` RPC, which rejects requests without the server credential.

Set the Vercel production secret `FEEDBACK_CONFIG` to a JSON object with `url` (the Supabase project URL), `publishableKey` and `secret` (32 random bytes in lowercase hex). Never use a `VITE_` prefix for it. Keep a secure copy for recovery. The server derives two independent values using HMAC-SHA256 with the secret string as the UTF-8 key and outputs lowercase hex.

1. The database credential uses the input `database:v1`. Store only the SHA-256 digest of the resulting hex string in the single `feedback.settings.key_hash` row as binary data.
2. The moderator link uses the input `moderator:v1`. Append the resulting hex string to the private link fragment `/feedback#moderate=`. The browser removes the fragment on opening and keeps access in memory. The server verifies the key for each privileged request.
3. If a link is compromised, rotate the secret and replace the database digest. Redeploy and replace the moderator link. Rotating the secret also changes the vote hashes, so old votes remain counted but cannot be undone using the old browser codes.
4. Use synthetic data locally to verify that unsigned private reads and private submissions fail, the moderator link opens the public board and archived messages stay off the public list.

The Supabase free plan can pause an inactive project. If the API returns a service error, check project availability and confirm the production deployment and database have matching credentials. Never log request bodies or access keys.
