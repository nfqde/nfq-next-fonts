<div id="top"></div>

# @nfq/next-fonts

[![EsLint](https://github.com/nfqde/nfq-next-fonts/actions/workflows/eslint.yml/badge.svg)](https://github.com/nfqde/nfq-next-fonts/actions/workflows/eslint.yml)
[![Horusec](https://github.com/nfqde/nfq-next-fonts/actions/workflows/horusec.yml/badge.svg)](https://github.com/nfqde/nfq-next-fonts/actions/workflows/horusec.yml)
[![Cypress](https://github.com/nfqde/nfq-next-fonts/actions/workflows/cypress.yml/badge.svg)](https://github.com/nfqde/nfq-next-fonts/actions/workflows/cypress.yml)

---

1. [Description](#description)
2. [Getting started](#getting-started)
    1. [Installation](#installation)
    2. [PeerDependencies](#peerdependencies)
3. [Usage](#usage)
    1. [Configure your fonts](#configure-your-fonts)
    2. [Generate the @font-face css](#generate-the-font-face-css)
    3. [Preload your fonts](#preload-your-fonts)
    4. [Use the fonts in your components](#use-the-fonts-in-your-components)
    5. [Variable fonts](#variable-fonts)
    6. [Usage with a basePath](#usage-with-a-basepath)
4. [Props](#props)
    1. [configureFonts](#configurefonts)
    2. [FontItem](#fontitem)
    3. [getFontThemeList](#getfontthemelist)
    4. [preloadFonts](#preloadfonts)
    5. [WatchFontsConfigPlugin](#watchfontsconfigplugin)
    6. [Supported formats](#supported-formats)
    7. [Types](#types)
5. [Support](#support)

---

## Description: [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A small package that adds automatic `@font-face` generation to your Next.js project. You define your fonts once in a typed configuration object and the package does the rest:

- A webpack plugin reads the configuration and writes a css file with one `@font-face` rule for every file of every font family.
- `preloadFonts` renders the `<link rel="preload">` tags for the fonts you mark with `preload: true`, so you can put them into the head of the document.
- `getFontThemeList` turns the configuration into a list of `font-family` values for your theme.

The configuration defines every font family once and maps your usages (for example `Headline`, `Paragraph`) to them. Components use the usage names, so you can swap the font of a usage without touching a single component, and a family shared by several usages is registered and preloaded only once.

<p align="right">(<a href="#top">back to top</a>)</p>

---

## Getting started

To setup the project locally follow the next steps:

### Installation

To install the package run
```sh
npm install @nfq/next-fonts
```
if you are on yarn
```sh
yarn add @nfq/next-fonts
```
or on pnpm
```sh
pnpm install @nfq/next-fonts
```
   
### PeerDependencies:

The following PeerDependencies are needed so the component does work:

- `react >= 19`
- `react-dom >= 19`
- `typescript >= 6`

`typescript` is needed at build time, because the webpack plugin uses the TypeScript compiler to read your font configuration.

<p align="right">(<a href="#top">back to top</a>)</p>

---

## Usage

```ts
import {configureFonts, getFontThemeList, preloadFonts} from '@nfq/next-fonts';
import type {FontConfig, FontFamilies, FontItem, FontList} from '@nfq/next-fonts';
```

```js
const {WatchFontsConfigPlugin} = require('@nfq/next-fonts/webpack');
```

### Configure your fonts

Put your font files into `public/fonts/` and define them in your global styles file as `fontDefinitions`:

```ts
// src/client/ui/utils/globalStyles.ts
import {configureFonts} from '@nfq/next-fonts';

export const fontDefinitions = configureFonts({
    families: {
        Nunito: [
            {
                fontDisplay: 'swap',
                fontStyle: 'normal',
                fontWeight: 'normal',
                preload: true,
                src: '/fonts/nunito-regular.woff2'
            },
            {
                fontDisplay: 'swap',
                fontStyle: 'italic',
                fontWeight: 'normal',
                src: '/fonts/nunito-italic.woff2'
            }
        ],
        Poppins: [
            {
                fontDisplay: 'swap',
                fontStyle: 'normal',
                fontWeight: 'bold',
                preload: true,
                src: '/fonts/poppins-bold.woff2'
            }
        ]
    },
    usages: {
        Headline: 'Poppins',
        Paragraph: 'Nunito',
        Quote: 'Nunito'
    }
});
```

The configuration has two parts:

- `families` defines every font family once, under its real name (`Poppins`, `Nunito`). Its value is an array of [`FontItem`](#fontitem)s, one for every file of the family (weights, styles). The family name becomes the `font-family` name in the generated css.
- `usages` maps every usage to one of the families. Name the usages by what they are used for, in PascalCase (`Headline`, `Paragraph`), never by the font. Components only know the usage names, so if the design changes the font of the headlines, only `Headline: 'Poppins'` changes and every component stays as it is.

Several usages can share a family (`Paragraph` and `Quote` above). The family is still registered and preloaded only once.

`configureFonts` itself just returns the object you give it. Its job is the typing: every file entry is checked against [`FontItem`](#fontitem) (a wrong `fontWeight` or a `src` outside of `/fonts/` is a type error), and every usage has to name one of the families (`Headline: 'Lato'` without a `Lato` family is a type error).

> [!IMPORTANT]
>
> The webpack plugin does not import this file. It looks for exactly `export const fontDefinitions = configureFonts({...});`, takes the object out of the call and evaluates it on its own, without the imports or any other code of the file.  
> So the object has to be written as pure literals. A constant (`fontDisplay: display`), a spread of a shared entry or an imported value fails the build with a `ReferenceError` (for example `display is not defined`).  
> If the file has no `fontDefinitions` export in this form the plugin writes an empty css file.

### Generate the @font-face css

Add the webpack plugin in your `next.config.js` and tell it where your global styles file is and where the css should go:

```js
// next.config.js
const {WatchFontsConfigPlugin} = require('@nfq/next-fonts/webpack');

module.exports = {
    webpack(config) {
        config.plugins.push(new WatchFontsConfigPlugin({
            globalStylesPath: './src/client/ui/utils/globalStyles.ts',
            outputPath: './src/client/ui/assets/fonts/fonts.css'
        }));

        return config;
    }
};
```

The plugin generates the css file once when webpack starts. In watch mode (`next dev`) it generates it again as soon as a changed file has `globalStyles` in its path. The folder of `outputPath` has to exist, the plugin only writes the file.

For the example above the generated `fonts.css` looks like this (the plugin writes all rules into one line, here they are split up for readability):

```css
@font-face { font-display: swap; font-family: 'Nunito'; src: url('/fonts/nunito-regular.woff2') format('woff2'); font-weight: normal; font-style: normal; }
@font-face { font-display: swap; font-family: 'Nunito'; src: url('/fonts/nunito-italic.woff2') format('woff2'); font-weight: normal; font-style: italic; }
@font-face { font-display: swap; font-family: 'Poppins'; src: url('/fonts/poppins-bold.woff2') format('woff2'); font-weight: bold; font-style: normal; }
```

Two identical entries in a family give one rule.

Import the generated file once in your app:

```tsx
// src/pages/_app.tsx
import 'Fonts/fonts'; // "Fonts/*" is an alias for "./src/client/ui/assets/fonts/*"
```

### Preload your fonts

```tsx
// src/pages/_app.tsx
import {preloadFonts} from '@nfq/next-fonts';
import Head from 'next/head';

import {fontDefinitions} from 'UI/utils/globalStyles';

import type {AppProps} from 'next/app';

const App = ({Component, pageProps}: AppProps) => (
    <>
        <Head>
            {preloadFonts(fontDefinitions)}
        </Head>
        <Component {...pageProps} />
    </>
);
```

`preloadFonts` renders one `<link>` tag for every file entry with `preload: true`. Entries without `preload` are skipped, and every file gets only one tag, even if several entries use it. For an entry with several files (an array `src`) only the first file is preloaded: the browser uses the first format it supports, so put the files in order of preference. For the example above it renders:

```html
<link as="font" crossorigin="anonymous" href="/fonts/nunito-regular.woff2" rel="preload" type="font/woff2" />
<link as="font" crossorigin="anonymous" href="/fonts/poppins-bold.woff2" rel="preload" type="font/woff2" />
```

Set `preload: true` on every font that is visible above the fold, so the browser loads it before it needs it.

> [!WARNING]
>
> `preloadFonts` throws `Unknown font type: <ending>` for a preloaded file with an ending it does not know. (See [Supported formats](#supported-formats))

### Use the fonts in your components

`getFontThemeList` creates the `font-family` value for every usage of your configuration. Put it into your theme:

```ts
// src/client/ui/utils/globalStyles.ts
import {configureFonts, getFontThemeList} from '@nfq/next-fonts';

export const fontDefinitions = configureFonts({...});

export const theme: Theme = {
    fonts: getFontThemeList(fontDefinitions)
};
```

```ts
getFontThemeList(fontDefinitions);
// {
//     Headline: "'Poppins', Arial, sans-serif",
//     Paragraph: "'Nunito', Arial, sans-serif",
//     Quote: "'Nunito', Arial, sans-serif"
// }
```

And use the font through the theme in your components, never with a font name:

```ts
const Title = styled.h1`
    font-family: ${({theme}) => theme.fonts.Headline};
`;
```

### Variable fonts

For variable fonts `fontWeight` takes a range of two weights. One file then covers the whole range:

```ts
export const fontDefinitions = configureFonts({
    families: {
        Nunito: [
            {
                fontDisplay: 'swap',
                fontStyle: 'normal',
                fontWeight: '100 900',
                preload: true,
                src: '/fonts/nunito.woff2'
            },
            {
                fontDisplay: 'swap',
                fontStyle: 'italic',
                fontWeight: '100 900',
                preload: true,
                src: '/fonts/nunito-italic.woff2'
            }
        ]
    },
    usages: {
        Headline: 'Nunito',
        Paragraph: 'Nunito'
    }
});
```

`fontStyle` also takes an oblique angle or an angle range (`'oblique 10deg'`, `'oblique 0deg 20deg'`).

### Usage with a basePath

If your app runs under a Next.js `basePath`, the font urls need the same prefix. Set it in the plugin for the css and in `preloadFonts` for the preload tags:

```js
// next.config.js
config.plugins.push(new WatchFontsConfigPlugin({
    globalStylesPath: './src/client/ui/utils/globalStyles.ts',
    outputPath: './src/client/ui/assets/fonts/fonts.css',
    prefix: '/shop'
}));
```

```tsx
{preloadFonts(fontDefinitions, {prefix: '/shop'})}
// <link as="font" crossorigin="anonymous" href="/shop/fonts/poppins-bold.woff2" rel="preload" type="font/woff2" />
```

### Upgrading from version 1

Version 2 replaces the flat configuration (every key a font family named after its usage) with `families` and `usages`. Move the entries of every font into one family named after the font, and map the old keys to it:

```ts
// version 1
configureFonts({
    Headline: [{fontDisplay: 'swap', fontStyle: 'normal', fontWeight: 'bold', preload: true, src: '/fonts/lato-bold.woff2'}],
    Paragraph: [{fontDisplay: 'swap', fontStyle: 'normal', fontWeight: 'bold', preload: true, src: '/fonts/lato-bold.woff2'}]
});

// version 2
configureFonts({
    families: {
        Lato: [{fontDisplay: 'swap', fontStyle: 'normal', fontWeight: 'bold', preload: true, src: '/fonts/lato-bold.woff2'}]
    },
    usages: {
        Headline: 'Lato',
        Paragraph: 'Lato'
    }
});
```

`theme.fonts.Headline` stays as it is; only its value changes from `'Headline', …` to `'Lato', …`. The type `FontDefinition` is gone: use `FontConfig` (the whole configuration) or `FontFamilies` (the `families` part).

<p align="right">(<a href="#top">back to top</a>)</p>

---

## Props

### configureFonts

```ts
configureFonts<Families extends FontFamilies, Usages extends Record<string, keyof Families>>(config: FontConfig<Families, Usages>): FontConfig<Families, Usages>
```

| Param           | type                                      | required           | Description                                                                                                       |
| --------------- | ----------------------------------------- | :----------------: | ----------------------------------------------------------------------------------------------------------------- |
| config.families | Record\<string, [FontItem[]](#fontitem)\> | :white_check_mark: | Every font family under its real name, with the list of its files. The key is the `font-family` name in the css. |
| config.usages   | Record\<string, family name\>             | :white_check_mark: | Every usage (`Headline`, `Paragraph`) with the family it uses. Only names of `config.families` are allowed.      |

Returns the object as it is.

### FontItem

| Prop        | type                                                                                                     | required           | Description                                                                                                                                                           |
| ----------- | -------------------------------------------------------------------------------------------------------- | :----------------: | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| fontDisplay | 'auto'\|'block'\|'fallback'\|'optional'\|'swap'                                                          | :white_check_mark: | The `font-display` value of the `@font-face` rule.                                                                                                                    |
| fontStyle   | 'italic'\|'normal'\|'oblique'\|'oblique \<n\>deg'\|'oblique \<n\>deg \<n\>deg'                           | :white_check_mark: | The `font-style` value of the `@font-face` rule.                                                                                                                      |
| fontWeight  | '100'\|'200'\|'300'\|'400'\|'500'\|'600'\|'700'\|'800'\|'900'\|'bold'\|'normal'\|'\<weight\> \<weight\>' | :white_check_mark: | The `font-weight` value of the `@font-face` rule. Two of the number weights separated by a space (`'100 900'`) define the range of a variable font.                   |
| preload     | boolean                                                                                                  |                    | Set to true to render a preload tag for this file with [`preloadFonts`](#preloadfonts). For an array `src` the first file is preloaded.                               |
| src         | '/fonts/\<name\>.\<ending\>'\|'/fonts/\<name\>.\<ending\>'[]                                             | :white_check_mark: | The path of the font file in your `public` folder. It has to start with `/fonts/`. An array of files becomes a list of `url()` sources in the same `@font-face` rule. |

### getFontThemeList

```ts
getFontThemeList<Config extends FontConfig>(config: Config): FontList<Config>
```

| Param  | type                    | required           | Description                                                                                                          |
| ------ | ----------------------- | :----------------: | -------------------------------------------------------------------------------------------------------------------- |
| config | [FontConfig](#types)    | :white_check_mark: | Your font configuration. Returns an object with every usage and `'<Family>', Arial, sans-serif` as its value.       |

### preloadFonts

```ts
preloadFonts(config: FontConfig, options?: {prefix?: string}): JSX.Element[]
```

| Param          | type                 | required           | Description                                                                                                                                                                                  |
| -------------- | -------------------- | :----------------: | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| config         | [FontConfig](#types) | :white_check_mark: | Your font configuration. Returns one `<link rel="preload" as="font" crossorigin="anonymous">` tag for every file with `preload: true` (the first file of an array `src`), each file once. |
| options.prefix | string               |                    | A prefix put in front of every `href` (for example your `basePath`). Defaults to `''`.                                                                                                      |

Throws `Unknown font type: <ending>` for a preloaded file with an ending it does not know.

### WatchFontsConfigPlugin

```js
new WatchFontsConfigPlugin(options)
```

| Option           | type   | required | Description                                                                                                                                                                           |
| ---------------- | ------ | :------: | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| globalStylesPath | string |          | Path of the file with the `export const fontDefinitions = configureFonts({...});` (relative to the folder the build runs in). Defaults to `'./src/client/ui/utils/globalStyles.ts'`. |
| outputPath       | string |          | Path of the generated css file. The file is overwritten on every run, its folder has to exist. Defaults to `'./src/client/ui/assets/fonts/fonts.css'`.                              |
| prefix           | string |          | A prefix put in front of every font url in the css (for example your `basePath`). Defaults to `''`.                                                                                  |

The options object itself is required, even if you use all defaults (`new WatchFontsConfigPlugin({})`).

### Supported formats

| Ending        | `format()` in the css | Preload `type`                  |
| ------------- | --------------------- | ------------------------------- |
| `woff2`       | `woff2`               | `font/woff2`                    |
| `woff`        | `woff`                | `font/woff`                     |
| `ttf`         | `truetype`            | `font/ttf`                      |
| `otf`         | `opentype`            | `font/otf`                      |
| `otc`, `ttc`  | `collection`          | `font/collection`               |
| `svg`, `svgz` | `svg`                 | `image/svg+xml`                 |
| `eot`         | `embedded-opentype`   | `application/vnd.ms-fontobject` |

Any other ending gives an empty entry in the `src` list of the css and throws in `preloadFonts`.

### Types

```ts
type FontWeights = '100' | '200' | '300' | '400' | '500' | '600' | '700' | '800' | '900';

interface FontItem {
    fontDisplay: 'auto' | 'block' | 'fallback' | 'optional' | 'swap';
    fontStyle: 'italic' | 'normal' | 'oblique' | `oblique ${number}deg ${number}deg` | `oblique ${number}deg`;
    fontWeight: FontWeights | 'bold' | 'normal' | `${FontWeights} ${FontWeights}`;
    preload?: boolean;
    src: `/fonts/${string}.${string}`[] | `/fonts/${string}.${string}`;
}

type FontFamilies = Record<string, FontItem[]>;

interface FontConfig<Families extends FontFamilies, Usages extends Record<string, keyof Families & string>> {
    families: Families;
    usages: Usages;
}

type FontList<Config extends FontConfig> = {
    [Usage in keyof Config['usages']]: `'${Config['usages'][Usage]}', Arial, sans-serif`;
};
```

<p align="right">(<a href="#top">back to top</a>)</p>

---

## Support

Christoph Kruppe - [https://github.com/ckruppe] - c.kruppe@nfq.de  

<p align="right">(<a href="#top">back to top</a>)</p>
