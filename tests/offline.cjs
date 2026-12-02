const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const dist = path.resolve(__dirname, '../src');
const index = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const release = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf8');
const asset = (name) => fs.readFileSync(path.join(dist,name), 'utf8');
const styles = [...index.matchAll(/<link\b[^>]*?href="([^"]+\.css)"/gi)].map(m=>m[1]);
const scripts = [...index.matchAll(/<script\b[^>]*?src="([^"]+\.js)"/gi)].map(m=>m[1]);
assert.ok(scripts.includes('kitchen.js') && scripts.includes('game.js'));
assert.ok(styles.includes('kitchen.css'));
assert.ok(scripts.indexOf('app.js') > scripts.indexOf('kitchen.js'));
const clean=(s)=>s.replace(/\r\n/g,'\n').trim();
const embeddedScripts = [...release.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const embeddedStyles = [...release.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m=>m[1]);
assert.equal(embeddedStyles.length,styles.length);assert.equal(embeddedScripts.length,scripts.length);
for (let i=0;i<scripts.length;i++) {
  assert.equal(clean(embeddedScripts[i]),clean(asset(scripts[i]).replace(/<\/script/gi,'<\\/script')),scripts[i]+' stale or misordered');
  new vm.Script(embeddedScripts[i],{filename:scripts[i]});
}
for (let i=0;i<styles.length;i++) assert.equal(clean(embeddedStyles[i]),clean(asset(styles[i]).replace(/<\/style/gi,'<\\/style')),styles[i]+' stale or misordered');
const shell = release.replace(/<(style|script)\b[^>]*>[\s\S]*?<\/\1>/g,'');
assert.doesNotMatch(shell,/<[a-z][^>]*\b(?:src|href|srcset|poster)=["'](?!#|data:)[^"']+/i);
const ids=[...shell.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(ids.length,new Set(ids).size,'duplicate id');
console.log('Offline HTML matches source, with '+scripts.length+' scripts and '+styles.length+' styles, in correct order.');
