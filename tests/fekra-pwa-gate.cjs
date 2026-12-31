const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const s=fs.readFileSync(require('path').join(__dirname,'../fekra-pwa-brand.js'),'utf8');
function element(){
 const listeners={},styles={},classes=new Set();
 return {listeners,styles,classes,style:{setProperty(k,v){styles[k]=v}},classList:{toggle(k,v){if(v)classes.add(k);else classes.delete(k)},add:k=>classes.add(k)},addEventListener(k,f){listeners[k]=f},removeEventListener(k,f){if(listeners[k]===f)delete listeners[k]},setAttribute(){},remove(){this.removed=true},tagName:'DIV',getBoundingClientRect(){return {top:0,bottom:300,height:300}}};
}
function fixture(native=true){
 const head={append(){}},body={children:[element()],append(){}},gate=element(),field=element(),form=element(),error=element(),scroller=element(),button=element(),img=element(),style=element(),viewport=element(),win=element();
 const q={'input':field,'form':form,'#fekra-error':error,'.fg-scroll':scroller,'button':button,'img':img};
 gate.querySelector=key=>q[key];scroller.scrollTop=0;
 let frames=new Map(),next=0;
 const doc={head,body,activeElement:null,getElementById:()=>null,createElement:type=>type==='style'?style:gate};
 Object.assign(win,{Capacitor:{isNativePlatform:()=>native,getPlatform:()=>native?'ios':'web'},innerHeight:720,visualViewport:viewport,matchMedia:()=>({matches:true}),dispatchEvent(){}});
 Object.assign(viewport,{height:720,offsetTop:0});
 const ctx=vm.createContext({window:win,document:doc,Event:class{},requestAnimationFrame:f=>{frames.set(++next,f);return next;},cancelAnimationFrame:id=>frames.delete(id),setTimeout:f=>f()});
 vm.runInContext(s,ctx);
 function runFrames(){let current=[...frames.values()];frames.clear();current.forEach(f=>f());}
 return {doc,win,viewport,gate,field,scroller,button,form,error,style,runFrames};
}
let f=fixture(true);assert.equal(f.win.fekraCompanyGateActive,undefined);console.log('Native build remains unaffected: PASS');
f=fixture(false);assert.equal(f.gate.styles['--fg-height'],'720px');assert.ok(f.gate.innerHTML.includes('class="fg-scroll"'));assert.match(f.style.textContent,/\.fg-scroll\{position:absolute;inset:0;overflow-x:hidden;overflow-y:auto/);
assert.match(f.style.textContent,/fg-editing \.fg-fit\{min-height:calc\(100% \+ 80px\)/);
f.doc.activeElement=f.field;f.field.listeners.focus();
f.viewport.height=270;f.viewport.listeners.resize();
f.scroller.getBoundingClientRect=()=>({top:0,bottom:270,height:270});
f.field.getBoundingClientRect=()=>({top:180,bottom:225,height:45});
f.button.getBoundingClientRect=()=>({top:232,bottom:277,height:45});
f.runFrames();assert.equal(f.gate.styles['--fg-height'],'270px');assert.equal(f.scroller.scrollTop,15);assert.ok(f.gate.classes.has('fg-editing'));console.log('Keyboard viewport changes and nested scroll reveal: PASS');
f.scroller.scrollTop=60;f.viewport.listeners.scroll();f.runFrames();assert.equal(f.scroller.scrollTop,60);console.log('User scroll not overridden by viewport scroll event: PASS');
f.viewport.height=720;f.win.fekraNativeViewportHeight=210;f.win.listeners['fekra:native-viewport']();f.runFrames();assert.equal(f.gate.styles['--fg-height'],'210px');console.log('Native overlay height takes priority: PASS');
f.doc.activeElement=null;f.win.fekraNativeViewportHeight=720;f.field.listeners.blur();f.runFrames();assert.equal(f.gate.styles['--fg-height'],'720px');assert.equal(f.scroller.scrollTop,0);assert.ok(!f.gate.classes.has('fg-editing'));console.log('Keyboard close restores original layout: PASS');
f.field.value='2';f.form.listeners.submit({preventDefault(){}});assert.equal(f.error.textContent,'كود الشركة غير مسجل');assert.ok(!f.gate.removed);
f.field.value='١';f.form.listeners.submit({preventDefault(){}});assert.equal(f.gate.removed,true);assert.equal(f.win.fekraCompanyGateActive,false);assert.equal(f.win.listeners.resize,undefined);assert.equal(f.field.listeners.focus,undefined);console.log('Company code validation, Arabic digits and listener cleanup: PASS');
