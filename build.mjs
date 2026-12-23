import {build} from 'esbuild';import fs from 'fs';
const r=await build({entryPoints:['src/main.js'],bundle:true,minify:true,format:'esm',write:false,target:'es2020',legalComments:'none',charset:'utf8'});
let h=fs.readFileSync('src/index.tpl.html','utf8');const js=r.outputFiles[0].text.replace(/<\/script/g,'<\\/script');
h=h.replace('/*CSS*/',()=>fs.readFileSync('src/style.css','utf8')).replace('/*JS*/',()=>js);fs.mkdirSync('dist',{recursive:true});fs.writeFileSync('dist/index.html',h);console.log((h.length/1024|0)+'KB');
