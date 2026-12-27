import SwiftUI

@main
struct SittellaApp: App {
    var body: some Scene {
        WindowGroup { SittellaRoot() }
        #if os(macOS)
        .defaultSize(width: 1220, height: 820)
        #endif
    }
}
