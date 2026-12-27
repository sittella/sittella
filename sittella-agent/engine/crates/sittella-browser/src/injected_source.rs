pub const INJECTED_BUNDLE: &str = include_str!("generated/injected_bundle.js");

pub fn wrapped_bootstrap() -> String {
    format!(
        r#"(() => {{
const __sittella_global = globalThis;
const __sittella_Array = __sittella_global.Array;
const __sittella_Object = __sittella_global.Object;
const __sittella_JSON = __sittella_global.JSON;
const __sittella_performance = __sittella_global.performance;
const __sittella_Document = __sittella_global.Document;
const __sittella_ShadowRoot = __sittella_global.ShadowRoot;
const __sittella_EventTarget = __sittella_global.EventTarget;
const __sittella_Event = __sittella_global.Event;
const __sittella_builtins = {{
  arrayFrom: __sittella_Array.from.bind(__sittella_Array),
  objectKeys: __sittella_Object.keys.bind(__sittella_Object),
  jsonStringify: __sittella_JSON.stringify.bind(__sittella_JSON),
  jsonParse: __sittella_JSON.parse.bind(__sittella_JSON),
  requestAnimationFrame: __sittella_global.requestAnimationFrame.bind(__sittella_global),
  cancelAnimationFrame: __sittella_global.cancelAnimationFrame.bind(__sittella_global),
  performanceNow: __sittella_performance.now.bind(__sittella_performance),
  getComputedStyle: __sittella_global.getComputedStyle.bind(__sittella_global),
  documentElementsFromPoint: (root, x, y) => __sittella_Document.prototype.elementsFromPoint.call(root, x, y),
  documentElementFromPoint: (root, x, y) => __sittella_Document.prototype.elementFromPoint.call(root, x, y),
  shadowElementsFromPoint: (root, x, y) => __sittella_ShadowRoot.prototype.elementsFromPoint.call(root, x, y),
  shadowElementFromPoint: (root, x, y) => __sittella_ShadowRoot.prototype.elementFromPoint.call(root, x, y),
  addWindowEventListener: (type, listener, options) => __sittella_EventTarget.prototype.addEventListener.call(__sittella_global, type, listener, options),
  removeWindowEventListener: (type, listener, options) => __sittella_EventTarget.prototype.removeEventListener.call(__sittella_global, type, listener, options),
  preventDefault: event => __sittella_Event.prototype.preventDefault.call(event),
  stopPropagation: event => __sittella_Event.prototype.stopPropagation.call(event),
  stopImmediatePropagation: event => __sittella_Event.prototype.stopImmediatePropagation.call(event),
  setTimeout: __sittella_global.setTimeout.bind(__sittella_global),
  clearTimeout: __sittella_global.clearTimeout.bind(__sittella_global),
  Map: __sittella_global.Map,
  Set: __sittella_global.Set,
  WeakMap: __sittella_global.WeakMap
}};
const module = {{ exports: {{}} }};
const exports = module.exports;
{}
if (!__sittella_global.__sittella_injected__) {{
  __sittella_global.__sittella_injected__ = module.exports.bootstrapSittellaInjected()(
    __sittella_global,
    __sittella_builtins
  );
}}
return __sittella_global.__sittella_injected__;
}})()"#,
        INJECTED_BUNDLE
    )
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn role_utility_notice_names_source_and_commit() {
        let notice = include_str!("../injected/NOTICE.md");
        assert!(notice.contains("src/vendor/injected/roleUtils.ts"));
        assert!(notice.contains("packages/injected/src/roleUtils.ts"));
        assert!(notice.contains("d5a185a894ab3ab17ff77a44e116a1339c6bdaed"));
    }

    #[test]
    fn injected_bundle_contains_playwright_selector_generator() {
        for marker in [
            "generateLocator\", {",
            "generateSelector(runtime, element, options)",
            "buildNoTextCandidates",
            "buildTextCandidates",
            "cssFallback",
            "kCSSFallbackScore",
        ] {
            assert!(INJECTED_BUNDLE.contains(marker), "missing {marker}");
        }
        let notice = include_str!("../injected/NOTICE.md");
        assert!(notice.contains("src/vendor/injected/selectorGenerator.ts"));
        assert!(notice.contains("packages/injected/src/selectorGenerator.ts"));
    }
}
