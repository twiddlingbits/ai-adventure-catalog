"""Inspect a pinned npm archive in memory. Never unpack or execute publisher code."""
import hashlib
import io
import json
import sys
import tarfile
from pathlib import Path


def unique(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError("Duplicate listing field")
        result[key] = value
    return result


def listings(path, digest, name):
    if path.stat().st_size > 100 * 1024**2:
        raise ValueError("Package too large")
    data = path.read_bytes()
    if hashlib.sha256(data).hexdigest() != digest:
        raise ValueError("Release digest mismatch")
    files = {}
    total = 0
    with tarfile.open(fileobj=io.BytesIO(data), mode="r|gz") as archive:
        for i, member in enumerate(archive):
            parts = member.name.split("/")
            total += member.size
            if (i >= 6000 or total > 160 * 1024**2 or not member.isfile()
                    or member.issparse() or parts[0] != "package"
                    or any(p in ("", ".", "..") for p in parts)):
                raise ValueError("Unexpected release member")
            if member.name == "package/package.json" or parts[-1] == "listing.json":
                key = "./" + "/".join(parts[1:])
                if key in files or member.size > 128 * 1024:
                    raise ValueError("Duplicate or oversized listing")
                files[key] = json.loads(archive.extractfile(member).read().decode("utf-8"),
                                        object_pairs_hook=unique)
    manifest = files.pop("./package.json")
    if manifest["name"] != name:
        raise ValueError("Package name mismatch")
    return {key: files[file] for key, file in manifest["uai"]["listings"].items()}


if __name__ == "__main__":
    print(json.dumps(listings(Path(sys.argv[1]), sys.argv[2], sys.argv[3])))
