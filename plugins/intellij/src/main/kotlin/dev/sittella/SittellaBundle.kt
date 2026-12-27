package dev.sittella

import com.intellij.DynamicBundle
import org.jetbrains.annotations.Nls
import org.jetbrains.annotations.PropertyKey

private const val BUNDLE = "bundles.Sittella"

object SittellaBundle : DynamicBundle(BUNDLE) {
    private val INSTANCE: SittellaBundle = SittellaBundle

    @Nls
    fun message(@PropertyKey(resourceBundle = BUNDLE) key: String, vararg params: Any): String {
        return INSTANCE.getMessage(key, *params)
    }

}