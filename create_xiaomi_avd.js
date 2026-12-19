const fs = require('fs');
const path = require('path');

const avdDir = 'C:/Users/noteb/.android/avd/Xiaomi_Pad_2.avd';
if (!fs.existsSync(avdDir)) {
    fs.mkdirSync(avdDir, { recursive: true });
}

const iniContent = `avd.ini.encoding=UTF-8
path=C:\\Users\\noteb\\.android\\avd\\Xiaomi_Pad_2.avd
path.rel=avd\\Xiaomi_Pad_2.avd
target=android-37.0
`;

fs.writeFileSync('C:/Users/noteb/.android/avd/Xiaomi_Pad_2.ini', iniContent);

const configContent = `AvdId=Xiaomi_Pad_2
PlayStore.enabled=true
abi.type=x86_64
avd.ini.displayname=Xiaomi Pad 2
avd.ini.encoding=UTF-8
disk.dataPartition.size=10G
fastboot.chosenSnapshotFile=
fastboot.forceChosenSnapshotBoot=no
fastboot.forceColdBoot=no
fastboot.forceFastBoot=yes
hw.accelerometer=yes
hw.arc=false
hw.audioInput=yes
hw.battery=yes
hw.camera.back=virtualscene
hw.camera.front=emulated
hw.cpu.arch=x86_64
hw.cpu.ncore=6
hw.dPad=no
hw.device.manufacturer=Xiaomi
hw.device.name=Xiaomi Pad 2
hw.gps=yes
hw.gpu.enabled=yes
hw.gpu.mode=auto
hw.gyroscope=yes
hw.initialOrientation=landscape
hw.keyboard=yes
hw.lcd.density=320
hw.lcd.height=1536
hw.lcd.width=2048
hw.mainKeys=no
hw.ramSize=2048
hw.sdCard=yes
hw.sensors.light=yes
hw.sensors.magnetic_field=yes
hw.sensors.orientation=yes
hw.sensors.pressure=yes
hw.sensors.proximity=no
hw.trackBall=no
image.sysdir.1=system-images\\android-37.0\\google_apis_playstore\\x86_64\\
runtime.network.latency=none
runtime.network.speed=full
sdcard.size=512M
showDeviceFrame=yes
skin.dynamic=yes
skin.name=2048x1536
skin.path=2048x1536
tag.display=Google Play
tag.displaynames=Google Play
tag.id=google_apis_playstore
tag.ids=google_apis_playstore
target=android-37.0
vm.heapSize=336
`;

fs.writeFileSync(avdDir + '/config.ini', configContent);
console.log('Xiaomi Pad 2 AVD created successfully!');
