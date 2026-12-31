/* FEKRA PWA: viewport scrolling and local, per-account remembrance preference. */
(function(){
'use strict';
const cap=window.Capacitor;if(cap?.isNativePlatform?.())return;
const RELEASE='FEKRA_PWA_RELEASE_20261231';
const DHIKR=Object.freeze([
 'سُبْحَانَ اللَّهِ',
 'الْحَمْدُ لِلَّهِ',
 'لَا إِلٰهَ إِلَّا اللَّهُ',
 'اللَّهُ أَكْبَرُ',
 'أَسْتَغْفِرُ اللَّهَ',
 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
 'سُبْحَانَ اللَّهِ الْعَظِيمِ',
 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ',
 'رَبِّ اغْفِرْ لِي وَلِوَالِدَيَّ',
 'اللَّهُمَّ اغْفِرْ لَنَا وَارْحَمْنَا',
 'لَا إِلٰهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ',
 'سُبْحَانَ اللَّهِ وَالْحَمْدُ لِلَّهِ وَلَا إِلٰهَ إِلَّا اللَّهُ وَاللَّهُ أَكْبَرُ',
 'حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ',
 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ',
 'لَا إِلٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ',
 'لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
 'سُبْحَانَ اللَّهِ عَدَدَ خَلْقِهِ',
 'سُبْحَانَ اللَّهِ رِضَا نَفْسِهِ',
 'سُبْحَانَ اللَّهِ زِنَةَ عَرْشِهِ',
 'سُبْحَانَ اللَّهِ مِدَادَ كَلِمَاتِهِ',
 'اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنَّا',
 'اللَّهُمَّ أَعِنَّا عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ',
 'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ نَسْتَغِيثُ',
 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
 'رَبِّ زِدْنِي عِلْمًا',
 'رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي',
 'رَبِّ إِنِّي لِمَا أَنْزَلْتَ إِلَيَّ مِنْ خَيْرٍ فَقِيرٌ',
 'رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا',
 'اللَّهُمَّ اهْدِنَا وَسَدِّدْنَا',
 'اللَّهُمَّ إِنَّا نَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ',
 'اللَّهُمَّ ارْزُقْنَا الْهُدَى وَالتُّقَى وَالْعَفَافَ وَالْغِنَى',
 'اللَّهُمَّ بَارِكْ لَنَا فِي أَرْزَاقِنَا',
 'اللَّهُمَّ تَقَبَّلْ مِنَّا صَالِحَ الْأَعْمَالِ',
 'رَبَّنَا تَقَبَّلْ مِنَّا إِنَّكَ أَنْتَ السَّمِيعُ الْعَلِيمُ',
 'اللَّهُمَّ إِنَّا نَسْأَلُكَ حُسْنَ الْخَاتِمَةِ'
]);
const root=document.documentElement,body=document.body;
const by=id=>document.getElementById(id);
const header=document.querySelector('.app-header'),nav=by('bottomNavBar'),login=by('view-login');
const strip=by('fekra-ess-dhikr-strip'),track=by('fekra-ess-dhikr-text'),setting=by('fekra-ess-dhikr-setting'),toggle=by('fekra-ess-dhikr-toggle');
if(!header||!nav||!login||!strip||!track||!setting||!toggle)return;
root.classList.add('fekra-native-ess');
root.dataset.fekraRelease=RELEASE;
const style=document.createElement('style');
style.textContent=`
html.fekra-native-ess{height:auto;min-height:100%;overflow-x:hidden;overflow-y:auto;scroll-padding-top:calc(var(--fekra-header-height,72px) + 8px);scroll-padding-bottom:calc(var(--fekra-nav-height,0px) + var(--fekra-ime-overlap,0px) + 12px)}
html.fekra-native-ess body{height:auto;min-height:calc(var(--fekra-layout-height,100dvh) + var(--fekra-edit-room,0px));padding-top:max(4.5rem,calc(var(--fekra-header-height,72px) + 8px));padding-bottom:calc(max(6rem,calc(var(--fekra-nav-height,0px) + 12px)) + var(--fekra-ime-overlap,0px) + var(--fekra-edit-room,0px))}
html.fekra-native-ess body{padding-left:max(1rem,env(safe-area-inset-left,0px));padding-right:max(1rem,env(safe-area-inset-right,0px))}
html.fekra-native-ess body>.container,html.fekra-native-ess body>#dashboard-header-container{flex-shrink:0;min-height:0}
html.fekra-native-ess:has(#notificationPopup.show){overflow:hidden}
html.fekra-native-ess .app-header{padding-top:calc(.75rem + env(safe-area-inset-top,0px));padding-left:max(1rem,env(safe-area-inset-left,0px));padding-right:max(1rem,env(safe-area-inset-right,0px));box-sizing:border-box}
html.fekra-native-ess .app-header.fekra-dhikr-active{flex-wrap:wrap;row-gap:10px}
#fekra-ess-dhikr-strip{box-sizing:border-box;flex:0 0 calc(100% + 2rem);margin-inline:-1rem;margin-bottom:-.75rem;min-height:30px;padding:4px 12px;text-align:center;direction:rtl;overflow:hidden;border-block:1px solid #285476;background:#10243a;color:#bce9fa;font-size:13px;font-weight:600}
#fekra-ess-dhikr-text{display:block;white-space:nowrap;line-height:22px}
#fekra-ess-dhikr-strip[data-mode=ticker]{direction:ltr;padding-inline:0}
#fekra-ess-dhikr-strip[data-mode=ticker] #fekra-ess-dhikr-text{display:flex;direction:ltr;width:max-content;animation:fekra-ess-dhikr-scroll var(--fekra-dhikr-duration,180s) linear infinite;will-change:transform}
.fekra-dhikr-group{display:flex;flex:none;direction:rtl;align-items:center;min-width:100vw;justify-content:space-around}
.fekra-dhikr-item{display:inline-flex;flex:none;align-items:center;gap:24px;padding-inline:20px;unicode-bidi:isolate}
.fekra-dhikr-item::after{content:'◆';font-size:7px;color:currentColor;opacity:.6}
@keyframes fekra-ess-dhikr-scroll{from{transform:translateX(-50%)}to{transform:translateX(0)}}
#fekra-ess-dhikr-strip:is(:hover,:focus-within) #fekra-ess-dhikr-text{animation-play-state:paused}
#fekra-ess-dhikr-strip:focus-visible{outline:2px solid currentColor;outline-offset:-2px}
#fekra-ess-dhikr-strip[data-mode=quiet] #fekra-ess-dhikr-text{white-space:normal;overflow-wrap:break-word}
[data-theme=light] #fekra-ess-dhikr-strip{background:#e1f0f7;color:#075985;border-color:#b4d0e1}
#fekra-ess-dhikr-toggle[aria-checked=false]{background:#475569!important}
@media(prefers-reduced-motion:reduce){#fekra-ess-dhikr-text{animation:none!important;will-change:auto!important}}
`;
document.head.append(style);
const mq=window.matchMedia('(prefers-reduced-motion: reduce)');
let uid=null,enabled=true,mode='',timer=null,index=0;
const activeUid=()=>auth.currentUser?.uid&&currentEmpCode&&login.classList.contains('hidden')?auth.currentUser.uid:null;
const prefKey=u=>'fekra_ess_dhikr_v1:'+u;
const tr=(ar,en)=>document.documentElement.lang==='en'?en:ar;
function setMode(next){
 if(next===mode)return;
 if(timer!==null){clearInterval(timer);timer=null;}
 mode=next;track.replaceChildren();track.style.removeProperty('--fekra-dhikr-duration');
 if(!mode)return;
 strip.dataset.mode=mode;
 if(mode==='quiet'){
   track.textContent=DHIKR[index%DHIKR.length];
   timer=setInterval(()=>{if(!activeUid()||!enabled||document.hidden||strip.matches(':hover,:focus-within'))return;index=(index+1)%DHIKR.length;track.textContent=DHIKR[index];},8000);
   return;
 }
 for(let copy=0;copy<2;copy++){
   const group=document.createElement('span');group.className='fekra-dhikr-group';group.dir='rtl';
   if(copy)group.setAttribute('aria-hidden','true');
   for(const phrase of DHIKR){const item=document.createElement('span');item.className='fekra-dhikr-item';item.textContent=phrase;group.append(item);}
   track.append(group);
 }
 measureTicker();
}
function measureTicker(){
 if(mode!=='ticker'||!track.firstElementChild)return;
 const width=track.firstElementChild.getBoundingClientRect().width;
 if(width>0)track.style.setProperty('--fekra-dhikr-duration',Math.max(30,width/48)+'s');
}
function refresh(){
 const next=activeUid();
 if(next!==uid){uid=next;index=0;enabled=true;setMode('');if(uid)try{enabled=localStorage.getItem(prefKey(uid))!=='off';}catch(_){}}
 const visible=!!uid&&enabled;
 strip.hidden=!visible;setting.hidden=!uid;
 header.classList.toggle('fekra-dhikr-active',visible);
 toggle.setAttribute('aria-checked',String(enabled));
 toggle.setAttribute('aria-label',tr('شريط الأذكار','Remembrance strip'));
 toggle.textContent=enabled?tr('تشغيل','On'):tr('إيقاف','Off');
 setMode(visible?(mq.matches?'quiet':'ticker'):'');
 schedule(false);
}
toggle.addEventListener('click',()=>{
 if(!uid||activeUid()!==uid)return;enabled=!enabled;
 try{localStorage.setItem(prefKey(uid),enabled?'on':'off');}catch(_){}
 refresh();
});
// Use document scrolling, not a nested fixed-height panel, for the existing ESS.
// The IME may resize the WebView or overlay it; reserve only the actual overlap.
const viewport=window.visualViewport;
let raf=0,wantsReveal=false,lastVisible=0;
const editable=el=>!!el&&el.matches?.('input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]):not([type=hidden]):not([readonly]),textarea:not([readonly]),[contenteditable=true]')&&!el.closest('#fekra-gate,#chatbot-window,#essNotificationReader,dialog,#notificationPopup');
function setPx(name,value){const v=Math.max(0,Math.round(value))+'px';if(root.style.getPropertyValue(name)!==v)root.style.setProperty(name,v);}
function measure(){
 raf=0;
 const candidates=[window.innerHeight,viewport?.height,window.fekraNativeViewportHeight].filter(v=>Number.isFinite(v)&&v>0);
 const layout=Math.max(1,window.innerHeight||viewport?.height||1),visible=candidates.length?Math.min(...candidates):layout;
 const field=document.activeElement,editing=editable(field)&&!window.fekraCompanyGateActive;
 const previous=lastVisible;lastVisible=visible;
 const headerHeight=header.getBoundingClientRect().height,navHeight=nav.classList.contains('show')?nav.getBoundingClientRect().height:0;
 setPx('--fekra-header-height',headerHeight);setPx('--fekra-nav-height',navHeight);setPx('--fekra-layout-height',layout);
 setPx('--fekra-ime-overlap',editing?Math.max(0,layout-visible):0);
 setPx('--fekra-edit-room',editing?80:0);
 const reveal=editing&&(wantsReveal||Math.abs(previous-visible)>8);wantsReveal=false;
 if(!reveal)return;
 // Reveal the field and, on the login screen, the submit button if both fit.
 const top=Math.max((viewport?.offsetTop||0)+8,header.getBoundingClientRect().bottom+8);
 let bottom=(viewport?.offsetTop||0)+visible-12;
 if(navHeight&&nav.getBoundingClientRect().top>top)bottom=Math.min(bottom,nav.getBoundingClientRect().top-8);
 const r=field.getBoundingClientRect(),submit=!login.classList.contains('hidden')?by('t-loginBtn')?.getBoundingClientRect():null;
 const targetBottom=submit&&submit.bottom-r.top<=bottom-top?Math.max(r.bottom,submit.bottom):r.bottom;
 let delta=0;if(r.top<top)delta=r.top-top;else if(targetBottom>bottom)delta=targetBottom-bottom;
 if(Math.abs(delta)>1)window.scrollBy({top:delta,behavior:'instant'});
}
function schedule(reveal=false){wantsReveal=wantsReveal||reveal;if(!raf)raf=requestAnimationFrame(measure);}
if(window.ResizeObserver){const ro=new ResizeObserver(()=>{schedule(false);measureTicker();});ro.observe(header);ro.observe(nav);}
window.addEventListener('resize',()=>{schedule(false);measureTicker();});
window.addEventListener('fekra:native-viewport',()=>schedule(false));
window.addEventListener('fekra:company-selected',()=>schedule(false));
viewport?.addEventListener('resize',()=>schedule(false));
document.addEventListener('focusin',()=>schedule(true));
document.addEventListener('focusout',()=>schedule(false));
new MutationObserver(()=>schedule(false)).observe(nav,{attributes:true,attributeFilter:['class']});
mq.addEventListener?.('change',refresh);
auth.onAuthStateChanged(refresh);
new MutationObserver(refresh).observe(login,{attributes:true,attributeFilter:['class']});
new MutationObserver(refresh).observe(root,{attributes:true,attributeFilter:['lang']});
document.fonts?.ready?.then(measureTicker);
refresh();
})();
