export default [
 {files:['sw.js'],languageOptions:{globals:{self:'readonly',caches:'readonly'}}},
 {ignores:['dist/**','node_modules/**']},
 {files:['**/*.js'],languageOptions:{ecmaVersion:'latest',sourceType:'module',globals:{window:'readonly',document:'readonly',Blob:'readonly',console:'readonly',process:'readonly',Buffer:'readonly',Uint8Array:'readonly',fetch:'readonly',setTimeout:'readonly',URL:'readonly'}},rules:{'no-undef':'error','no-unused-vars':['error',{argsIgnorePattern:'^_'}],'no-dupe-keys':'error','no-unreachable':'error','no-constant-condition':'error','no-unsafe-finally':'error','no-redeclare':'error','eqeqeq':'error'}}
];
