# CO2 Birthdate Website

## About this project

This is the respository where the **[co2birth.date](https://co2birthdate.github.io/website/)** website lives.  
**[co2birth.date](https://co2birthdate.github.io/website/)** tells you the difference of atmospheric carbon dioxide (CO₂) measurement on any date since 1900 and today.

## Developer's notes

### Refresh the data

The data is stored in a git repository that updates 1x weekly: : https://github.com/co2birthdate/dataops

This website needs to refresh the submodule before building.

```
git submodule foreach git pull origin master
```

### Prerequisites

- [Node.js v20.9+](https://nodejs.org/en/download/)

### Run website locally

Once you've forked/cloned/downloaded/etc the repository, install project dependencies with
```
npm i
```
then run
```
npm run dev
```
which will get a localhost up and running for development.  
Navigate to [localhost:3000/website](http://localhost:3000/website) in your browser to see it in action/develop in the browser.

### To generate the site as static content

To generate the website with static resources
```
npm run export
```
Because of the number of static pages, this can take some time.

To preview the website loaded from static resources (at [localhost:3000/website](http://localhost:3000/website))
```
npm start
```

### Generate the sitemap

Using the `npx` and npm package [`sitemap`](https://www.npmjs.com/package/sitemap), run a one-liner:

```
echo "https://co2birthdate.github.io/website" > listofurls.txt && find out/co2 -name "*.html" -maxdepth 1 -type f | sed 's/out/https:\/\/co2birthdate.github.i\/website/g' >> listofurls.txt && npx sitemap --index-base-url https://co2birthdate.github.io/website < listofurls.txt > out/sitemap.xml && rm -f listofurls.txt && gzip out/sitemap.xml
```

### Deploy to github pages

The [update data and deploy](.github/workflows/update-data.yml) workflow publishes the site. It runs
daily: when [dataops](https://github.com/co2birthdate/dataops) has new data, it builds the site,
deploys it to GitHub Pages and commits the new `dataops` submodule pointer. To deploy code changes
without new data, run it by hand with "force":
```
gh workflow run update-data.yml -f force=true
```

## License

This project is licensed under **The WTFPL License (WTFPL)**, see the
[LICENSE](LICENSE) file for more details.

This project is tested with BrowserStack.
