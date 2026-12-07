import resolve from '@rollup/plugin-node-resolve';          // 使用node_modules包
import terser from '@rollup/plugin-terser';                 // 代码压缩
import babel from '@rollup/plugin-babel';                   // ECMAScript兼容
import pkg from './package.json' with { type:'json' };     // 获取package信息

// 把 .css 当纯文本导入，样式挂载方式交给组件自己决定
// 不用 rollup-plugin-import-css：它会在模块作用域生成 `new CSSStyleSheet()`，
// Safari 16.4 以下 CSSStyleSheet 不可构造，脚本会在 customElements.define 之前抛错
const rawCss = () => ({
    name: 'raw-css',
    transform(code, id) {
        if (id.endsWith('.css')) {
            return {code: `export default ${JSON.stringify(code)};`, map: null};
        }
    }
});

// 版权信息
const repository = pkg.repository.url.replace(/(.+)(:\/\/.+)\.git$/,'https$2');
const now = new Date();
const date = (new Date(now.getTime()-now.getTimezoneOffset()*60000)).toISOString().substring(0,10);
const banner = `/*!
 * ${pkg.name} v${pkg.version}
 * ${pkg.description}
 * ${pkg.homepage}
 *
 * Copyright (c) 2024-present, ${pkg.author}
 *
 * Released under the ${pkg.license} License
 * ${repository}
 *
 * Created on: ${date}
 */`;

const commonPlugins = [
    resolve(),
    rawCss(),
    babel({
        babelHelpers: 'runtime',
        exclude:'node_modules/**'
    }),
    terser()
];

 export default [{
    input: './src/widget-qrcode.js',
    output:[{
        file: './dist/widget-qrcode.min.js',
        format: 'umd',
        banner
    },{
        file: './dist/widget-qrcode.min.mjs',
        format: 'es',
        banner
    }],
    plugins: commonPlugins,
    watch: {
        exclude: 'node_modules/**'
    }
},{
    input: './src/toQRCode.js',
    output:[{
        file: './dist/toQRCode.min.js',
        format: 'umd',
        banner,
        name: 'toQRCode',
    },{
        file: './dist/toQRCode.min.mjs',
        format: 'es',
        banner
    }],
    plugins: [
        resolve(),
        babel({
            babelHelpers: 'runtime',
            exclude:'node_modules/**'
        }),
        terser()
    ],
    watch: {
        exclude: 'node_modules/**'
    }
}];
