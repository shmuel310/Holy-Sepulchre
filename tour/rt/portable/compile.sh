#!/bin/sh
# Run from tour/. The inputs are self-contained. Override LLVMROOT as needed.
set -eu
LLVMROOT=${LLVMROOT:-../scratch/llvm/usr}
export LD_LIBRARY_PATH=$LLVMROOT/lib/x86_64-linux-gnu:${LD_LIBRARY_PATH:-}
export PATH=$LLVMROOT/lib/llvm-19/bin:$LLVMROOT/bin:$PATH
compile(){
  name="$1"
  shift
  clang++ "$@" --target=wasm32 -std=c++17 -O3 -flto -mbulk-memory -mnontrapping-fptoint -msign-ext -fno-exceptions -fno-strict-aliasing -ffp-contract=off -nostdlib -Wall -Wextra -Werror -Wl,--allow-undefined -Wl,--no-entry -Wl,--export=__heap_base -Wl,--export=prepare -Wl,--export=accumulate -Wl,--export=resolve -Wl,--strip-all -Wl,-z,stack-size=65536 rt/portable/still.cpp -o "assets/rt/$name.bin.pending"
  mv "assets/rt/$name.bin.pending" "assets/rt/$name.bin"
}
if [ "${1:-}" != "--print-only" ];then
  if [ "${1:-}" != "--reflected-only" ];then compile still;fi
  compile reflected -DREFLECTED_LIGHT=1
fi
if [ "${1:-}" != "--reflected-only" ];then compile studio -DREFLECTED_LIGHT=1 -DPRINT_BANDS=1;fi
