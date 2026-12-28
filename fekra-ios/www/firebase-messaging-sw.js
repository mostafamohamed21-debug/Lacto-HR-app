/* Firebase Cloud Messaging background handler (unified lm-hr-portal project). */
// Activate the corrected project worker even when a previous ESS tab is open.
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
// Register before Firebase so its default click handler cannot swallow ESS clicks.
async function openEss(clients,target){
  const windows=await clients.matchAll({type:'window',includeUncontrolled:true});
  for(const win of windows){
    const url=new URL(win.url);
    const dest=new URL(target);
    if(url.origin===dest.origin&&(url.pathname===dest.pathname||url.pathname===dest.pathname.replace(/index\.html$/,''))){
      try{return await win.focus();}catch(_){break;}
    }
  }
  return clients.openWindow(target);
}
self.addEventListener('notificationclick',event=>{
  event.stopImmediatePropagation();
  event.notification.close();
  event.waitUntil(openEss(self.clients,new URL('./index.html',self.registration.scope).href));
});
importScripts('https://www.gstatic.com/firebasejs/8.10.1/firebase-app.js');
importScripts('https://www.gstatic.com/firebasejs/8.10.1/firebase-messaging.js');
firebase.initializeApp({
    apiKey: "AIzaSyA-ywy51h3TM6YF_n0bNj1D5lAMJ7uMnO4",
    authDomain: "lm-hr-portal.firebaseapp.com",
    databaseURL: "https://lm-hr-portal-default-rtdb.firebaseio.com",
    projectId: "lm-hr-portal",
    storageBucket: "lm-hr-portal.firebasestorage.app",
    messagingSenderId: "1008702496104",
    appId: "1:1008702496104:web:930dfe68388ef5a640cadd",
    measurementId: "G-Z6K3VG2SJ6"
});
const messaging=firebase.messaging();
messaging.onBackgroundMessage(payload=>{
  // Data-only messages need an explicit notification. FCM notification payloads
  // can be displayed by the SDK automatically; avoid showing them twice.
  if(payload.notification)return;
  const data=payload.data||{};
  return self.registration.showNotification(data.title||'Lacto Misr HR',{body:data.body||'',icon:'./logo.png',tag:data.tag||'ess-message',data:{url:'./index.html'}});
});

