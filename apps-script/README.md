# Mahabba Google Sheets receiver

This Google Apps Script writes public registrations into a private `Mahabba Data` tab and serves aggregate dashboard counts only. It does not return names, phone numbers, WhatsApp numbers, dates of birth, or places from the API.

## Install once

1. Open the Mahabba registration spreadsheet: `https://docs.google.com/spreadsheets/d/1ZPv-ZoHZexq3-ja82iF3xZ23l_BaOg2QSypXtpECbCs/edit`.
2. Open **Extensions → Apps Script**, replace the editor contents with `Code.gs`, and save.
3. In **Project Settings → Script Properties**, add `MAHABBA_ADMIN_KEY` with a private passcode. `MAHABBA_SHEET_ID` is optional because the existing sheet ID is already set as the default.
4. Choose **Deploy → New deployment → Web app**. Set **Execute as: Me** and **Who has access: Anyone**, then deploy and authorize spreadsheet access. Public access is needed for the registration form. Keep the admin key private.
5. Copy the web app URL ending in `/exec` into `config.js` as `window.MAHABBA_APPS_SCRIPT_URL`, then commit and deploy the website.
6. Open `/admin.html` and enter the admin passcode. The site supplies the `/exec` URL from `config.js`; the passcode remains in the current browser tab session only.

After changing this Apps Script, deploy a new version from **Deploy → Manage deployments → Edit → New version**. `doGet` requires the admin key and returns summary counts only. `doPost` accepts registration submissions without the key so visitors can register.
