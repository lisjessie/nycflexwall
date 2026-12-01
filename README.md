# NYC FlexWall website

Website for NYC FlexWall: freestanding bookshelf walls and plain walls with a standard US door, installed in 2–3 hours across all 5 NYC boroughs and Jersey City.

Built with React, Tailwind CSS and Vite.

## Run it on your computer

```bash
npm install
npm run dev      # live preview while editing
npm run build    # makes the finished site in dist/
```

## Where to change things

- `src/data/site.js`: phone numbers, email, hours, FAQ, photos, wall types
- `public/img/`: photos (WebP) and logo
- `src/pages/`: Home, Gallery and Quote pages

## Live site

Every change pushed to `main` is built and published automatically to GitHub Pages:
https://lisjessie.github.io/nycflexwall/

## Quote form → Google Sheet + email

`apps-script/Code.gs` saves each quote as a row in a Google Sheet, puts uploaded floor plans in a Drive folder, and emails `jackflexwall@gmail.com`. Setup steps are at the top of that file. Put the Web app URL in `formEndpoint` in `src/data/site.js`. While it's empty, customers send their request themselves by WhatsApp or email.
