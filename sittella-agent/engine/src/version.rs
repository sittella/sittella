use shadow_rs::shadow;

shadow!(build);

pub const VERSION: &str = env!("SITTELLA_ENGINE_VERSION");

static BUILD_INFO_FRAME: &[u8] =
    include_bytes!(concat!(env!("OUT_DIR"), "/runtime-build-info.bin"));

pub fn build_info_json() -> &'static str {
    let frame = std::hint::black_box(BUILD_INFO_FRAME);
    const HEADER_LEN: usize = b"\0SITTELLA_BUILD_INFO_V1\0".len();
    const FOOTER_LEN: usize = b"\0END_SITTELLA_BUILD_INFO\0".len();
    std::str::from_utf8(&frame[HEADER_LEN..frame.len() - FOOTER_LEN]).expect("build identity JSON")
}
