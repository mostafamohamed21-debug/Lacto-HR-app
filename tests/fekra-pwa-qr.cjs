const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),crypto=require('crypto').webcrypto;
const html=fs.readFileSync(require('path').join(__dirname,'../index.html'),'utf8');
const script=html.slice(html.indexOf('function r2UpdateCard('),html.indexOf('async function lmDownloadCard()'));
const img='data:image/jpeg;base64,/9j/AA==', oldId='a'.repeat(32), newId='b'.repeat(32);
function fixture(opts={}){
 const els=Object.fromEntries(['qrcode','r2ShareStatus','view-id-card'].map(id=>[id,{replaceChildren(...children){this.textContent='';this.children=children;this.qr=children.length?Buffer.from(children[0].src.split(',')[1],'base64').toString():''},querySelector(){return this.children?.[0]||null},classList:{contains:()=>!f.open}}]));
 const f={open:true,data:opts.initial||null,writes:0,reads:0,fetches:0,captures:0,els};
 const snapshot=val=>({val:()=>val});
 const ref={
  child(k){assert.equal(k,'meta');return {once:async()=>{f.reads++;if(opts.readDenied)throw Error('denied');return snapshot(f.data?.meta??null)}}},
  async once(){f.reads++;return snapshot(f.data)},
  async transaction(fn){if(opts.race&&f.data===null)f.data={meta:{employeeCode:'128',shareId:oldId},images:{[oldId]:img}};if(opts.writeDenied)throw Object.assign(Error('denied'),{code:'PERMISSION_DENIED'});const next=fn(f.data);if(next===undefined)return {committed:false,snapshot:snapshot(f.data)};f.writes++;f.data=next;return {committed:true,snapshot:snapshot(f.data)}}
 };
 const ctx=vm.createContext({currentLang:'en',currentEmpCode:'128',currentUserData:{code:'128'},auth:{currentUser:{uid:opts.uid||'testUid'}},document:{getElementById:id=>els[id],createElement(tag){if(tag==='div')return {querySelector:()=>({width:256,height:256,link:f.pendingLink})};if(tag==='canvas')return {getContext(){return {fillRect(){},drawImage(source){f.pendingLink=source.link}}},toDataURL(){return 'data:image/png;base64,'+Buffer.from(f.pendingLink).toString('base64')}};return {}}},db:{ref:path=>{assert.equal(path,'public_card_shares_v2/'+(opts.uid||'testUid'));return ref}},QRCode:class{static CorrectLevel={L:1};constructor(el,o){f.pendingLink=o.text}},URL,crypto,Uint8Array,console:{warn(){}},fetch:async()=>{f.fetches++;return {ok:!opts.viewerBad,text:async()=> 'FEKRA_CARD_VIEWER_V2'}},setTimeout,clearTimeout});
 vm.runInContext(script,ctx);
 ctx.capture=async()=>{f.captures++;if(opts.captureBad)throw Error('bad image');if(opts.leave)f.open=false;if(opts.changeAccount)ctx.currentEmpCode='129';return img};
 vm.runInContext('r2CaptureShare=capture',ctx);
 f.ctx=ctx;f.run=code=>vm.runInContext(code,ctx);return f;
}
(async()=>{
 let f=fixture();
 await f.run('r2RestoreShare()');assert.equal(f.writes,1);assert.equal(f.captures,1);assert.equal(Object.keys(f.data.images).length,1);let id=f.data.meta.shareId;assert.match(id,/^[a-f0-9]{32}$/);assert.equal(f.els.qrcode.qr,'https://mostafamohamed21-debug.github.io/Lacto-HR-app/card-share.html#testUid.'+id);assert.equal(f.els.r2ShareStatus.hidden,true);
 await f.run('r2RestoreShare()');assert.equal(f.writes,1);assert.equal(f.captures,1);assert.equal(f.data.meta.shareId,id);console.log('Auto create once and restore the permanent link on reopening: PASS');
 let node=f.els.qrcode.children[0];await f.run('r2RestoreShare()');assert.equal(f.els.qrcode.children[0],node);assert.equal(f.els.r2ShareStatus.hidden,true);console.log('Confirmed QR not redrawn on re-open: PASS');
 let other=fixture({uid:'otherUid'});await other.run('r2RestoreShare()');assert.notEqual(other.data.meta.shareId,id);assert.notEqual(other.els.qrcode.qr,f.els.qrcode.qr);assert.ok(other.els.qrcode.qr.includes('#otherUid.'));console.log('Distinct accounts use distinct links: PASS');
 const opts={};f=fixture(opts);await f.run('r2RestoreShare()');let previous=f.els.qrcode.qr;opts.readDenied=true;await f.run('r2RestoreShare()');assert.equal(f.els.qrcode.qr,previous);assert.equal(f.els.r2ShareStatus.hidden,true);assert.equal(f.writes,1);console.log('Temporary read failure preserves confirmed QR: PASS');
 f.ctx.auth.currentUser={uid:'changedUid'};f.run('r2ResetQR()');assert.equal(f.els.qrcode.qr,'');console.log('Account switch clears previous account QR: PASS');
 f=fixture({initial:{meta:{employeeCode:'128',shareId:oldId},images:{[oldId]:img}}});await f.run('r2RestoreShare()');assert.equal(f.writes,0);assert.equal(f.fetches,0);assert.ok(f.els.qrcode.qr.endsWith(oldId));console.log('Existing V2 shares unchanged: PASS');
 f=fixture({race:true});await f.run('r2RestoreShare()');assert.equal(f.writes,0);assert.ok(f.els.qrcode.qr.endsWith(oldId));console.log('Concurrent devices keep first-issued QR: PASS');
 for (const opts of [{readDenied:true},{viewerBad:true},{writeDenied:true},{captureBad:true},{leave:true},{changeAccount:true}]){
  f=fixture(opts);await f.run('r2RestoreShare()');assert.equal(f.writes,0,JSON.stringify(opts));assert.equal(f.els.qrcode.qr,'',JSON.stringify(opts));console.log('No partial or unauthorized write: '+Object.keys(opts)[0]+' PASS');
 }
 f=fixture();f.open=false;await f.run('r2RestoreShare()');assert.equal(f.reads,0);assert.equal(f.writes,0);console.log('No automatic publish outside card page: PASS');
 f=fixture();f.ctx.currentUserData={code:'999'};await f.run('r2RestoreShare()');assert.equal(f.reads,0);console.log('No publish with mismatched profile: PASS');
 f=fixture();f.ctx.auth.currentUser=null;await f.run('r2RestoreShare()');assert.equal(f.reads,0);console.log('Unauthenticated: PASS');
 f=fixture();await Promise.all([f.run('r2RestoreShare()'),f.run('r2RestoreShare()')]);assert.equal(f.writes,1);console.log('Repeated card opening yields only one write: PASS');
})().catch(e=>{console.error(e);process.exitCode=1});
