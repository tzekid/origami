"""Install the target SDK and export its exact framework CLI for an app build."""
from pathlib import Path
import subprocess
import sys
import tarfile
import tempfile

REVISION = "d6c3d4417b07c7b06c3a8003f6cc114387d51a0b"
ARCHIVE_SHA256 = {
    "arm64mac": "a0f08c1d2e06e5f2fb732c9e07d68861adbf6ff7e72fd1701e8114386cc5d210",
    "x64v1musl": "0f1fcb9c323ee653d24e362994d662ff5148181886c31beab81a99ede092a0fd",
}


def prepare(checkout, sdk_archive, target, framework, sdk):
    """The caller supplies an empty directory for the CLI and sources."""
    framework = Path(framework)
    with tempfile.TemporaryFile() as archive:
        subprocess.run(["git", "-C", checkout, "archive", REVISION], stdout=archive, check=True)
        archive.seek(0)
        with tarfile.open(fileobj=archive) as source:
            source.extractall(framework, filter="data")

    # The installer verifies the archive and target before atomically replacing
    # a previous installation. The app's platform import is relative to this SDK.
    subprocess.run([
        framework / "web", "sdk", "install", sdk_archive, "--dest", sdk,
        "--sha256", ARCHIVE_SHA256[target], "--target", target, "--force",
    ], check=True)


if __name__ == "__main__":
    prepare(*sys.argv[1:])
