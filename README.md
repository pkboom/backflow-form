# Hamilton Backflow Form

A web page that fills in the City of Hamilton's backflow test report, ready to print and sign. It is not affiliated with the City of Hamilton.

The page has no server and no build step. Entries stay in the browser. The browser saves only the tester's own details and a count of the printed reports. After 3 reports, the page asks the tester to send an email. A tester can reset the count by clearing the browser's data.

The live page adds to two public totals, and sends no entries: [visitors](https://abacus.jasoncameron.dev/get/pkboom.github.io-hamilton-backflow-form/visitors) and [printed reports](https://abacus.jasoncameron.dev/get/pkboom.github.io-hamilton-backflow-form/reports).

To use the page, open `index.html` in a browser. To run the tests, run `node --test test/*.test.js`.

When the city changes a form, replace its image in `forms/` and measure the box positions in `hamilton-form.js` again.
