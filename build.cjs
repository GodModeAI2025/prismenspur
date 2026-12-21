// Optional. The committed index.html runs directly without Node or external files.
const fs=require('node:fs');
const src=name=>fs.readFileSync('src/'+name,'utf8');
const html=src('page.html').replaceAll('ICON_URI','data:image/svg+xml;base64,'+Buffer.from(src('icon.svg')).toString('base64'))
 .replace('/*STYLE*/',()=>src('style.css'))
 .replace('/*JS*/',()=>['engine','art','link','app'].map(n=>src(n+'.js')).join('\n'));
if(process.argv.includes('--check')) require('node:assert').equal(html,fs.readFileSync('index.html','utf8'));
else fs.writeFileSync('index.html',html);
