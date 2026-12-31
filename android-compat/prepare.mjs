import assert from 'node:assert/strict';
import { cpSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const decoded = join(root, 'decoded');
const source = join(root, 'sources-only', 'smali');
const activityPath = join('com', 'garena', 'game', 'kgtw', 'SGameActivity.smali');
const original = readFileSync(join(source, activityPath), 'utf8');
assert.ok(original.includes('if-ge v1, v2, :cond_4'));

cpSync(source, join(decoded, 'smali'), { recursive: true });
const rawDex = join(decoded, 'classes.dex');
if (existsSync(rawDex)) rmSync(rawDex);

let activity = original;
function replaceMethod(signature, replacement) {
  const start = activity.indexOf(signature);
  assert.ok(start >= 0, `Missing method ${signature}`);
  const end = activity.indexOf('.end method', start) + '.end method'.length;
  assert.ok(end > start);
  activity = activity.slice(0, start) + replacement.trim() + activity.slice(end);
}

replaceMethod('.method private checkPermission()V', `
.method private checkPermission()V
    .locals 3

    invoke-virtual {p0}, Landroid/app/Activity;->isFinishing()Z
    move-result v0
    if-nez v0, :done

    iget-boolean v0, p0, Lcom/garena/game/kgtw/SGameActivity;->dialogShowing:Z
    if-nez v0, :done

    sget v0, Landroid/os/Build$VERSION;->SDK_INT:I
    const/16 v1, 0x17
    if-lt v0, v1, :launch

    invoke-direct {p0}, Lcom/garena/game/kgtw/SGameActivity;->updatePermissionType()V
    invoke-direct {p0}, Lcom/garena/game/kgtw/SGameActivity;->hasNeverShow()Z
    move-result v0
    if-nez v0, :request
    invoke-direct {p0}, Lcom/garena/game/kgtw/SGameActivity;->hasRefuse()Z
    move-result v0
    if-eqz v0, :launch

    :request
    invoke-direct {p0}, Lcom/garena/game/kgtw/SGameActivity;->requestPermission()V
    return-void

    :launch
    new-instance v0, Landroid/content/Intent;
    const-class v1, Lcom/garena/game/kgtw/SGameRealActivity;
    invoke-direct {v0, p0, v1}, Landroid/content/Intent;-><init>(Landroid/content/Context;Ljava/lang/Class;)V
    invoke-virtual {p0}, Landroid/app/Activity;->getIntent()Landroid/content/Intent;
    move-result-object v1
    if-eqz v1, :start
    invoke-virtual {v1}, Landroid/content/Intent;->getData()Landroid/net/Uri;
    move-result-object v1
    if-eqz v1, :start
    invoke-virtual {v0, v1}, Landroid/content/Intent;->setData(Landroid/net/Uri;)Landroid/content/Intent;
    const-string v1, "android.intent.action.VIEW"
    invoke-virtual {v0, v1}, Landroid/content/Intent;->setAction(Ljava/lang/String;)Landroid/content/Intent;

    :start
    invoke-virtual {p0, v0}, Landroid/app/Activity;->startActivity(Landroid/content/Intent;)V
    invoke-virtual {p0}, Landroid/app/Activity;->finish()V

    :done
    return-void
.end method
`);

replaceMethod('.method private requestPermission()V', `
.method private requestPermission()V
    .locals 2

    const/4 v0, 0x1
    iput-boolean v0, p0, Lcom/garena/game/kgtw/SGameActivity;->dialogShowing:Z
    iget-object v0, p0, Lcom/garena/game/kgtw/SGameActivity;->permission_list:[Ljava/lang/String;
    const/16 v1, 0x64
    invoke-virtual {p0, v0, v1}, Landroid/app/Activity;->requestPermissions([Ljava/lang/String;I)V
    return-void
.end method
`);

replaceMethod('.method public onRequestPermissionsResult(I[Ljava/lang/String;[I)V', `
.method public onRequestPermissionsResult(I[Ljava/lang/String;[I)V
    .locals 3

    invoke-super {p0, p1, p2, p3}, Landroid/app/Activity;->onRequestPermissionsResult(I[Ljava/lang/String;[I)V
    const/16 v0, 0x64
    if-ne p1, v0, :done
    const/4 v0, 0x0
    iput-boolean v0, p0, Lcom/garena/game/kgtw/SGameActivity;->dialogShowing:Z
    array-length v1, p3
    if-eqz v1, :denied

    :check_result
    if-ge v0, v1, :granted
    aget v2, p3, v0
    if-nez v2, :denied
    add-int/lit8 v0, v0, 0x1
    goto :check_result

    :denied
    invoke-direct {p0}, Lcom/garena/game/kgtw/SGameActivity;->showUMustAgreeMe()V
    return-void

    :granted
    invoke-direct {p0}, Lcom/garena/game/kgtw/SGameActivity;->checkPermission()V

    :done
    return-void
.end method
`);

const constructorStart = activity.indexOf('.method public constructor <init>()V');
const constructorEnd = activity.indexOf('.end method', constructorStart);
let constructor = activity.slice(constructorStart, constructorEnd);
constructor = constructor.replace('const/4 v0, 0x1', 'const/4 v0, 0x2');
const slot = '    aput-object v1, v0, v2';
assert.ok(constructor.includes(slot));
constructor = constructor.replace(slot, `${slot}

    const/4 v1, 0x1
    const-string v2, "android.permission.READ_EXTERNAL_STORAGE"
    aput-object v2, v0, v1
    const/4 v2, 0x0`);
activity = activity.slice(0, constructorStart) + constructor + activity.slice(constructorEnd);
assert.ok(!activity.includes('if-ge v1, v2, :cond_4'));
writeFileSync(join(decoded, 'smali', activityPath), activity);

const manifestPath = join(decoded, 'AndroidManifest.xml');
const originalManifestPath = join(root, 'base-manifest.xml');
let manifest = readFileSync(existsSync(originalManifestPath) ? originalManifestPath : manifestPath, 'utf8');
manifest = manifest.replaceAll('.offline.compat', '.offline');
manifest = manifest.replaceAll('android:label="AOV PC Việt"', 'android:label="AOV Offline"');
manifest = manifest.replace('android:extractNativeLibs="true" ', '').replace('android:requestLegacyExternalStorage="true" ', '');
manifest = manifest.replace('<activity android:exported="true" ', '<activity ');
if (!existsSync(originalManifestPath)) writeFileSync(originalManifestPath, manifest);
assert.ok(manifest.includes('com.garena.game.kgsam.offline'));
// A distinct application ID lets the test build coexist with the installed original.
manifest = manifest.replaceAll('com.garena.game.kgsam.offline', 'com.garena.game.kgsam.offline.compat');
manifest = manifest.replaceAll('FacebookContentProvider231464060584855.offline', 'FacebookContentProvider231464060584855.offline.compat');
manifest = manifest.replaceAll('fileprovider100056.offline', 'fileprovider100056.offline.compat');
manifest = manifest.replaceAll('android:label="AOV Offline"', 'android:label="AOV PC Việt"');
manifest = manifest.replace('<application ', '<application android:extractNativeLibs="true" android:requestLegacyExternalStorage="true" ');
manifest = manifest.replace(/<activity ([^>]*android:name="com\.garena\.game\.kgtw\.SGameActivity"[^>]*)>/,
  '<activity android:exported="true" $1>');
assert.ok(manifest.includes('android:extractNativeLibs="true"'));
assert.ok(manifest.includes('android:requestLegacyExternalStorage="true"'));
writeFileSync(join(decoded, 'AndroidManifest.xml'), manifest);

let yaml = readFileSync(join(decoded, 'apktool.yml'), 'utf8');
yaml = yaml.replace(/^(\s*minSdkVersion:\s*)\d+/m, (_, prefix) => prefix + '23');
yaml = yaml.replace(/^(\s*versionCode:\s*)\d+/m, (_, prefix) => prefix + '146133');
yaml = yaml.replace(/^(\s*versionName:\s*).*$/m, (_, prefix) => prefix + '1.19.1.1-compat1');
writeFileSync(join(decoded, 'apktool.yml'), yaml);
console.log('Patched launcher permissions, manifest and build metadata. Native ABI remains armeabi-v7a.');
