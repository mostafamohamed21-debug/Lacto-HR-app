const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..');
for(const f of ['www/index.html','www/fekra-native-brand.js','www/fekra-ess-ui.js','www/fekra-ios-device.js','www/logo.png','www/factory_reference.jpg','www/lacto-connect.js','www/lacto-connect-directory.js','www/lacto-connect-ui.js','www/lacto-connect-notifications.js','assets/icon-only.png','assets/splash.png']){
  assert.ok(fs.existsSync(path.join(root,f)),'Missing approved project asset: '+f);
}
const html=fs.readFileSync(path.join(root,'www/index.html'),'utf8');
for(const marker of ['viewport-fit=cover','window.fekraIOS.captureSelfie()','iosUnsigned?false','./fekra-ios-device.js','r2StableQrImage','fekra-ess-dhikr-strip'])assert.ok(html.includes(marker),marker);
console.log('Required local web assets and iOS markers verified.');
