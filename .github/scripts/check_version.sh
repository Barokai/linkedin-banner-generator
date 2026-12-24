#!/usr/bin/env bash
# Checks that version.js, the ?v= of all scripts and styles in index.html and the top entry of CHANGELOG.md agree.
set -euo pipefail

value() { tr -d '\r' < version.js | sed -n "s/^const $1 = \"\(.*\)\";$/\1/p"; }
version="$(value VERSION)"
date="$(value BUILD_DATE)"
failed=0
fail() {
  echo "::error::$1"
  failed=1
}

if ! [[ "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
  fail "VERSION in version.js must look like 1.2.3, found '$version'."
fi

heading="$(tr -d '\r' < CHANGELOG.md | grep -m1 '^## ' || true)"
if [ "$heading" != "## $version – $date" ]; then
  fail "The top entry of CHANGELOG.md must be '## $version – $date', found '$heading'."
fi

assets="$(grep -oE '(href|src)="[^":]+\.(css|js)[^"]*"' index.html || true)"
if [ -z "$assets" ]; then
  fail "No scripts or styles found in index.html."
fi
while read -r asset; do
  if [[ "$asset" != *"?v=$version\"" ]]; then
    fail "index.html must load $asset with ?v=$version."
  fi
done <<< "$assets"

if [ "$failed" -ne 0 ]; then exit 1; fi
echo "Version $version ($date) is consistent."
