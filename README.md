# CO2 Birthdate Website

## About this project

This is the repository where the **[co2birth.date](https://co2birthdate.github.io/)** website lives.
**[co2birth.date](https://co2birthdate.github.io/)** tells you how much atmospheric carbon dioxide (CO₂)
has risen between any date since 1900 and the most recent measurement.

[![The site on a desktop and a phone: picking a date, the chart and the badge, then PageSpeed Insights scores](.github/readme/demo.webp)](https://co2birthdate.github.io/)

- Home page: [co2birthdate.github.io](https://co2birthdate.github.io/), where you pick a date
- A date page, for example [co2birthdate.github.io/co2/1990-12-31](https://co2birthdate.github.io/co2/1990-12-31), shows:
  - the CO₂ level on that date and the most recent one, on an interactive chart of monthly means since 1900
  - the change in percent
  - the share of all CO₂ people have emitted since 1850 that came after that date
- A badge for any date, for example [co2birthdate.github.io/shields/1990-12-31.svg](https://co2birthdate.github.io/shields/1990-12-31.svg),
  with HTML and Markdown code to put it on a website

Data: [Scripps CO₂ Program](https://scrippsco2.ucsd.edu/) (Mauna Loa measurements from 1958) and the
[Global Carbon Budget](https://globalcarbonbudget.org/), CC BY 4.0.

The site is a static export of Next.js 16 with React 19, TypeScript and Tailwind CSS v4, served by GitHub Pages.

## Developer's notes

### Data

The CO₂ data lives in its own repository, [co2birthdate/dataops](https://github.com/co2birthdate/dataops),
included here as the `dataops` git submodule. It updates once a week, on Sundays.

To pull the latest data into a local checkout:
```
git submodule update --init
git submodule foreach git pull origin main
```

The emissions since 1850 (`data/emissions.json`) come from Our World in Data's copy of the Global Carbon Budget,
which updates once a year. After a new release, refresh it with
```
node scripts/update-emissions.mjs
```

### Prerequisites

- [Node.js 22](https://nodejs.org/en/download/) (see `.nvmrc`)

### Run website locally

Install the dependencies:
```
npm i
```
then start the development server:
```
npm run dev
```
and open [localhost:3000](http://localhost:3000).

### Build the static site

```
npm run export
```
writes the site to `out/`: Next.js renders the home page and a template date page, then
`scripts/stubs.mjs` writes a page for every date since 1900 from that template.

To preview the build at [localhost:3000](http://localhost:3000):
```
npm start
```

### Generate the sitemap

Using the `npx` and npm package [`sitemap`](https://www.npmjs.com/package/sitemap), run a one-liner:

```
echo "https://co2birthdate.github.io/" > listofurls.txt && find out/co2 -name "*.html" -maxdepth 1 -type f | sed 's/^out/https:\/\/co2birthdate.github.io/' >> listofurls.txt && npx sitemap --index-base-url https://co2birthdate.github.io/ < listofurls.txt > out/sitemap.xml && rm -f listofurls.txt && gzip out/sitemap.xml
```

### Deploy to GitHub Pages

The [update data and deploy](.github/workflows/update-data.yml) workflow publishes the site. It runs
daily and when a change to the site is pushed to `main` (changes to Markdown files, README images in
`.github/readme/` and `plans/` alone do not start it). When [dataops](https://github.com/co2birthdate/dataops) has new data or the code changed, it builds
the site, deploys it to GitHub Pages, commits the new `dataops` submodule pointer and runs Lighthouse on the
deployed site. To deploy without new data or code changes, run it by
hand with "force":
```
gh workflow run update-data.yml -f force=true
```

### Lighthouse

The [lighthouse](.github/workflows/lighthouse.yml) workflow checks every pull request: it builds a sample
of the site and runs Lighthouse on the home page and two date pages, on mobile and on desktop, against the
scores in `lighthouserc.json`. To run the same check locally on any running copy of the site:
```
scripts/lighthouse.sh http://localhost:3000 lighthouserc.json
```

## License

This project is licensed under **The WTFPL License (WTFPL)**, see the
[LICENSE](LICENSE) file for more details.

This project is tested with BrowserStack.
