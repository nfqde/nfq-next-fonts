import React from 'react';

type FontWeights = '100' | '200' | '300' | '400' | '500' | '600' | '700' | '800' | '900';

export interface FontItem {
    fontDisplay: 'auto' | 'block' | 'fallback' | 'optional' | 'swap';
    fontStyle: 'italic' | 'normal' | 'oblique' | `oblique ${number}deg ${number}deg` | `oblique ${number}deg`;
    fontWeight: FontWeights | 'bold' | 'normal' | `${FontWeights} ${FontWeights}`;
    preload?: boolean;
    src: `/fonts/${string}.${string}`[] | `/fonts/${string}.${string}`;
}

export type FontDefinition<Type extends Record<string, FontItem[]>> = {
    [Property in keyof Type]: FontItem[];
};

export type FontList<Type> = {
    [Property in keyof Type]: `'${string}', Arial, sans-serif`;
};

/**
 * Configuration Helper for fonts.
 *
 * @param config The font configuration.
 * @returns The font configuration.
 */
export const configureFonts = <T extends FontDefinition<T>>(config: T): T => config;

/**
 * Gets the font theme.
 *
 * @param config The font configuration.
 * @returns The font theme.
 */
export const getFontThemeList = <T extends FontDefinition<T>>(config: T): FontList<T> => Object.fromEntries(
    Object.entries(config).map(([key]) => [key, `'${key}', Arial, sans-serif`])
) as FontList<T>;

interface Options {
    prefix?: string;
}

/**
 * Preloads fonts.
 * For a font with several files (an array `src`), only the first file is preloaded: the browser uses the first format it supports, so the list is in order of preference.
 *
 * @param fontDefinitions The font definitions.
 * @param options         The options.
 * @param options.prefix  An optional font prefix for the url.
 *
 * @returns An array of font links.
 */
export const preloadFonts = (
    fontDefinitions: FontDefinition<Record<string, FontItem[]>>,
    {prefix = ''}: Options = {}
) => Object
    .values(fontDefinitions)
    .filter(font => font.some(({preload}) => preload))
    .map(font => font.filter(({preload}) => preload))
    .flatMap(font => font.flatMap(({src}) => [src].flat().slice(0, 1).map(file => (
        <link
            key={file}
            as="font"
            crossOrigin="anonymous"
            href={`${prefix}${file}`}
            rel="preload"
            type={getFontType(file)}
        />
    ))));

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