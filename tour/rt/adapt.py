"""Adapt ThreeRT's browser host to run entirely in a dedicated worker.
The surface, the queue completion signal and a native upload timing wait change.
Source pinned to 3f4a5dd6e12e7e0a2576d9bccf6988e701641ddd, MIT, Meshy LLC."""
import hashlib,sys
from pathlib import Path
base=Path(sys.argv[1]) if len(sys.argv)>1 else Path('src')
p=base/'renderer/web/src/lib.rs'
s=p.read_text()
assert hashlib.sha256(s.encode()).hexdigest()=="e760a0282b0aee915de054609e6a2b871b7c808fa61c0da594b0f1ade526d440", "Expected pristine pinned ThreeRT browser crate"
assert s.count('web_sys::HtmlCanvasElement')==1
s=s.replace('web_sys::HtmlCanvasElement','web_sys::OffscreenCanvas').replace('wgpu::SurfaceTarget::Canvas(canvas.clone())','wgpu::SurfaceTarget::OffscreenCanvas(canvas.clone())')
s+="""

/// The browser worker submits one frame at a time. Wait on the queue that
/// owns the traced image before exporting or submitting another frame.
#[wasm_bindgen(js_name = afterFrame)]
pub fn after_frame() -> Result<(), JsValue> {
    let queue = VIEW.with_borrow(|v| v.as_ref().map(|v| v.core.g.queue.clone())).ok_or_else(|| failed("No active view"))?;
    let done = std::sync::Arc::new(std::sync::atomic::AtomicBool::new(false));
    let ready = done.clone();
    queue.on_submitted_work_done(move || ready.store(true, std::sync::atomic::Ordering::Release));
    COMPLETE.with_borrow_mut(|c| *c = Some(done));
    Ok(())
}

thread_local! {
    static COMPLETE: RefCell<Option<std::sync::Arc<std::sync::atomic::AtomicBool>>> = const { RefCell::new(None) };
}

#[wasm_bindgen(js_name = frameReady)]
pub fn frame_ready() -> bool {
    COMPLETE.with_borrow(|v| v.as_ref().is_some_and(|b| b.load(std::sync::atomic::Ordering::Acquire)))
}
"""
p.write_text(s)

# WebGPU queues are ordered. The upload timestamp immediately after the
# submit is informational. Browser builds await completion asynchronously
# in the worker, never by blocking the JavaScript thread on PollType::Wait.
p=base/'renderer/src/gpu/mod.rs'
s=p.read_text()
assert hashlib.sha256(s.encode()).hexdigest()=='b5d9326abe6075713574b76c190fd148d11dfe03f0ea585cf9937a73e5ca1470'
wait='''        self.queue.submit([]);
        self.device.poll(wgpu::PollType::wait_indefinitely())?;
        timings.push(("upload_ms".into(), t0.elapsed().as_secs_f64() * 1000.0));'''
assert s.count(wait)==1
p.write_text(s.replace(wait,wait.replace('        self.device.poll','        #[cfg(not(target_arch = "wasm32"))]\n        self.device.poll')))

# Tint needs every lane to reach the same workgroup barrier. Outside
# the image the following in_bounds block already skips all reads and
# writes. Removing its duplicate early exit preserves both AE modes.
p=base/'renderer/shaders/live/post_optics.wgsl'
s=p.read_text()
assert hashlib.sha256(s.encode()).hexdigest()=='decc1fa6b0076f2a63dda3d408c9e67c69bd856512b2489c5cb86dbd7e5a4b41'
early='    if (!in_bounds && !auto_ae) { return; }\n'
assert s.count(early)==1 and early+'    if (in_bounds) {' in s
p.write_text(s.replace(early,''))

