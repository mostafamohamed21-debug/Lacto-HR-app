/* Unread counts use the persisted per-conversation read cursor. */
(function(g){
'use strict';
g.startLactoNotifications=function(db,auth,notify,onCount=()=>{}){
 const uid=auth.currentUser.uid,base=db.ref('lacto_connect'),inbox=base.child('inbox').child(uid),watchers=new Map();
 const publish=()=>onCount(Array.from(watchers.values()).reduce((n,w)=>n+w.count,0));
 function detach(id){const w=watchers.get(id);if(w){w.dead=true;w.read.off('value',w.readCb);if(w.query)w.query.off('value',w.cb);watchers.delete(id);}}
 function update(s){const ids=new Set(Object.keys(s.val()||{}));for(const id of watchers.keys())if(!ids.has(id))detach(id);
 for(const id of ids){if(watchers.has(id))continue;const w={count:0,ready:false,last:null,read:base.child('read_state').child(id).child(uid)};watchers.set(id,w);
 w.readCb=s=>{if(w.dead)return;if(w.query)w.query.off('value',w.cb);const cursor=s.val()?.messageId;let q=base.child('messages').child(id).orderByKey();if(cursor)q=q.startAt(cursor);w.query=q;
 w.cb=s=>{if(w.dead)return;let count=0,last=null;s.forEach(x=>{if(x.key!==cursor&&x.val()?.senderUid!==uid){count++;last=x.key;}});if(w.ready&&last&&(!w.last||last>w.last)&&count>w.count)notify(id);w.count=count;w.last=last;w.ready=true;publish();};q.on('value',w.cb,()=>{});};w.read.on('value',w.readCb,()=>{});}
 publish();}
 inbox.on('value',update,()=>{});return ()=>{inbox.off('value',update);for(const id of watchers.keys())detach(id);onCount(0);};
};
})(window);