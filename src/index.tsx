import React from 'react';

type FontWeights = '100' | '200' | '300' | '400' | '500' | '600' | '700' | '800' | '900';

export interface FontItem {
    fontDisplay: 'auto' | 'block' | 'fallback' | 'optional' | 'swap';
    fontStyle: 'italic' | 'normal' | 'oblique' | `oblique ${number}deg ${number}deg` | `oblique ${number}deg`;
    fontWeight: FontWeights | 'bold' | 'normal' | `${FontWeights} ${FontWeights}`;
    preload?: boolean;
    src: `/fonts/${string}.${string}`[] | `/fonts/${string}.${string}`;
}

/**
 * The `FontFamilies` type maps every font family name to the files of that family.
 * The key is the real family name (`Lato`) and becomes the `font-family` name in the generated css.
 */
export type FontFamilies = Record<string, FontItem[]>;

/**
 * The `FontConfig` type describes the whole font configuration.
 * `families` defines every font family once, `usages` names the family every usage (`Headline`, `Paragraph`) uses.
 */
export interface FontConfig<
    Families extends FontFamilies = FontFamilies,
    Usages extends Record<string, keyof Families & string> = Record<string, keyof Families & string>
> {
    /**
     * The `families` property defines every font family with all its files (weights, styles).
     * Every file is registered once in the css and preloaded at most once, however many usages share the family.
     */
    families: Families;
    /**
     * The `usages` property maps every usage name to one of the families above.
     * Components use the usage names through the theme, so a design change of a font only touches this mapping.
     */
    usages: Usages;
}

/**
 * The `FontList` type is the theme object `getFontThemeList` creates: every usage with the `font-family` value of its family.
 */
export type FontList<Config extends FontConfig> = {
    [Usage in keyof Config['usages']]: `'${Config['usages'][Usage]}', system-ui, sans-serif`;
};

/**
 * Configuration helper for fonts.
 * It returns the configuration as it is; its job is the typing: every file is checked against `FontItem` and every usage must name one of the families.
 *
 * @param config The font configuration with the families and the usages.
 * @returns The font configuration.
 *
 * @example
 * ```ts
 * export const fontDefinitions = configureFonts({
 *     families: {Lato: [{fontDisplay: 'swap', fontStyle: 'normal', fontWeight: 'bold', preload: true, src: '/fonts/lato-bold.woff2'}]},
 *     usages: {Headline: 'Lato', Paragraph: 'Lato'}
 * });
 * ```
 */
export const configureFonts = <
    const Families extends FontFamilies,
    const Usages extends Record<string, NoInfer<keyof Families & string>>
>(
    config: FontConfig<Families, Usages>
): FontConfig<Families, Usages> => config;

/**
 * Gets the font theme: the `font-family` value of every usage.
 *
 * @param config The font configuration.
 * @returns An object with every usage and `'<Family>', Arial, sans-serif` as its value.
 *
 * @example
 * ```ts
 * getFontThemeList(fontDefinitions); // {Headline: "'Lato', Arial, sans-serif", Paragraph: "'Lato', Arial, sans-serif"}
 * ```
 */
export const getFontThemeList = <Config extends FontConfig>(config: Config): FontList<Config> => Object.fromEntries(
    Object.entries(config.usages).map(([usage, family]) => [usage, `'${family}', system-ui, sans-serif`])
) as FontList<Config>;

interface Options {
    prefix?: string;
}

/**
 * Preloads fonts.
 * It renders one preload tag for every file of the families that is marked with `preload: true`, each file only once.
 * For a font with several files (an array `src`), only the first file is preloaded: the browser uses the first format it supports, so the list is in order of preference.
 *
 * @param config         The font configuration.
 * @param options        The options.
 * @param options.prefix An optional font prefix for the url.
 * @returns An array of font links.
 *
 * @example
 * ```tsx
 * <Head>{preloadFonts(fontDefinitions)}</Head>
 * ```
 */
export const preloadFonts = (config: FontConfig, {prefix = ''}: Options = {}) => Array.from(new Set(
    Object.values(config.families)
        .flat()
        .filter(({preload}) => preload)
        .flatMap(({src}): string[] => [src].flat().slice(0, 1))
), file => (
    <link
        key={file}
        as="font"
        crossOrigin="anonymous"
        href={`${prefix}${file}`}
        rel="preload"
        type={getFontType(file)}
    />
));

/**
 * Gets the font type.
 *
 * @param  font The font.
 * @returns The font type.
 * @throws {Error} If the font type is unknown.
 */
const getFontType = (font: string): string => {
    const ending = font.split('.').pop();

    switch (ending) {
        case 'otc':
        case 'ttc':
            return 'font/collection';
        case 'svg':
        case 'svgz':
            return 'image/svg+xml';
        case 'woff2':
            return 'font/woff2';
        case 'woff':
            return 'font/woff';
        case 'ttf':
            return 'font/ttf';
        case 'otf':
            return 'font/otf';
        case 'eot':
            return 'application/vnd.ms-fontobject';
        case undefined:
        default:
            throw new Error(`Unknown font type: ${ending!}`);
    }
};