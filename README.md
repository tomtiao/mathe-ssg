# mathe-ssg

A static practice site for the NEU math question bank, built with Nuxt 4 and Vue 3.
This project is the static version of [mathe-front](https://github.com/eleflea/mathe-front).

## Local setup

Use Node.js 24.15 or later in the Node 24 series and Yarn Classic.

```bash
yarn install --frozen-lockfile
yarn dev
```

Keep `mathe.db` and its matching `clist.json` outside the repository. To preview
the full question bank locally or create the static site, run:

```bash
yarn dev:sqlite /path/to/mathe.db /path/to/clist.json
yarn generate:sqlite /path/to/mathe.db /path/to/clist.json
```

The generator reads the database in read-only mode. It exports the chapter
catalog and paginated question data, prerenders the site, and puts the
deduplicated original PNG and JPEG files in `.output/public/question-images/`.
Deploy the whole `.output/public/` directory.

## Build and publish from R2

In GitHub Actions, run **Publish GitHub Pages** with `source: r2`. Leave
`publish` unchecked to verify the build and upload its artifact. Select
`publish` to deploy it to GitHub Pages. Use `source: release` to redeploy the
last Nuxt 2 snapshot from the `legacy-nuxt2` tag without downloading from R2.

The R2 build downloads `v1/mathe.db` and `v1/clist.json` from the private
`mathe-question-bank` bucket and checks them against
`.github/r2-question-bank-v1.sha256`. The workflow reads the repository
variable `R2_ENDPOINT` and the repository secrets `R2_ACCESS_KEY_ID` and
`R2_SECRET_ACCESS_KEY`. Set the optional repository variable `R2_BUCKET` if
your bucket has a different name.
