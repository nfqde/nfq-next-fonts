import {configureFonts, getFontThemeList} from '../../src';

import type {FontList} from '../../src';

export const fullError = configureFonts({
    families: {
        Lato: [
            {
                fontDisplay: 'swap',
                fontStyle: 'normal',
                fontWeight: 'bold',
                preload: true,
                src: '/fonts/lato-bold.bla'
            }
        ]
    },
    usages: {
        Lato: 'Lato'
    }
});

export const noPreload = configureFonts({
    families: {
        Lato: [
            {
                fontDisplay: 'swap',
                fontStyle: 'normal',
                fontWeight: 'bold',
                src: '/fonts/lato-bold.woff2'
            },
            {
                fontDisplay: 'swap',
                fontStyle: 'normal',
                fontWeight: 'normal',
                src: '/fonts/lato-regular.woff2'
            }
        ]
    },
    usages: {
        Lato: 'Lato'
    }
});

export const multipleFiles = configureFonts({
    families: {
        Lato: [
            {
                fontDisplay: 'swap',
                fontStyle: 'normal',
                fontWeight: 'bold',
                preload: true,
                src: ['/fonts/lato-bold.woff2', '/fonts/lato-bold.woff']
            },
            {
                fontDisplay: 'swap',
                fontStyle: 'normal',
                fontWeight: 'normal',
                preload: true,
                src: []
            }
        ]
    },
    usages: {
        Lato: 'Lato'
    }
});

export const fontsDefault = configureFonts({
    families: {
        Lato: [
            {
                fontDisplay: 'swap',
                fontStyle: 'normal',
                fontWeight: 'bold',
                preload: true,
                src: '/fonts/lato-bold.woff2'
            },
            {
                fontDisplay: 'swap',
                fontStyle: 'normal',
                fontWeight: 'normal',
                src: '/fonts/lato-regular.woff2'
            }
        ]
    },
    usages: {
        Lato: 'Lato'
    }
});

export const fileType = configureFonts({
    families: {
        CourierNew: [
            {
                fontDisplay: 'swap',
                fontStyle: 'normal',
                fontWeight: 'bold',
                preload: true,
                src: '/fonts/lato-bold.otc'
            }
        ],
        Helvetica: [
            {
                fontDisplay: 'swap',
                fontStyle: 'normal',
                fontWeight: 'bold',
                preload: true,
                src: '/fonts/lato-bold.ttc'
            }
        ],
        Lato: [
            {
                fontDisplay: 'swap',
                fontStyle: 'normal',
                fontWeight: 'bold',
                preload: true,
                src: '/fonts/lato-bold.svg'
            }
        ],
        Lavita: [
            {
                fontDisplay: 'swap',
                fontStyle: 'normal',
                fontWeight: 'bold',
                preload: true,
                src: '/fonts/lato-bold.svgz'
            }
        ],
        OpenSans: [
            {
                fontDisplay: 'swap',
                fontStyle: 'normal',
                fontWeight: 'bold',
                preload: true,
                src: '/fonts/lato-bold.woff2'
            }
        ],
        Roboto: [
            {
                fontDisplay: 'swap',
                fontStyle: 'normal',
                fontWeight: 'bold',
                preload: true,
                src: '/fonts/lato-bold.woff'
            }
        ],
        SourceSansPro: [
            {
                fontDisplay: 'swap',
                fontStyle: 'normal',
                fontWeight: 'bold',
                preload: true,
                src: '/fonts/lato-bold.ttf'
            }
        ],
        TimesNewRoman: [
            {
                fontDisplay: 'swap',
                fontStyle: 'normal',
                fontWeight: 'bold',
                preload: true,
                src: '/fonts/lato-bold.otf'
            }
        ],
        Verdana: [
            {
                fontDisplay: 'swap',
                fontStyle: 'normal',
                fontWeight: 'bold',
                preload: true,
                src: '/fonts/lato-bold.eot'
            }
        ]
    },
    usages: {
        CourierNew: 'CourierNew',
        Helvetica: 'Helvetica',
        Lato: 'Lato',
        Lavita: 'Lavita',
        OpenSans: 'OpenSans',
        Roboto: 'Roboto',
        SourceSansPro: 'SourceSansPro',
        TimesNewRoman: 'TimesNewRoman',
        Verdana: 'Verdana'
    }
});

export const sharedFamily = configureFonts({
    families: {
        Lato: [
            {
                fontDisplay: 'swap',
                fontStyle: 'normal',
                fontWeight: 'bold',
                preload: true,
                src: '/fonts/lato-bold.woff2'
            },
            {
                fontDisplay: 'swap',
                fontStyle: 'normal',
                fontWeight: 'normal',
                preload: true,
                src: '/fonts/lato-regular.woff2'
            }
        ],
        Nunito: [
            {
                fontDisplay: 'swap',
                fontStyle: 'normal',
                fontWeight: 'normal',
                preload: true,
                src: '/fonts/lato-regular.woff2'
            }
        ]
    },
    usages: {
        Headline: 'Lato',
        Paragraph: 'Lato',
        Quote: 'Nunito'
    }
});

configureFonts({
    families: {
        Lato: [
            {
                fontDisplay: 'swap',
                fontStyle: 'normal',
                fontWeight: 'bold',
                src: '/fonts/lato-bold.woff2'
            }
        ]
    },
    usages: {
        // @ts-expect-error A usage can only name a family of the configuration.
        Headline: 'Poppins'
    }
});

export const sharedFamilyTheme: FontList<typeof sharedFamily> = getFontThemeList(sharedFamily);

// @ts-expect-error The theme only has the usages of the configuration.
export const unknownUsage = sharedFamilyTheme.Caption;