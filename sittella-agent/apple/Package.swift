// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "SittellaApple",
    platforms: [.macOS(.v15), .iOS(.v18), .watchOS(.v11)],
    products: [.library(name: "SittellaKit", targets: ["SittellaKit"])],
    targets: [
        .target(name: "SittellaKit"),
        .testTarget(name: "SittellaKitTests", dependencies: ["SittellaKit"])
    ],
    swiftLanguageModes: [.v5]
)
