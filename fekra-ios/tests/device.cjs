const test=require('node:test'),assert=require('node:assert/strict'),vm=require('vm'),fs=require('fs');
const src=fs.readFileSync('www/fekra-ios-device.js','utf8');
function fixture(platform='ios',overrides={}){
 let calls=[],camera={checkPermissions:async()=>({camera:'granted'}),requestPermissions:async()=>({camera:'granted'}),getPhoto:async opt=>{calls.push(opt);return {dataUrl:'data:image/jpeg;base64,aaa'}}},geo={checkPermissions:async()=>({location:'granted'}),requestPermissions:async()=>({location:'granted'}),getCurrentPosition:async()=>({coords:{latitude:30,longitude:31,accuracy:10}})};
 Object.assign(camera,overrides.camera);Object.assign(geo,overrides.geo);
 class Image{set src(v){this.naturalWidth=640;this.naturalHeight=480;queueMicrotask(()=>this.onload())}}
 const canvas={width:0,height:0,getContext:()=>({drawImage(){assert.equal(canvas.width,320);assert.equal(canvas.height,240)}}),toDataURL:()=> 'data:image/jpeg;base64,abc'};
 const window={Capacitor:{isNativePlatform:()=>platform!=='web',getPlatform:()=>platform,isPluginAvailable:()=>true,Plugins:{Camera:camera,Geolocation:geo}}};
 vm.runInNewContext(src,{window,document:{createElement:()=>canvas},Image,setTimeout,clearTimeout,console});
 return {window,calls,api:window.fekraIOS};
}
test('native front camera only, no gallery, scaled JPEG',async()=>{let f=fixture();assert.equal(await f.api.captureSelfie(),'data:image/jpeg;base64,abc');assert.equal(f.calls[0].source,'CAMERA');assert.equal(f.calls[0].direction,'FRONT');assert.equal(f.calls[0].saveToGallery,false)});
test('cancel returns no selfie',async()=>{let f=fixture('ios',{camera:{getPhoto:async()=>{throw Error('User cancelled')}}});assert.equal(await f.api.captureSelfie(),null)});
test('denied camera stops capture',async()=>{let f=fixture('ios',{camera:{checkPermissions:async()=>({camera:'denied'}),requestPermissions:async()=>({camera:'denied'})}});await assert.rejects(f.api.captureSelfie(),{name:'NotAllowedError'});assert.equal(f.calls.length,0)});
test('native location real coordinates; reject invalid or denied',async()=>{let f=fixture();assert.equal((await f.api.getPosition()).coords.accuracy,10);f=fixture('ios',{geo:{getCurrentPosition:async()=>({coords:{latitude:999,longitude:31,accuracy:10}})}});await assert.rejects(f.api.getPosition(),/LOCATION_INVALID/);f=fixture('ios',{geo:{checkPermissions:async()=>({location:'denied'}),requestPermissions:async()=>({location:'denied'})}});await assert.rejects(f.api.getPosition(),/LOCATION_PERMISSION_DENIED/)});
test('web and Android do not receive iOS adapter',()=>{assert.equal(fixture('android').api,undefined);assert.equal(fixture('web').api,undefined)});
test('iOS unsigned skips all push subscription paths and has status',()=>{let html=fs.readFileSync('www/index.html','utf8');assert.ok(html.includes('iosUnsigned?false:native'));assert.ok(html.includes('sw.disabled=iosUnsigned||'));assert.ok(html.includes('if(iosUnsigned||busy||closing)return;'));assert.ok(html.includes('if(iosUnsigned||!c)return;'));assert.ok(html.includes('iPhone push notifications pending signing'));});
