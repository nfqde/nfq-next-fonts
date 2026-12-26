import React from 'react';

import {getFontThemeList, preloadFonts} from '../../src/index';
import {fileType, fontsDefault, fullError, multipleFiles, noPreload, sharedFamily} from '../fixtures/fontDefinitions';

describe('Preload Tag Generation', () => {
    context('Preload Fonts', () => {
        before(() => {
            expect(preloadFonts, 'preloadFonts').to.be.a('function');
        });

        it('Generates nothing if no preload option set.', () => {
            cy.mount(<head>{preloadFonts(noPreload)}</head>);
            cy.get('head').find('link').should('not.exist');
        });

        it('Should preload only one file.', () => {
            cy.mount(<head>{preloadFonts(fontsDefault)}</head>);
            cy.get('head').find('link').should('have.length', 1);
        });

        it('Should set right properties.', () => {
            cy.mount(<head>{preloadFonts(fontsDefault)}</head>);
            cy.get('head').find('link').should('have.attr', 'as', 'font');
            cy.get('head').find('link').should('have.attr', 'crossorigin', 'anonymous');
            cy.get('head').find('link').should('have.attr', 'href', '/fonts/lato-bold.woff2');
            cy.get('head').find('link').should('have.attr', 'rel', 'preload');
            cy.get('head').find('link').should('have.attr', 'type', 'font/woff2');
        });

        it('Should get right font types.', () => {
            cy.mount(<head>{preloadFonts(fileType)}</head>);
            cy.get('head').find('link').eq(0).should('have.attr', 'type', 'font/collection');
            cy.get('head').find('link').eq(1).should('have.attr', 'type', 'font/collection');
            cy.get('head').find('link').eq(2).should('have.attr', 'type', 'image/svg+xml');
            cy.get('head').find('link').eq(3).should('have.attr', 'type', 'image/svg+xml');
            cy.get('head').find('link').eq(4).should('have.attr', 'type', 'font/woff2');
            cy.get('head').find('link').eq(5).should('have.attr', 'type', 'font/woff');
            cy.get('head').find('link').eq(6).should('have.attr', 'type', 'font/ttf');
            cy.get('head').find('link').eq(7).should('have.attr', 'type', 'font/otf');
            cy.get('head').find('link').eq(8).should('have.attr', 'type', 'application/vnd.ms-fontobject');
        });

        it('Should preload only the first file of a font with several files.', () => {
            cy.mount(<head>{preloadFonts(multipleFiles)}</head>);
            cy.get('head').find('link').should('have.length', 1);
            cy.get('head').find('link').should('have.attr', 'href', '/fonts/lato-bold.woff2');
            cy.get('head').find('link').should('have.attr', 'type', 'font/woff2');
        });

        it('Should preload every file only once.', () => {
            cy.mount(<head>{preloadFonts(sharedFamily)}</head>);
            cy.get('head').find('link').should('have.length', 2);
            cy.get('head').find('link').eq(0).should('have.attr', 'href', '/fonts/lato-bold.woff2');
            cy.get('head').find('link').eq(1).should('have.attr', 'href', '/fonts/lato-regular.woff2');
        });

        it('Should throw if fonts cant get parsed', () => {
            let spy;

            try {
                spy = cy.spy(preloadFonts).as('preloadFonts');

                spy(fullError);
            } catch (e) {
                expect(e).to.be.an('error');
            }

            expect(spy).to.have.thrown();
        });
    });

    context('Generate Font List', () => {
        before(() => {
            expect(getFontThemeList, 'getFontThemeList').to.be.a('function');
        });

        it('Should generate a font list', () => {
            const fontList = getFontThemeList(fileType);

            expect(fontList).to.be.an('object');
            expect(fontList).to.have.property('CourierNew');
            expect(fontList).to.have.property('Helvetica');
            expect(fontList).to.have.property('Lato');
            expect(fontList).to.have.property('Lavita');
            expect(fontList).to.have.property('OpenSans');
            expect(fontList).to.have.property('Roboto');
            expect(fontList).to.have.property('SourceSansPro');
            expect(fontList).to.have.property('TimesNewRoman');
            expect(fontList.CourierNew).to.be.a('string');
            expect(fontList.CourierNew).to.equal("'CourierNew', Arial, sans-serif");
            expect(fontList.Helvetica).to.be.a('string');
            expect(fontList.Helvetica).to.equal("'Helvetica', Arial, sans-serif");
            expect(fontList.Lato).to.be.a('string');
            expect(fontList.Lato).to.equal("'Lato', Arial, sans-serif");
            expect(fontList.Lavita).to.be.a('string');
            expect(fontList.Lavita).to.equal("'Lavita', Arial, sans-serif");
            expect(fontList.OpenSans).to.be.a('string');
            expect(fontList.OpenSans).to.equal("'OpenSans', Arial, sans-serif");
            expect(fontList.Roboto).to.be.a('string');
            expect(fontList.Roboto).to.equal("'Roboto', Arial, sans-serif");
            expect(fontList.SourceSansPro).to.be.a('string');
            expect(fontList.SourceSansPro).to.equal("'SourceSansPro', Arial, sans-serif");
            expect(fontList.TimesNewRoman).to.be.a('string');
            expect(fontList.TimesNewRoman).to.equal("'TimesNewRoman', Arial, sans-serif");
        });

        it('Should give every usage the family it names', () => {
            expect(getFontThemeList(sharedFamily)).to.deep.equal({
                Headline: "'Lato', Arial, sans-serif",
                Paragraph: "'Lato', Arial, sans-serif",
                Quote: "'Nunito', Arial, sans-serif"
            });
        });
    });

    context('Generate Font CSS', () => {
        it('Should write one @font-face rule per family file, under the family name', () => {
            cy.task<string>('generateFontCss', 'cypress/fixtures/generator/globalStyles.ts').then(css => {
                const rules = css.match(/@font-face \{[^}]*\}/gu) ?? [];

                expect(rules, 'rules').to.have.length(3);
                expect(rules[0]).to.equal("@font-face { font-display: swap; font-family: 'Lato'; src: url('/fonts/lato-bold.woff2') format('woff2'); font-weight: bold; font-style: normal; }");
                expect(rules[1]).to.equal("@font-face { font-display: swap; font-family: 'Lato'; src: url('/fonts/lato-italic.woff2') format('woff2'), url('/fonts/lato-italic.woff') format('woff'); font-weight: 100 900; font-style: italic; }");
                expect(rules[2]).to.equal("@font-face { font-display: optional; font-family: 'Nunito'; src: url('/fonts/nunito-regular.woff2') format('woff2'); font-weight: normal; font-style: normal; }");
                expect(css).not.to.contain('Headline');
            });
        });

        it('Should write an empty file without a fontDefinitions export', () => {
            cy.task<string>('generateFontCss', 'cypress/fixtures/fontDefinitions.ts').should('equal', '');
        });
    });
});