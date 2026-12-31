# Hamilton Backflow Form

A web page that fills in the City of Hamilton's backflow test report, ready to print and sign. It is not affiliated with the City of Hamilton.

The page has no server and no build step. Entries stay in the browser. The browser saves only the tester's own details, for the next test.

To use the page, open `index.html` in a browser. To run the tests, run `node --test test/*.test.js`.

When the city changes a form, replace its image in `forms/` and measure the box positions in `hamilton-form.js` again.
