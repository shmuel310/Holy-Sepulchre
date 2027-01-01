#!/bin/sh
# Build the offline metalwork reader with LLVM 19 and LLD.
set -eu
if [ -n "${LLVMROOT:-}" ]; then
  export LD_LIBRARY_PATH=$LLVMROOT/lib/x86_64-linux-gnu:${LD_LIBRARY_PATH:-}
  export PATH=$LLVMROOT/lib/llvm-19/bin:$LLVMROOT/bin:$PATH
fi
out=${1:?Supply the output wasm file}
clang++ --target=wasm32 -Wl,--no-entry -nostdlib -Wl,--export=setup -Wl,--export=view -Wl,--export=finish -Wl,--export=__heap_base \
  -mbulk-memory -mnontrapping-fptoint -msign-ext -O3 -fno-strict-aliasing -fno-exceptions -flto -Wl,--strip-all -Wl,-z,stack-size=65536 "$(dirname "$0")/casting.cpp" -o "$out.tmp"
mv "$out.tmp" "$out"
