#!/bin/sh
# Run in tour after bake/compile.sh. The standalone bake keeps the main
# scene, plans and all other surfaces unchanged during iteration.
set -eu
DIR=$(pwd)
DEST=${1:-"$DIR/assets/plans"}
work=$(mktemp -d "${TMPDIR:-/tmp}/quarry-XXXXXXXX")
trap 'rm -rf -- "$work"' EXIT
mkdir -p "$DEST"
DEST=$(realpath "$DEST")
cd "$work"
mkdir assets bake
for f in "$DIR"/assets/*.webp; do
 if [ "${f##*/}" != light.webp ]; then ln -s "$f" assets/; fi
done
node "$DIR"/bake/archaeology.mjs
node "$DIR"/bake/spherical.mjs
export OMP_NUM_THREADS=${OMP_NUM_THREADS:-3}
"$DIR"/bake/light "${LIGHT:-128}"
"$DIR"/bake/strata "$DEST" "${SAMPLES:-7}" "${WIDTH:-1930}"
