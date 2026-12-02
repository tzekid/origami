#!/bin/sh
set -eu
cd "$(dirname "$0")"
root=$(pwd)
if [ "$#" -ne 2 ]; then
  echo "Usage: ./build.sh FRAMEWORK_CHECKOUT ARM64MAC_SDK_ARCHIVE" >&2
  exit 2
fi
framework_checkout=$1
sdk_archive=$2
revision=0a42e22202cb426728f8c4f8b3fbc1bcdb11cf05
digest=7dbedf62d6e262799e901a285cbb591ad81e28ff0de72a760b73a70e5b5ca7c0
test "$(git -C "$framework_checkout" rev-parse 'v0.1.0^{commit}')" = "$revision"
test "$(shasum -a 256 "$sdk_archive" | cut -d ' ' -f1)" = "$digest"
mkdir -p build/framework build/download "dist/Origami/support/licenses"
git -C "$framework_checkout" archive "$revision" -o "$root/build/framework-release.tar"
tar -xf build/framework-release.tar -C build/framework
sdk_name=roc-web-sdk-0.1.0-arm64mac.tar.gz
cp "$sdk_archive" "build/download/$sdk_name"
printf '%s  %s\n' "$digest" "$sdk_name" > "build/download/$sdk_name.sha256"
if [ ! -f roc/sdk/sdk-manifest.json ]; then
  build/framework/web sdk install "build/download/$sdk_name" --dest roc/sdk
fi
node course/build.cjs
build/framework/web check roc/app/main.roc
build/framework/web build roc/app/main.roc --sdk roc/sdk -o dist/Origami/support/origami-server
cp packaging/qrcodegen.py dist/Origami/support/
cp "packaging/Start here.txt" "packaging/Open on phone.command" dist/Origami/
chmod +x "dist/Origami/Open on phone.command"
cp -R roc/sdk/notices/. dist/Origami/support/licenses/
cp build/framework/LICENSE dist/Origami/support/licenses/Roc-framework-MIT.txt
cp course/font-license.txt dist/Origami/support/licenses/Bricolage-OFL.txt
node tests/print.cjs "$root/build/booklet.html" "$root/dist/Origami/Fold-along booklet.pdf"
printf '%s\n' "Built dist/Origami."
