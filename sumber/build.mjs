// node build.mjs : menggabungkan sumber menjadi satu berkas HTML yang berjalan tanpa internet
import fs from 'fs';import{buildSync}from'esbuild';
const r=f=>fs.readFileSync(f,'utf8'),u=(f,t)=>`data:${t};base64,`+fs.readFileSync(f).toString('base64');
const font=[400,700].map(w=>`@font-face{font-family:Instrument;font-weight:${w};src:url(${u(`instrument-sans-latin-${w}-normal.woff2`,'font/woff2')}) format("woff2")}`).join('\n')+`\n@font-face{font-family:Yunani;src:url(${u('yunani.woff2','font/woff2')}) format("woff2")}`;
const foto=['rafi','atilla','aprilio','aji'].map(n=>`.p-${n}{background-image:url(${u(n+'.webp','image/webp')})}`).join('\n');
fs.writeFileSync('app.js',['a.js','b.js','c.js'].map(r).join('\n'));
buildSync({entryPoints:['app.js'],bundle:true,minify:true,format:'iife',target:'es2022',charset:'utf8',outfile:'app.min.js'});
const js=r('app.min.js').replace(/<\/script/g,'<\\/script');
fs.writeFileSync('../index.html',r('halaman.html').replace('/*FONT*/',()=>font).replace('/*FOTO*/',()=>foto).replace('/*CSS*/',()=>r('gaya.css').replace('/*RELIEF*/',()=>u('relief.webp','image/webp'))).replace('/*DATA*/',()=>r('rcs.json')).replace('/*APP*/',()=>js));
fs.rmSync('app.js');fs.rmSync('app.min.js');console.log('index.html',fs.statSync('../index.html').size/1024|0,'KB');
