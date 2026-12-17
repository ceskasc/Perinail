import {readFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
const html=readFileSync('index.html','utf8');
const css=readFileSync('assets/fonts.css','utf8');
for(const [,path] of html.matchAll(/(?:src|srcset|href)="([^"]+)"/g)){
 if(path.startsWith('#')) assert(html.includes('id="'+path.slice(1)+'"'), 'Missing anchor '+path);
 else if(!path.startsWith('http')) assert(existsSync(path.split('?')[0]),'Missing file '+path);
}
for(const [,path] of css.matchAll(/url\(([^)]+)\)/g))assert(existsSync('assets/'+path),'Missing font '+path);
assert(html.includes('name="viewport"'));
assert(html.includes('noindex'));
assert(html.includes('randevu oluşturulmaz'));
execFileSync(process.execPath,['--check','app.js']);
assert(html.indexOf('data-step="1"')<html.indexOf('data-step="2"'));
assert(html.indexOf('id="day-options"')<html.indexOf('name="service"'));
execFileSync(process.execPath,['--test','tests/booking.test.mjs'],{stdio:'inherit'});
console.log('PASS: assets, anchors, fonts, preview safety, JS syntax');
