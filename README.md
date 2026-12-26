# mathe-ssg

mathe-ssg is the SSG version of [mathe-front](https://github.com/eleflea/mathe-front).

## Build Setup

```bash
# install dependencies
$ yarn install

# serve with hot reload at localhost:3000
$ yarn dev

# build for production and launch server
$ yarn build
$ yarn start

# generate static project
$ yarn generate
```

For detailed explanation on how things work, check out the [documentation](https://nuxtjs.org).

## Generate from a question bank backup

Use Node.js 22.13 or later and Yarn Classic. Keep `mathe.db` and its accompanying
`clist.json` catalog export outside the repository.

```bash
yarn install --frozen-lockfile
yarn generate:sqlite /path/to/mathe.db /path/to/clist.json
```

The command reads the SQLite database in read-only mode and writes the site to
`dist/`. The temporary question API runs on loopback during generation.
Question pages and payloads reference deduplicated PNG and JPEG files in
`dist/question-images/`. Deploy the entire `dist/` directory so the pages and
their images are available together.

### Build and publish from R2

In GitHub Actions, run **Publish GitHub Pages** with `source: r2`. Leave
`publish` unchecked to verify the build and upload its artifact. Select
`publish` to deploy it to GitHub Pages. Use `source: release` to redeploy the
existing release snapshot.

The R2 build downloads `v1/mathe.db` and `v1/clist.json` from the private
`mathe-question-bank` bucket and checks them against
`.github/r2-question-bank-v1.sha256`. The workflow reads the repository
variable `R2_ENDPOINT` and the repository secrets `R2_ACCESS_KEY_ID` and
`R2_SECRET_ACCESS_KEY`. Set the optional repository variable `R2_BUCKET` if
your bucket has a different name.

## Special Directories

You can create the following extra directories, some of which have special behaviors. Only `pages` is required; you can delete them if you don't want to use their functionality.

### `assets`

The assets directory contains your uncompiled assets such as Stylus or Sass files, images, or fonts.

More information about the usage of this directory in [the documentation](https://nuxtjs.org/docs/2.x/directory-structure/assets).

### `components`

The components directory contains your Vue.js components. Components make up the different parts of your page and can be reused and imported into your pages, layouts and even other components.

More information about the usage of this directory in [the documentation](https://nuxtjs.org/docs/2.x/directory-structure/components).

### `layouts`

Layouts are a great help when you want to change the look and feel of your Nuxt app, whether you want to include a sidebar or have distinct layouts for mobile and desktop.

More information about the usage of this directory in [the documentation](https://nuxtjs.org/docs/2.x/directory-structure/layouts).


### `pages`

This directory contains your application views and routes. Nuxt will read all the `*.vue` files inside this directory and setup Vue Router automatically.

More information about the usage of this directory in [the documentation](https://nuxtjs.org/docs/2.x/get-started/routing).

### `plugins`

The plugins directory contains JavaScript plugins that you want to run before instantiating the root Vue.js Application. This is the place to add Vue plugins and to inject functions or constants. Every time you need to use `Vue.use()`, you should create a file in `plugins/` and add its path to plugins in `nuxt.config.js`.

More information about the usage of this directory in [the documentation](https://nuxtjs.org/docs/2.x/directory-structure/plugins).

### `static`

This directory contains your static files. Each file inside this directory is mapped to `/`.

Example: `/static/robots.txt` is mapped as `/robots.txt`.

More information about the usage of this directory in [the documentation](https://nuxtjs.org/docs/2.x/directory-structure/static).

### `store`

This directory contains your Vuex store files. Creating a file in this directory automatically activates Vuex.

More information about the usage of this directory in [the documentation](https://nuxtjs.org/docs/2.x/directory-structure/store).
