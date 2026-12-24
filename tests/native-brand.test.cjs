'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const path=require('node:path');
const {parseHTML}=require('linkedom');
const candidate=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8'),src=fs.readFileSync(path.join(__dirname,'..','fekra-native-brand.js'),'utf8');
assert.equal(candidate.split('<script src="./fekra-native-brand.js"></script>').length,2);
const fixture=platform=>{
 const {document}=parseHTML(candidate);
 const prior=document.toString();
 const context={document,window:platform===undefined?{}:{Capacitor:platform}};
 vm.runInNewContext(src,context);return {document,prior,context};
};
for(const p of [undefined,{}, {isNativePlatform:()=>false,getPlatform:()=> 'android'},{isNativePlatform:()=>true,getPlatform:()=> 'ios'}]){
 const {document,prior}=fixture(p);assert.equal(document.toString(),prior);
}
console.log('PASS: web, unsupported runtime and non-Android platform retain identical DOM');
const {document:d,context}=fixture({isNativePlatform:()=>true,getPlatform:()=> 'android'});
assert(d.documentElement.classList.contains('fekra-native'));
const intro=d.getElementById('fekra-native-intro-logo'),login=d.getElementById('fekra-native-login-logo');
assert(intro.closest('#intro-screen'));assert(login.closest('#view-login'));assert.equal(intro.src,login.src);
assert.equal(crypto.createHash('sha256').update(Buffer.from(intro.src.split(',')[1],'base64')).digest('hex'),'ff96966bc3a188e02e79cf7ce06068ce30d2fd32f08b434c22d42d84624d0597');
assert.equal(d.querySelector('.app-header .ess-logo-frame img').getAttribute('src'),'logo.png');
assert.equal(d.querySelector('#view-id-card .r2-logo').getAttribute('src'),'logo.png');
assert(d.getElementById('empCode'));assert(d.getElementById('empPass'));assert(d.getElementById('t-loginBtn'));
assert(d.querySelector('html.fekra-native:has(#view-login:not(.hidden)) .app-header .brand-container'));
d.getElementById('view-login').classList.add('hidden');
assert(!d.querySelector('html.fekra-native:has(#view-login:not(.hidden)) .app-header .brand-container'));
assert.equal(d.querySelectorAll('#fekra-native-login-logo').length,1);
d.getElementById('view-login').classList.remove('hidden');
assert(d.querySelector('html.fekra-native:has(#view-login:not(.hidden)) .app-header .brand-container'));
vm.runInNewContext(src,context);assert.equal(d.querySelectorAll('#fekra-native-login-logo').length,1);
console.log('PASS: exact approved logo, intro/login only, company identity and sign-in controls preserved, logout restores branding, idempotent setup');
