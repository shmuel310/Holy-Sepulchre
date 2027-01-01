#!/bin/sh
set -eu
if [ -n "${LLVMROOT:-}" ];then
 export LD_LIBRARY_PATH=$LLVMROOT/lib/x86_64-linux-gnu:${LD_LIBRARY_PATH:-}
 export PATH=$LLVMROOT/lib/llvm-19/bin:$LLVMROOT/bin:$PATH
fi
dir=$(dirname "$0")
target=${1:?Supply the output path}
clang++ --target=wasm32 -Wl,--no-entry -nostdlib -Wl,--export=begin -Wl,--export=group -Wl,--export=samples -Wl,--export=hatch -Wl,--export=nearest -Wl,--export=finish -Wl,--export=__heap_base \
 -mbulk-memory -mnontrapping-fptoint -msign-ext -O3 -fno-strict-aliasing -fno-exceptions -flto -Wl,--strip-all -Wl,-z,stack-size=65536 "$dir/inspect.cpp" -o "$target.tmp"
mv "$target.tmp" "$target"
