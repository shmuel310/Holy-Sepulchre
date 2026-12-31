#!/bin/sh
set -eu
LLVMROOT=${LLVMROOT:-../scratch/llvm/usr}
export LD_LIBRARY_PATH=$LLVMROOT/lib/x86_64-linux-gnu:${LD_LIBRARY_PATH:-}
export PATH=$LLVMROOT/lib/llvm-19/bin:$LLVMROOT/bin:$PATH
clang++ --target=wasm32 -Wl,--no-entry -nostdlib -Wl,--export=setup -Wl,--export=airPass -Wl,--export=lamps -Wl,--export=prepareTexture -Wl,--export=batch -Wl,--export=bounds -Wl,--export=hierarchy -Wl,--export=finish -Wl,--export=sectionFaces -Wl,--export=__heap_base -mbulk-memory -mnontrapping-fptoint -msign-ext -O3 -ffast-math -ffp-contract=fast -fno-strict-aliasing -fno-exceptions -flto -Wl,--strip-all -Wl,-z,stack-size=65536 bake/motion.cpp -o assets/motion.wasm.pending
mv assets/motion.wasm.pending assets/motion.wasm
