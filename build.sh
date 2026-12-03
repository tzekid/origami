#!/bin/sh
set -eu
cd "$(dirname "$0")"
root=$(pwd)
if [ "$#" -ne 2 ]; then
  echo "Usage: ./build.sh FRAMEWORK_CHECKOUT ARM64MAC_SDK_ARCHIVE" >&2
  exit 2
fi
mkdir -p build "dist/Origami/support/licenses"
framework=$(mktemp -d "$root/build/framework.XXXXXXXX")
trap 'rm -rf "$framework"' EXIT
python3 packaging/framework_sdk.py "$1" "$2" arm64mac "$framework" roc/sdk
node course/build.cjs
"$framework/web" check roc/app/main.roc --sdk roc/sdk
"$framework/web" build roc/app/main.roc --sdk roc/sdk -o dist/Origami/support/origami-server
cp packaging/qrcodegen.py dist/Origami/support/
cp "packaging/Start here.txt" "packaging/Open on phone.command" dist/Origami/
chmod +x "dist/Origami/Open on phone.command"
cp -R roc/sdk/notices/. dist/Origami/support/licenses/
cp "$framework/LICENSE" dist/Origami/support/licenses/Roc-framework-MIT.txt
cp course/font-license.txt dist/Origami/support/licenses/Bricolage-OFL.txt
node tests/print.cjs "$root/build/booklet.html" "$root/dist/Origami/Fold-along booklet.pdf" "$root/dist/Origami/Print a lesson"
printf '%s\n' "Built dist/Origami."
