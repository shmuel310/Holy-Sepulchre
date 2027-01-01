#!/bin/sh
set -eu
if [ -n "${LLVMROOT:-}" ]; then
  export LD_LIBRARY_PATH=$LLVMROOT/lib/x86_64-linux-gnu:${LD_LIBRARY_PATH:-}
  export PATH=$LLVMROOT/lib/llvm-19/bin:$LLVMROOT/bin:$PATH
fi
mkdir -p assets
clang++ --target=wasm32 -std=c++17 -O3 -flto -mbulk-memory -mnontrapping-fptoint -msign-ext -fno-exceptions -fno-strict-aliasing -ffp-contract=off -nostdlib -Wall -Wextra -Werror -Wl,--no-entry -Wl,--export=__heap_base -Wl,--export=setup -Wl,--export=draw -Wl,--export=pick -Wl,--export=cylinder -Wl,--strip-all -Wl,-z,stack-size=65536 compare.cpp -o assets/view.bin.tmp
mv assets/view.bin.tmp assets/view.bin
