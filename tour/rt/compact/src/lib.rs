//! A private, single-worker interface to ThreeRT's production binned SAH
//! builder. Accept only initialized triangles in world space. Keep its
//! native node layout, check the complete tree before sending it to WGSL.
#[allow(dead_code)]
#[path="../../vendor/renderer/src/bvh.rs"]
mod bvh;
use glam::Vec3A;
use std::cell::RefCell;
use bvh::Bvh;
#[derive(Default)]
struct State {
    input: Vec<[f32;9]>,
    accel: Option<Bvh>,
}
thread_local! {
    static SCENE: RefCell<State> = RefCell::new(State::default());
}
#[no_mangle]
pub extern "C" fn geometry(n: usize) -> *mut [f32;9] {
    if n==0 || n>1_500_000 {return std::ptr::null_mut();}
    SCENE.with_borrow_mut(|s|{
        s.accel=None;
        s.input.resize(n,[0.;9]);
        s.input.as_mut_ptr()
    })
}
#[no_mangle]
pub extern "C" fn build() -> usize {
    SCENE.with_borrow_mut(|s|{
        s.accel=None;
        let count=s.input.len();
        if count==0 {return 0;}
        let mut tris=Vec::with_capacity(count);
        for p in &s.input {
            if !p.iter().all(|v|v.is_finite() && v.abs()<100000.) {return 0;}
            tris.push([Vec3A::from_slice(&p[..3]),Vec3A::from_slice(&p[3..6]),Vec3A::from_slice(&p[6..])]);
        }
        let b=bvh::build_tris(&tris,44);
        drop(tris);
        let result=bvh::check_tree(&b.nodes,44,|i,n|{
            if n>0 && i.checked_add(n).is_some_and(|end| end as usize<=count) {Ok(())}
            else {Err("Outside the leaf array".to_string())}
        });
        if result!=Ok(b.depth) || b.order.len()!=count {return 0;}
        let mut seen=vec![false;count];
        for &k in &b.order {
            if k as usize>=count || std::mem::replace(&mut seen[k as usize],true) {return 0;}
        }
        let size=b.nodes.len();
        s.accel=Some(b);
        size
    })
}
#[no_mangle]
pub extern "C" fn nodes() -> *const bvh::GpuNode {
    SCENE.with_borrow(|s|s.accel.as_ref().map_or(std::ptr::null(),|b|b.nodes.as_ptr()))
}
#[no_mangle]
pub extern "C" fn order() -> *const u32 {
    SCENE.with_borrow(|s|s.accel.as_ref().map_or(std::ptr::null(),|b|b.order.as_ptr()))
}
#[no_mangle]
pub extern "C" fn depth() -> usize {
    SCENE.with_borrow(|s|s.accel.as_ref().map_or(0,|b|b.depth))
}
