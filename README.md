# Det 250 Objective Tracker Sheet Builder

A free, client-side tool for AFROTC Detachment 250 POCs. It reads the Spring 2027 Master Objective Tracker workbook in the browser and builds clean, printable PDF objective tracker sheets.

Live site (after GitHub Pages is enabled): [https://dylan1806.github.io/ObjectiveTracker/](https://dylan1806.github.io/ObjectiveTracker/)

## Privacy

- The workbook is parsed **locally in the browser**. It is never uploaded, edited, or written back.
- This public repository must never contain real cadet names, real tracker workbooks, or personal records.
- Demo data and automated tests use synthetic names such as `Cadet, Alpha A.`

## Enable GitHub Pages

1. Open the repository on GitHub: `Dylan1806/ObjectiveTracker`.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Merge to `main`. The `Deploy GitHub Pages` workflow publishes the static site.
5. Confirm the site loads at `https://dylan1806.github.io/ObjectiveTracker/`.

You can also choose **Deploy from a branch**, branch `main`, folder `/ (root)`. The app is plain HTML/CSS/JS at the repository root.

## Use with the ISU SharePoint workbook

The official file is `S27 Objective Tracker.xlsx` on Iowa State's private SharePoint. It requires an ISU Microsoft 365 sign-in, so this public page cannot fetch it anonymously.

### Option A — OneDrive-synced file (1-click refresh)

1. Sync the `Detachment 250 - POC Chat` SharePoint folder with OneDrive.
2. In Chrome or Edge, open the tool and click **Link OneDrive-Synced File**.
3. Select `S27 Objective Tracker.xlsx`.
4. Later, click **Refresh from Cloud File** to re-read the newest synced copy.

The browser stores a read-only file handle in IndexedDB. Safari and Firefox do not support this API; use Option B there.

### Option B — Download, then drop or choose the file

1. Click **Download Latest from SharePoint** and sign in with your ISU account if prompted.
2. Drag the downloaded `.xlsx` onto the drop zone, or click **Choose .xlsx File**.

If the semester link changes, open **Settings** and paste the new SharePoint URL.

### Option C — Try Demo Data

Click **Try Demo Data** to preview the builder and print layout with a synthetic S27-shaped dataset.

## Build a POC sheet

1. Load the workbook. The status pill shows filename, modified time, cadet count, and objective count.
2. Paste cadet names from Excel, or pick them from the tracker. Dual-listed `**` AS250 names are detected so you can keep both rows or combine them into one `BCL/BC` row.
3. Select the objectives to track. Objectives already met or N/A for every selected cadet are omitted from the printout, as are cadets who need none of the selected objectives.
4. Edit the sheet title, room, team lead, tracker/POC, and notes.
5. Choose **Auto / Compact 1-Page** or **2-Page Split**.
6. Check the live print preview, then click **Export / Print PDF** and save as PDF.

Completion is based on **cell values versus the required proficiency for the cadet's class**. Gray fill in the source workbook is ignored. A blank required cell is still needed, even if Excel shows it green.

Print legend:

- Gray box = already achieved
- Blank box = still needs to be completed/marked
- Gray box with `--` = not applicable

## Local use and tests

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

```bash
npm install --no-fund --no-audit https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz
pip install openpyxl
node --test tests/*.test.js
```

Tests use synthetic fixtures only.

## Workbook schema the parser expects

- **Master Sheet**: PLO banners in row 1, tiers in row 2, required levels by class in rows 3–6, short descriptions in row 7, headers in row 8, cadets from row 9.
- **Objective Proficiencies**: objective number, description, Ka/Kb/P1/P2/P3 text, required level, and achievement.

SheetJS Community Edition is vendored in `js/vendor/` under the Apache 2.0 license.
