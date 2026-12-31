const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const html=fs.readFileSync(require('path').join(__dirname,'../index.html'),'utf8');
const script=html.slice(html.indexOf('function r2UpdateCard('),html.indexOf('async function r2CreateShare('));
const png='data:image/png;base64,abc',jpeg='data:image/jpeg;base64,xyz';
let q={children:[],replaceChildren(...children){this.children=children},querySelector(){return this.children[0]},append(i){this.children.push(i)}};
function image(src=png){return {src,currentSrc:src,complete:true,naturalWidth:100,naturalHeight:100,decode(){throw Error('Legacy decode must not be called')},addEventListener(){},removeEventListener(){}};}
let decoy=image('');decoy.naturalWidth=0;
const selectors=['.r2-logo','#r2EmployeePhoto','#r2StableQrImage','.r2-factory'];
const originals=Object.fromEntries(selectors.filter(s=>s!=='#r2StableQrImage').map(s=>[s,image()]));
let clone=Object.fromEntries(selectors.map(s=>[s,image()]));
let el={getBoundingClientRect:()=>({width:300}),querySelector:s=>s==='#r2StableQrImage'?q.children[0]:originals[s],querySelectorAll(){throw Error('Do not enumerate transient QR image')}}; 
let document={getElementById:id=>id==='qrcode'?q:el,fonts:{ready:Promise.resolve()},createElement(tag){if(tag==='div')return {querySelector:s=>{assert.equal(s,'canvas');return {width:256,height:256}},hiddenImage:decoy};if(tag==='canvas')return {getContext(){return {fillRect(){},drawImage(src,x,y){assert.equal(x,32);assert.equal(y,32)}}},toDataURL:()=>png};return image()}};
let ctx=vm.createContext({document,QRCode:class{static CorrectLevel={L:1};constructor(temp){assert.equal(temp.hiddenImage,decoy)}},URL,console,setTimeout,clearTimeout,html2canvas:async(node,opt)=>{assert.equal(node,el);assert.equal(opt.allowTaint,false);await opt.onclone({getElementById:()=>({querySelector:s=>clone[s]})});return {width:600,height:900,toDataURL:()=>jpeg}}});
vm.runInContext(script,ctx);
(async()=>{
 vm.runInContext("r2DrawQR({uid:'u'},'a'.repeat(32))",ctx);
 assert.equal(q.children.length,1);assert.equal(q.children[0].id,'r2StableQrImage');assert.equal(q.children[0].src,png);
 assert.equal(await vm.runInContext('r2CaptureShare()',ctx),jpeg);
 console.log('Hidden undecodable QR image never enters capture; stable PNG and all 3 real images captured: PASS');
 originals['#r2EmployeePhoto']=image();originals['#r2EmployeePhoto'].naturalWidth=0;
 await assert.rejects(vm.runInContext('r2CaptureShare()',ctx),/CARD_IMAGE_FAILED_1/);
 console.log('Missing employee image yields explicit error without storing partial card: PASS');
 originals['#r2EmployeePhoto']=image();clone['.r2-factory'].naturalWidth=0;
 await assert.rejects(vm.runInContext('r2CaptureShare()',ctx),/CARD_CLONE_FAILED_3/);
 console.log('Clone load failure identifies exact asset: PASS');
})().catch(e=>{console.error(e);process.exitCode=1});
