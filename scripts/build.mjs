import {cpSync,mkdirSync,rmSync} from 'node:fs';
rmSync('dist',{recursive:true,force:true});mkdirSync('dist');
for(const path of ['index.html','styles.css','app.js','booking-core.mjs','assets','robots.txt','.nojekyll','licenses']) cpSync(path,'dist/'+path,{recursive:true});
console.log('Static build written to dist/');
