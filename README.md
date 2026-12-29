# The Edit

40 invented menswear styles hang on one thread. Which 12 would you cut?

An interactive work sample by Ved Gawade about shaping a menswear range. You keep or cut each style and see what happens to sales, margin and sales per style. Then you compare your range with mine.

- The better a style sells, the lower it pulls the thread.
- When you cut a style, part of its customers switch to the closest one, if you kept it.
- Some slow sellers hold outfits together. Cutting the 12 slowest styles loses about 455,000 euros more than my 12 cuts.

VAT, discounts, returns and stock costs are left out, so real margins would be lower.

All styles, prices and numbers are invented. All garments are drawn in code. This is an independent work sample. It is not made by, or connected to, HUGO BOSS.

## Files
- `index.html`, `css/`, `js/` the website. `js/site.js` is all scripts in one file, so the page also opens with a double click. Rebuild it after a change: `npx esbuild js/main.js --bundle --format=iife --minify --alias:three=./lib/three.module.min.js --outfile=js/site.js`
- `js/data.js` the 40 styles, my 12 cuts and the reasons
- `js/engine.js` the calculation
- `assets/The_Edit_Ved_Gawade.xlsx` the same numbers in Excel, with live formulas
- `lib/` three.js (MIT licence), `fonts/` Antonio and Hanken Grotesk (Open Font License)

Built with HTML, CSS, JavaScript and three.js, with help from Claude.
