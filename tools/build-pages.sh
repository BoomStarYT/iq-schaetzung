#!/bin/sh
# Builds the version for GitHub Pages: only public/, with the security rules in the page
# itself (GitHub Pages cannot send own headers) and the matching privacy text.
# Usage: sh tools/build-pages.sh OUTPUT_FOLDER https://github.com/NAME/REPO/issues [GOATCOUNTER_CODE]
# With the third value visits are counted (public/js/count.js), without it nothing is counted.
set -e
out="$1"; contact="$2"; code="$3"
case "$code" in *[!a-z0-9-]*) echo "invalid GoatCounter code" >&2; exit 1;; esac
pixel=""; [ -z "$code" ] || pixel=" https://$code.goatcounter.com"
mkdir -p "$out"; cp -R "$(dirname "$0")/../public/." "$out"; rm -f "$out/_headers"; : > "$out/.nojekyll"
csp="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:$pixel; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'"
awk -v csp="$csp" -v c="$contact" -v code="$code" '{print} /<meta charset/ {print "<meta http-equiv=\"Content-Security-Policy\" content=\"" csp "\">"; print "<meta name=\"referrer\" content=\"no-referrer\">"; print "<meta name=\"iq-host\" content=\"" c "\">"; if (code) print "<meta name=\"iq-count\" content=\"" code "\">"}' "$out/index.html" > "$out/index.tmp"
mv "$out/index.tmp" "$out/index.html"
# Browsers keep files for ten minutes. New folder names per version keep old and new files apart.
rev=$(cd "$out" && find js css -type f | sort | xargs cat | sha256sum | cut -c1-8)
mv "$out/js" "$out/js-$rev"; mv "$out/css" "$out/css-$rev"
sed -i.bak "s#\"js/app.js#\"js-$rev/app.js#; s#\"css/style.css#\"css-$rev/style.css#" "$out/index.html"; rm "$out/index.html.bak"
echo "$rev"
