/* iOS capture and position adapters. No Firebase or attendance writes here. */
(function(){
'use strict';
const cap=window.Capacitor;
if(!cap?.isNativePlatform?.()||cap.getPlatform?.()!=='ios')return;
function required(name){if(!cap.isPluginAvailable?.(name))throw Error(name+'_UNAVAILABLE');return cap.Plugins[name];}
function error(code,name='Error'){const e=Error(code);e.name=name;return e;}
function resizeSelfie(data){
 if(typeof data!=='string'||!data.startsWith('data:image/'))return Promise.reject(Error('CAMERA_FRAME_UNAVAILABLE'));
 return new Promise((resolve,reject)=>{
  const img=new Image();let timer;
  const finish=(e,value)=>{clearTimeout(timer);img.onload=img.onerror=null;e?reject(e):resolve(value);};
  timer=setTimeout(()=>finish(Error('CAMERA_IMAGE_TIMEOUT')),12000);
  img.onerror=()=>finish(Error('CAMERA_IMAGE_INVALID'));
  img.onload=()=>{
   let canvas;
   try{
    const w=img.naturalWidth,h=img.naturalHeight;if(!w||!h)throw Error('CAMERA_FRAME_UNAVAILABLE');
    const scale=Math.min(1,320/Math.max(w,h));canvas=document.createElement('canvas');
    canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));
    canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
    const jpeg=canvas.toDataURL('image/jpeg',0.52);
    if(!jpeg.startsWith('data:image/jpeg;base64,')||jpeg.length>55000)throw Error('SELFIE_INVALID_OR_TOO_LARGE');
    finish(null,jpeg);
   }catch(e){finish(e);}finally{if(canvas){canvas.width=0;canvas.height=0;}}
  };img.src=data;
 });
}
async function captureSelfie(){
 const camera=required('Camera');
 let permission=await camera.checkPermissions();
 if(permission.camera!=='granted')permission=await camera.requestPermissions({permissions:['camera']});
 if(permission.camera!=='granted')throw error('CAMERA_PERMISSION_DENIED','NotAllowedError');
 // Native camera UI: camera only, front-facing, user confirms or cancels.
 try{
  const photo=await camera.getPhoto({source:'CAMERA',direction:'FRONT',resultType:'dataUrl',quality:75,width:640,height:640,allowEditing:false,saveToGallery:false,correctOrientation:true});
  return await resizeSelfie(photo?.dataUrl);
 }catch(e){if(/cancel/i.test(String(e?.message||'')))return null;throw e;}
}
async function getPosition(){
 const geo=required('Geolocation');
 let permission=await geo.checkPermissions();
 if(permission.location!=='granted')permission=await geo.requestPermissions({permissions:['location']});
 if(permission.location!=='granted'){const e=Error('LOCATION_PERMISSION_DENIED');e.code=1;throw e;}
 const position=await geo.getCurrentPosition({enableHighAccuracy:true,timeout:15000,maximumAge:0});
 const c=position?.coords;
 if(!c||!Number.isFinite(c.latitude)||!Number.isFinite(c.longitude)||!Number.isFinite(c.accuracy)||c.accuracy<0||Math.abs(c.latitude)>90||Math.abs(c.longitude)>180)throw Error('LOCATION_INVALID');
 return position;
}
window.fekraIOS=Object.freeze({captureSelfie,getPosition});
})();
