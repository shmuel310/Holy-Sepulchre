#!/bin/bash
set -eu
inkscape -o - bake/damask.svg --export-type=png | magick png:- -strip -quality 84 assets/golBrocade.webp
