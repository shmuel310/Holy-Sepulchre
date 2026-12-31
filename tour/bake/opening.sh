#!/bin/sh
# Two lighter versions of the existing full-resolution opening renders.
# Use the ImageMagick 7 command from tour/. Keep the camera crop unchanged.
set -eu
for id in jerusalem vertical;do
  case "$id" in
   jerusalem) size=1526x700 ;;
   vertical) size=828x900 ;;
  esac
  dst="assets/arrival-$id.webp"
  magick "assets/$id.webp" -filter Lanczos -resize "$size" -strip -quality 84 -define webp:method=6 "$dst.new.webp"
  test "$(magick identify -format '%wx%h' "$dst.new.webp")" = "$size"
  mv "$dst.new.webp" "$dst"
done
