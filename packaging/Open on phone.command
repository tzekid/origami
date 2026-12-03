#!/usr/bin/env python3
import argparse
import html
import ipaddress
import re
import os
import shutil
import tempfile
import subprocess
import sys
import webbrowser
from pathlib import Path
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent / 'support'))
from qrcodegen import QrCode

ROOT = Path(__file__).resolve().parent
LESSON = ROOT / "Your first folds.html"
BOOKLET = ROOT / "Fold-along booklet.pdf"
PORT = 8747

def wifi_address():
    routes = subprocess.run(["/sbin/route", "-n", "get", "default"], capture_output=True, text=True)
    match = re.search(r"interface:\s+(\w+)", routes.stdout)
    interfaces = [match.group(1)] if match else []
    interfaces.extend(["en0", "en1"])
    for interface in dict.fromkeys(interfaces):
        if not interface.startswith("en"):
            continue
        got = subprocess.run(["/usr/sbin/ipconfig", "getifaddr", interface], capture_output=True, text=True)
        try:
            address = ipaddress.IPv4Address(got.stdout.strip())
        except ValueError:
            continue
        if address.is_private and not address.is_loopback:
            return str(address)
    raise SystemExit("Join a private Wi-Fi network on this Mac and the phone, then open this launcher again.")

def handoff_page(url):
    qr = QrCode.encode_text(url, QrCode.Ecc.MEDIUM)
    n = qr.get_size()
    cells = " ".join(f"M{x+4},{y+4}h1v1h-1z" for y in range(n) for x in range(n) if qr.get_module(x, y))
    url = html.escape(url, quote=True)
    page = f'''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Open on your phone</title>
    <style>body{{margin:44px auto;padding:0 20px;max-width:520px;background:#faf9f5;color:#253334;font:18px/1.5 system-ui}}h1{{line-height:1.1}}svg{{display:block;max-width:240px;width:100%}}a{{color:#195348}}code{{overflow-wrap:anywhere}}</style>
    <main><h1>Open on your phone</h1><p>Join the same Wi-Fi as this Mac. Scan the code with your phone’s camera, or type this address into Safari.</p>
    <svg role="img" aria-label="QR code for the lesson address below" viewBox="0 0 {n+8} {n+8}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="white"/><path d="{cells}"/></svg>
    <p><a href="{url}">{url}</a></p><p>Keep the launcher window open while the learner is using this link. Press Control-C in that window to stop sharing.</p>
    <p><a href="/assets/booklet.pdf">Open the fold-along booklet for an offline copy</a></p></main></html>'''
    return page.encode()

def main():
    parser = argparse.ArgumentParser(description="Open the private origami course on this Wi-Fi network.")
    parser.add_argument("--loopback", action="store_true", help="Only serve this Mac or its phone simulator.")
    parser.add_argument("--no-browser", action="store_true", help="Print the handoff address without opening the browser.")
    args = parser.parse_args()
    address = "127.0.0.1" if args.loopback else wifi_address()
    hostname = address
    if not args.loopback:
        local = subprocess.run(["/usr/sbin/scutil", "--get", "LocalHostName"], capture_output=True, text=True).stdout.strip()
        if re.fullmatch(r"[a-zA-Z0-9-]+", local):
            hostname = local + ".local"
    target = f"http://{hostname}:{PORT}/"
    binary = ROOT / "support" / "origami-server"
    with tempfile.TemporaryDirectory(prefix="origami-course-") as tmp:
        public = Path(tmp) / "public"
        shutil.copytree(ROOT / "support" / "public", public)
        if BOOKLET.exists():
            shutil.copyfile(BOOKLET, public / "booklet.pdf")
        for packet in (ROOT / "Print a lesson").glob("lesson-*.pdf"):
            shutil.copyfile(packet, public / packet.name)
        info = handoff_page(target)
        if hostname != address:
            numeric = f"http://{address}:{PORT}/"
            note = f'<p>If the Mac name does not open, use <a href="{numeric}">{numeric}</a>. Use the same address on later visits to keep your progress.</p>'
            info = info.replace(b"</main>", note.encode()+b"</main>")
        (public / "connect.html").write_bytes(info)
        env = dict(os.environ, ROC_WEB_ADDRESS=address, ROC_WEB_PORT=str(PORT), ROC_WEB_PUBLIC=str(public))
        process = subprocess.Popen([str(binary)], env=env, stdout=subprocess.PIPE, text=True)
        try:
            ready = process.stdout.readline().strip()
            if ready != f"LISTEN {PORT}":
                raise SystemExit(f"Could not start the course on {address}:{PORT}. If a launcher is already running, use its link or close it first.")
            print(f"Your first folds is open at {target}\nPhone handoff: {target}connect\nKeep this window open. Press Control-C to stop.", flush=True)
            if not args.no_browser:
                webbrowser.open(target+"connect")
            process.wait()
        except KeyboardInterrupt:
            pass
        finally:
            if process.poll() is None:
                process.terminate()
                process.wait()

if __name__ == "__main__":
    main()
