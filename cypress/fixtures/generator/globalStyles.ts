import {configureFonts, getFontThemeList} from '../../../src';

export const fontDefinitions = configureFonts({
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
                fontWeight: 'bold',
                preload: true,
                src: '/fonts/lato-bold.woff2'
            },
            {
                fontDisplay: 'swap',
                fontStyle: 'italic',
                fontWeight: '100 900',
                src: ['/fonts/lato-italic.woff2', '/fonts/lato-italic.woff']
            }
        ],
        Nunito: [
            {
                fontDisplay: 'optional',
                fontStyle: 'normal',
                fontWeight: 'normal',
                src: '/fonts/nunito-regular.woff2'
            }
        ]
    },
    usages: {
        Headline: 'Lato',
        Paragraph: 'Lato',
        Quote: 'Nunito'
    }
});

export const theme = {fonts: getFontThemeList(fontDefinitions)};