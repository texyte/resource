// @ts-check
// Texyte ESLint flat configuration (port of the Texyte .eslintrc.json for angular-eslint 22)
const eslint = require('@eslint/js');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');

module.exports = tseslint.config(
    {
        files: [ '**/*.ts' ],
        extends: [
            eslint.configs.recommended,
            ...tseslint.configs.recommended,
            ...angular.configs.tsRecommended,
        ],
        processor: angular.processInlineTemplates,
        rules: {
            '@angular-eslint/component-selector': [ 'error', { type: 'element', prefix: 'app', style: 'kebab-case' } ],
            '@angular-eslint/directive-selector': [ 'warn', { type: 'attribute', prefix: 'app', style: 'camelCase' } ],
            '@angular-eslint/no-output-native': 'off',
            '@angular-eslint/no-output-on-prefix': 'off',
            '@angular-eslint/contextual-lifecycle': 'warn',
            '@angular-eslint/prefer-standalone': 'error',
            '@angular-eslint/prefer-signals': 'warn',
            '@angular-eslint/prefer-output-readonly': 'error',
            '@typescript-eslint/consistent-type-definitions': 'error',
            '@typescript-eslint/explicit-member-accessibility': [ 'error', { accessibility: 'explicit' } ],
            '@typescript-eslint/member-ordering': [ 'error', {
                default: [
                    'static-field',
                    'instance-field',
                    'constructor',
                    'public-instance-method',
                    'protected-instance-method',
                    'private-instance-method',
                ],
            } ],
            '@typescript-eslint/no-shadow': 'error',
            '@typescript-eslint/no-empty-interface': 'off',
            '@typescript-eslint/no-empty-object-type': 'off',
            '@typescript-eslint/no-explicit-any': 'off',
            '@typescript-eslint/no-inferrable-types': 'off',
            '@typescript-eslint/no-unused-vars': 'off',
            '@typescript-eslint/no-unused-expressions': 'off',
            '@typescript-eslint/ban-ts-comment': 'off',
            '@typescript-eslint/no-unsafe-function-type': 'off',
            '@typescript-eslint/no-wrapper-object-types': 'off',
            'brace-style': [ 'error', '1tbs' ],
            'curly': [ 'error', 'all' ],
            'quotes': [ 'error', 'single', { avoidEscape: true } ],
            'semi': [ 'error', 'always' ],
            'no-multiple-empty-lines': [ 'error', { max: 1, maxEOF: 0, maxBOF: 0 } ],
            'object-curly-spacing': [ 'error', 'always' ],
            'object-shorthand': [ 'error', 'never' ],
            'no-console': [ 'error', { allow: [ 'log', 'error', 'warn' ] } ],
            'no-bitwise': 'error',
            'no-shadow': 'off',
            'no-cond-assign': 'off',
            'no-prototype-builtins': 'off',
            'no-restricted-imports': [ 'error', {
                patterns: [
                    { group: [ 'rxjs/operators' ], message: 'Import operators from \'rxjs\'.' },
                    { group: [ 'rxjs/internal/*' ], message: 'Use the public rxjs API.' },
                ],
            } ],
            'eqeqeq': 'off',
            'prefer-rest-params': 'off',
            'prefer-spread': 'off',
        },
    },
    {
        files: [ '**/*.html' ],
        extends: [
            ...angular.configs.templateRecommended,
            ...angular.configs.templateAccessibility,
        ],
        rules: {
            '@angular-eslint/template/prefer-control-flow': 'error',
            '@angular-eslint/template/label-has-associated-control': 'off',
            '@angular-eslint/template/alt-text': 'off',
            '@angular-eslint/template/eqeqeq': 'off',
            '@angular-eslint/template/no-negated-async': 'off',
        },
    },
);
