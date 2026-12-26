import fs from 'fs';

import * as ts from 'typescript';

import type {FontConfig} from '..';

/**
 * The font css generator.
 */
export class FontCSSGenerator {
    /**
     * Constructor.
     *
     * @param globalStylesPath The global styles path.
     * @param outputPath       The css file output path.
     * @param prefix           The font loading prefix path.
     */
    constructor(
        readonly globalStylesPath = './src/client/ui/utils/globalStyles.ts',
        readonly outputPath = './src/client/ui/assets/fonts/fonts.css',
        readonly prefix = ''
    ) {}

    /**
     * Get the url string.
     *
     * @param src The source.
     * @returns The url string.
     */
    getUrlString(src: string) {
        const ending = src.split('.').pop();

        switch (ending) {
            case 'otc':
            case 'ttc':
                return `url('${this.prefix}${src}') format('collection')`;
            case 'svg':
            case 'svgz':
                return `url('${this.prefix}${src}') format('svg')`;
            case 'eot':
                return `url('${this.prefix}${src}') format('embedded-opentype')`;
            case 'woff2':
                return `url('${this.prefix}${src}') format('woff2')`;
            case 'woff':
                return `url('${this.prefix}${src}') format('woff')`;
            case 'ttf':
                return `url('${this.prefix}${src}') format('truetype')`;
            case 'otf':
                return `url('${this.prefix}${src}') format('opentype')`;
            case undefined:
            default:
                return '';
        }
    }

    /**
     * Create a single line string.
     *
     * @param strings The strings.
     * @param values  The values.
     * @returns The single line string.
     */
    singleLineString(strings: TemplateStringsArray, ...values: string[]) {
        let output = '';

        for (let i = 0; i < values.length; i++) {
            output += strings[Number(i)] + values[Number(i)];
        }
        output += strings[values.length];

        const lines = output.split(/(?:\r\n|\n|\r)/u);

        // Rip out the leading whitespace.
        return lines.map(line => line.replace(/^\s+/gmu, '')).join(' ').trim();
    }

    /**
     * Reads the font configuration from the global styles file.
     * It parses only this file (no TypeScript program, no imports resolved), finds `export const fontDefinitions = configureFonts({...});` in the syntax tree, takes the argument of the call and evaluates it on its own.
     * The argument has to be written as pure literals, because nothing else of the file is evaluated.
     *
     * @returns The font configuration, or null when the file has no `fontDefinitions` export in this form.
     *
     * @example
     * ```ts
     * const config = generator.readConfig();
     * ```
     */
    readConfig() {
        // Only this one file is parsed: no program, no type checking and none of the files it imports.
        // eslint-disable-next-line security/detect-non-literal-fs-filename, n/no-sync
        const text = fs.readFileSync(this.globalStylesPath, 'utf8');
        const source = ts.createSourceFile(this.globalStylesPath, text, ts.ScriptTarget.Latest, true);
        const printer = ts.createPrinter({newLine: ts.NewLineKind.LineFeed});
        let argument: ts.Expression | undefined;

        ts.forEachChild(source, node => {
            const isExported = ts.isVariableStatement(node)
                && node.modifiers?.some(({kind}) => kind === ts.SyntaxKind.ExportKeyword);

            if (!isExported) {
                return;
            }

            for (const declaration of node.declarationList.declarations) {
                const {initializer, name} = declaration;

                if (
                    ts.isIdentifier(name)
                    && name.text === 'fontDefinitions'
                    && initializer
                    && ts.isCallExpression(initializer)
                    && ts.isIdentifier(initializer.expression)
                    && initializer.expression.text === 'configureFonts'
                ) {
                    [argument] = initializer.arguments;
                }
            }
        });

        if (!argument) {
            return null;
        }

        const code = ts.transpileModule(`return (${printer.printNode(ts.EmitHint.Expression, argument, source)});`, {}).outputText
            .replace('"use strict";\n', '');

        // eslint-disable-next-line @typescript-eslint/no-implied-eval, no-new-func, @typescript-eslint/no-unsafe-call
        return new Function(code)() as FontConfig;
    }

    /**
     * Generate the font css.
     * Every family gets one `@font-face` rule per file entry; identical rules are written only once.
     */
    generate() {
        const config = this.readConfig();
        const rules = new Set<string>();

        for (const [family, faces] of Object.entries(config?.families ?? {})) {
            for (const face of faces) {
                const sources = [face.src].flat().map(src => this.getUrlString(src));

                rules.add(this.singleLineString`@font-face {
                    font-display: ${face.fontDisplay};
                    font-family: '${family}';
                    src: ${sources.join(', ')};
                    font-weight: ${face.fontWeight};
                    font-style: ${face.fontStyle};
                }`);
            }
        }

        // eslint-disable-next-line security/detect-non-literal-fs-filename, n/no-sync
        fs.writeFileSync(this.outputPath, Array.from(rules).join(''));
    }
}