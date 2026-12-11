# Receipt Tales

Your neighbourhood shops keep the diary.

Type in a receipt (shop, item, amount, kind of shop) and the shop "writes" a short line back about your visit: how many times you have come, how long it has been since the last visit, and whether this one was bigger or smaller than usual. The top of the page sums up the week: total spent, a coloured bar by kind of shop, and which shop saw you most.

## Run

Open `index.html` in any browser. There is nothing to install, no account and no server. Receipts stay in the browser (localStorage) and can be exported as JSON with **Export**. **Try sample week** loads seven example receipts.

## Files

- `index.html` holds the page and styles.
- `tales.js` holds the story rules: visit count, gap in days, amount compared with the shop's average, part of day, and the weekly summary. It has no DOM code and is shared with the tests.
- `app.js` holds the form, the list grouped by day, the weekly bar, delete and export.
- `tests/tales.test.js` runs with `node tests/tales.test.js`.

## Notes

Every user-typed value is rendered with `textContent`, so a shop name cannot inject HTML.
