/* eslint-disable @typescript-eslint/no-unsafe-call */
import fs from 'fs';
import os from 'os';
import path from 'path';

import coverage from '@cypress/code-coverage/task';
import {defineConfig} from 'cypress';

import {FontCSSGenerator} from './src/webpack/FontCSSGenerator';

import type {Configuration} from 'webpack';

export default defineConfig({
    component: {
        devServer: {
            bundler: 'webpack',
            framework: 'react',
            /**
             * The webpack configuration to use when bundling your components.
             *
             * @returns Webpack configuration.
             */
            webpackConfig() {
                const config: Configuration & {devServer: {allowedHosts: 'all'}} = {
                    devServer: {allowedHosts: 'all'},
                    module: {
                        rules: [
                            {
                                test: /\.(js|jsx|ts|tsx)$/u,
                                use: {loader: 'babel-loader'}
                            },
                            {
                                test: /\.(png|jpg|woff|woff2|eot|ttf|svg)$/u,
                                type: 'asset/resource'
                            }
                        ]
                    },
                    resolve: {
                        extensions: [
                            '.js',
                            '.jsx',
                            '.ts',
                            '.tsx',
                            '.css',
                            '.png',
                            '.jpeg',
                            '.jpg',
                            '.json',
                            '.svg'
                        ]
                    },
                    target: 'web'
                };

                return config;
            }
        },
        env: {
            codeCoverage: {exclude: ['cypress/**/*.*']},
            NODE_ENV: 'test'
        },
        reporter: 'mochawesome',
        reporterOptions: {
            html: false,
            json: true,
            overwrite: false,
            reportDir: 'cypress/reports'
        },
        /**
         * Sets up plugins and so on.
         *
         * @param on     Cypress event handler.
         * @param config Cypress configuration.
         * @returns Cypress configuration.
         */
        setupNodeEvents(on, config) {
            coverage(on, config);
            on('task', {
                /**
                 * Runs the css generator on a global styles file and returns the css it writes.
                 * The css goes to a temporary file that is removed again.
                 *
                 * @param globalStylesPath The path of the global styles file, relative to the repository.
                 * @returns The generated css.
                 */
                generateFontCss(globalStylesPath: string) {
                    const outputPath = path.join(os.tmpdir(), `nfq-next-fonts-${process.pid}-${Date.now()}.css`);

                    try {
                        new FontCSSGenerator(globalStylesPath, outputPath).generate();

                        // eslint-disable-next-line n/no-sync, security/detect-non-literal-fs-filename
                        return fs.readFileSync(outputPath, 'utf8');
                    } finally {
                        // eslint-disable-next-line n/no-sync, security/detect-non-literal-fs-filename
                        if (fs.existsSync(outputPath)) {
                            // eslint-disable-next-line n/no-sync, security/detect-non-literal-fs-filename
                            fs.unlinkSync(outputPath);
                        }
                    }
                }
            });

            return config;
        }
    }
});