"""Build the portable x86-64 musl server and public learner assets."""
import argparse
import hashlib
import html
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
from urllib.parse import urlsplit
from qrcodegen import QrCode

ROOT = Path(__file__).resolve().parents[1]
PIN = "0a42e22202cb426728f8c4f8b3fbc1bcdb11cf05"
SDK_NAME = "roc-web-sdk-0.1.0-x64v1musl.tar.gz"
SDK_SHA = "799402b1e163699b3d7db16220971d049976762e31f04de2ebc3b386e6c1a037"

def run(*args, **kwargs):
    return subprocess.run(args, check=True, **kwargs)

def connect_page(url):
    qr = QrCode.encode_text(url, QrCode.Ecc.MEDIUM)
    n = qr.get_size()
    cells = " ".join(f"M{x+4},{y+4}h1v1h-1z" for y in range(n) for x in range(n) if qr.get_module(x,y))
    address = html.escape(url, quote=True)
    return f'''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Open on your phone | Origami</title><link rel="stylesheet" href="/assets/studio.css"><main class="wrap guide"><h1>Open on your phone</h1><p>Scan the code to open the lessons.</p><svg role="img" aria-label="QR code for the course address below" width="220" height="220" viewBox="0 0 {n+8} {n+8}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="white"/><path d="{cells}"/></svg><p><a class="primary" href="{address}">Open the course</a></p><p><a href="/assets/booklet.pdf">Download the fold-along booklet</a></p></main></html>'''

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("framework_checkout", type=Path)
    parser.add_argument("sdk_archive", type=Path)
    parser.add_argument("--public-url", default="https://origami.plosca.ru/")
    args = parser.parse_args()
    address = urlsplit(args.public_url)
    if address.scheme not in ("http","https") or not address.hostname or address.username or address.password:
        parser.error("--public-url must be a full HTTP or HTTPS course address")
    sdk_hash = hashlib.sha256(args.sdk_archive.read_bytes()).hexdigest()
    if sdk_hash != SDK_SHA:
        parser.error("The SDK does not match the pinned x64v1musl release")
    revision = run("git","-C",args.framework_checkout,"rev-parse","v0.1.0^{commit}",capture_output=True,text=True).stdout.strip()
    if revision != PIN:
        parser.error("The framework tag does not match the pinned commit")
    build = ROOT/"build/linux"
    framework = build/"framework"
    framework.mkdir(parents=True,exist_ok=True)
    archive = build/"framework.tar"
    run("git","-C",args.framework_checkout,"archive","-o",archive,PIN)
    run("tar","-xf",archive,"-C",framework)
    # The installer verifies the release manifest and adjacent SHA file.
    sdk = build/"sdk"
    if not sdk.exists():
        archive = build/SDK_NAME
        shutil.copyfile(args.sdk_archive,archive)
        Path(str(archive)+".sha256").write_text(f"{SDK_SHA}  {SDK_NAME}\n")
        run(framework/"web","sdk","install",archive,"--dest",sdk)
    run(framework/"web","sdk","verify",sdk,"--target","x64v1musl")
    app = build/"app"
    shutil.copytree(ROOT/"roc/app/views",app/"views",dirs_exist_ok=True)
    for name in ("main.roc","routes.json"):shutil.copy2(ROOT/"roc/app"/name,app/name)
    from tempfile import TemporaryDirectory
    with TemporaryDirectory(dir=build) as temp:
        stage=Path(temp)
        print_html=stage/"booklet.html"
        env=dict(os.environ,ORIGAMI_OUTPUT=str(stage),ORIGAMI_ROC_APP=str(app),ORIGAMI_PRINT_HTML=str(print_html))
        run("node",ROOT/"course/build.cjs",env=env)
        run(framework/"web","check",app/"main.roc")
        run("roc","build","--opt=speed","--target=x64v1musl","--output="+str(stage/"app.a"),app/"main.roc")
        sys.path.insert(0,str(framework))
        from tools.sdk import build_link_command
        manifest=json.loads((sdk/"sdk-manifest.json").read_text())
        cmd=build_link_command(sdk_dir=sdk,manifest=manifest,app_archive=stage/"app.a",output_binary=stage/"origami-server",zig_bin="zig")
        run(*cmd)
        public=stage/"support/public"
        run("node",ROOT/"tests/print.cjs",print_html,public/"booklet.pdf")
        (public/"connect.html").write_text(connect_page(args.public_url))
        shutil.copyfile(ROOT/"course/font-license.txt",public/"font-license.txt")
        out=ROOT/"dist/linux"
        out.mkdir(parents=True,exist_ok=True)
        if (out/"public").exists():shutil.rmtree(out/"public")
        shutil.copytree(public,out/"public")
        shutil.copy2(stage/"origami-server",out/"origami-server")
        shutil.copytree(sdk/"notices",out/"notices",dirs_exist_ok=True)
        shutil.copy2(framework/"LICENSE",out/"notices/Roc-framework-MIT.txt")
        shutil.copy2(ROOT/"course/font-license.txt",out/"notices/Bricolage-OFL.txt")
    print("Built dist/linux. Set ROC_WEB_PUBLIC to its public directory when starting origami-server.")

if __name__=="__main__":
    main()
