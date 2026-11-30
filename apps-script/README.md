# Mahabba Google Sheets service

This Apps Script stores registrations in the private `Mahabba Data` tab. Public registration accepts validated form submissions; the admin API returns aggregate counts only and never sends names, phone numbers, WhatsApp numbers, dates of birth, or places to the dashboard.

## Update and secure the Apps Script

The site cannot update the Google Apps Script deployment automatically. Do this once after the website update:

1. Open the Mahabba registration spreadsheet and confirm its sharing is restricted to the people who should see registrant details. Do not make the spreadsheet public.
2. Open **Extensions → Apps Script**. Replace the editor contents with the repository's `apps-script/Code.gs` and save.
3. Return to the spreadsheet and reload it. Open the **Mahabba Admin** menu and choose **Add / update admin login**. Enter a username, then set a unique password of at least 14 characters in the masked password dialog. The script stores a salted password hash in Script Properties, not the plaintext password. Repeat this menu action to add another admin account; choose **Remove admin login** to revoke one. Anyone with Apps Script editor access can change the code or credentials, so keep project editors limited to trusted people.
4. In **Project Settings → Script Properties**, remove the old `MAHABBA_ADMIN_KEY` property if it exists. The new version uses `MAHABBA_ADMIN_USERS` and short-lived server-side sessions.
5. Choose **Deploy → Manage deployments → Edit → New version → Deploy**. Keep **Execute as: Me** and **Who has access: Anyone** so the public registration form can submit. This makes the web app endpoint public; it does not make the spreadsheet public. Keep the spreadsheet private.
6. Keep the same `/exec` URL in `config.js`. Open `/admin.html`, then log in with the username and password you set from the spreadsheet menu.

Passwords are submitted by HTTPS POST and are not placed in the URL. After successful login, the browser receives a one-hour session token; the token is kept in that tab's session storage and the server stores only its digest. Removing an admin causes their next dashboard request to be rejected. The login endpoint limits failed attempts per username. The registration handler validates submissions server-side, rejects a hidden honeypot field, and deduplicates repeated submission IDs. The spreadsheet must stay private; the public Apps Script URL is only a submission endpoint.

## Security limits

No website can be promised completely secure. Apps Script does not expose the visitor IP address to this handler, so the service cannot enforce reliable per-IP rate limits. The honeypot and server-side validation reduce basic automated abuse but are not a substitute for CAPTCHA or an API platform with IP-based rate limiting if the public form is targeted. Review spreadsheet sharing separately and remove admin users promptly when access should end. The Vercel security vulnerability endpoint was unavailable during this review, so no platform vulnerability report could be retrieved.
