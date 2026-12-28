from pathlib import Path
import plistlib
p=Path('ios/App/App/Info.plist')
with p.open('rb') as f: info=plistlib.load(f)
info.update({
 'CFBundleDisplayName':'FEKRA',
 'NSCameraUsageDescription':'FEKRA uses the camera to capture your attendance selfie. / تستخدم فكرة الكاميرا لالتقاط صورة الحضور والانصراف.',
 'NSLocationWhenInUseUsageDescription':'FEKRA uses your location only when you request attendance. / تستخدم فكرة موقعك عند طلب تسجيل الحضور والانصراف.',
 'NSPhotoLibraryUsageDescription':'FEKRA requests photo access only when you choose an image. / عند اختيار صورة فقط.',
 'NSPhotoLibraryAddUsageDescription':'FEKRA saves an image only when you explicitly request it. / لحفظ الصورة عند طلبك فقط.',
 'NSMicrophoneUsageDescription':'FEKRA uses the microphone when you choose to record a voice message. / عند تسجيل رسالة صوتية فقط.'
})
with p.open('wb') as f: plistlib.dump(info,f,sort_keys=False)
print('iOS usage descriptions configured; no APNs entitlement or production signing.')
