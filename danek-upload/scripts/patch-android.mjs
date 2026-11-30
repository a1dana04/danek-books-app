// Настраивает Android-проект после `npx cap add android`:
// постоянный ключ подписи (обновления ставятся поверх) и номер версии из сборки.
import fs from 'node:fs';

const gradlePath = 'android/app/build.gradle';
let g = fs.readFileSync(gradlePath, 'utf8');

fs.copyFileSync('scripts/danek-debug.keystore', 'android/app/danek-debug.keystore');

const block = `
    def ciVersionCode = System.getenv("APP_VERSION_CODE")
    def ciVersionName = System.getenv("APP_VERSION_NAME")
    if (ciVersionCode) { defaultConfig.versionCode = ciVersionCode.toInteger() }
    if (ciVersionName) { defaultConfig.versionName = ciVersionName }

    signingConfigs {
        danek {
            def ks = System.getenv("ANDROID_KEYSTORE_PATH")
            if (ks) {
                storeFile file(ks)
                storePassword System.getenv("ANDROID_KEYSTORE_PASSWORD")
                keyAlias System.getenv("ANDROID_KEY_ALIAS")
                keyPassword System.getenv("ANDROID_KEY_PASSWORD")
            } else {
                storeFile file("danek-debug.keystore")
                storePassword "android"
                keyAlias "androiddebugkey"
                keyPassword "android"
            }
        }
    }
`;

const marker = '    buildTypes {';
if (!g.includes(marker)) { throw new Error('buildTypes not found in build.gradle'); }
g = g.replace(marker, block + marker);
g = g.replace(/(release \{\s*\n\s*minifyEnabled false)/, '$1\n            signingConfig signingConfigs.danek');
if (!g.includes('signingConfig signingConfigs.danek')) { throw new Error('release block not patched'); }

fs.writeFileSync(gradlePath, g);
console.log('android/app/build.gradle настроен');
