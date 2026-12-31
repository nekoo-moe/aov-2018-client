from copy import copy
from pathlib import Path
import shutil
import zipfile

root = Path(__file__).resolve().parent.parent
build = root / "android-compat"
managed = build / "managed"
assets = {
    "assets/bin/Data/Managed/" + path.name: path
    for path in managed.glob("*.dll")
}
assert len(assets) == 4, "Expected the game assemblies and PC connection helper"
with zipfile.ZipFile(root / "AOV_Offline_Local_1.19.1.1.apk") as original:
    with zipfile.ZipFile(build / "shell.apk") as shell:
        replacements = {
            entry.filename: entry
            for entry in shell.infolist()
            if entry.filename in {"AndroidManifest.xml", "resources.arsc", "classes.dex", "classes2.dex"}
            or entry.filename.startswith("res/")
        }
        with zipfile.ZipFile(build / "unsigned.apk", "w", allowZip64=True, compresslevel=1) as output:
            written = set()
            for entry in original.infolist():
                name = entry.filename
                if name.startswith("META-INF/"):
                    continue
                if name in assets:
                    output.writestr(copy(entry), assets[name].read_bytes())
                elif name in replacements:
                    output.writestr(copy(replacements[name]), shell.read(name))
                else:
                    with original.open(entry) as source, output.open(copy(entry), "w") as destination:
                        shutil.copyfileobj(source, destination, length=1024 * 1024)
                written.add(name)
            for name, path in assets.items():
                if name not in written:
                    output.write(path, name, compress_type=zipfile.ZIP_STORED)
            for name, entry in replacements.items():
                if name not in written:
                    output.writestr(copy(entry), shell.read(name))

with zipfile.ZipFile(root / "AOV_Offline_Local_1.19.1.1.apk") as original:
    with zipfile.ZipFile(build / "unsigned.apk") as output:
        preserved = 0
        for entry in original.infolist():
            if entry.filename.startswith("assets/") and entry.filename not in assets:
                actual = output.getinfo(entry.filename)
                assert (entry.CRC, entry.file_size) == (actual.CRC, actual.file_size), entry.filename
                preserved += 1
        assert len([name for name in output.namelist() if name.startswith("lib/") and name.endswith(".so")]) == 21
        print(f"Packaged PC client. Verified CRC and size of {preserved} unchanged assets; 21 ARM32 native libraries.")
