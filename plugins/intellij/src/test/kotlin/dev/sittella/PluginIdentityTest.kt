package dev.sittella

import com.intellij.openapi.components.State
import dev.sittella.panes.sharedchat.browser.SITTELLA_WEBVIEW_ORIGIN
import dev.sittella.settings.AppSettingsState
import dev.sittella.status_bar.SittellaStatusBarWidgetFactory
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import org.w3c.dom.Element
import java.io.File
import javax.xml.parsers.DocumentBuilderFactory

class PluginIdentityTest {
    private val resources = File("src/main/resources")

    @Test
    fun descriptorMatchesTheNativeRegistrationIds() {
        val descriptor = DocumentBuilderFactory.newInstance().newDocumentBuilder()
            .parse(resources.resolve("META-INF/plugin.xml"))
        fun element(tag: String) = descriptor.getElementsByTagName(tag).item(0) as Element

        assertEquals("dev.sittella.plugin", SITTELLA_PLUGIN_ID)
        assertEquals(SITTELLA_PLUGIN_ID, element("id").textContent)
        assertEquals("Sittella", element("name").textContent)
        assertEquals(Resources.SETTINGS_ID, element("applicationConfigurable").getAttribute("id"))
        assertEquals(Resources.NOTIFICATION_GROUP_ID, element("notificationGroup").getAttribute("id"))
        assertEquals(SittellaStatusBarWidgetFactory().id, element("statusBarWidgetFactory").getAttribute("id"))
        assertEquals("Sittella", element("toolWindow").getAttribute("id"))
        val bundle = element("resource-bundle").textContent.replace('.', '/')
        assertTrue(resources.resolve("$bundle.properties").isFile)
        val dependencies = descriptor.getElementsByTagName("depends")
        for (i in 0 until dependencies.length) {
            val file = (dependencies.item(i) as Element).getAttribute("config-file")
            if (file.isNotEmpty()) assertTrue(file, resources.resolve("META-INF/$file").isFile)
        }
    }

    @Test
    fun settingsUseOnlySittellaStorage() {
        val state = AppSettingsState::class.java.getAnnotation(State::class.java)
        assertEquals(AppSettingsState::class.java.name, state.name)
        assertEquals(listOf("SittellaSettings.xml"), state.storages.map { it.value })
    }

    @Test
    fun bundledPageMatchesTheWebviewBridge() {
        val page = resources.resolve("webview/index.html").readText()
        assertTrue(page.contains("""id="sittella-chat""""))
        assertTrue(page.contains("""href="$SITTELLA_WEBVIEW_ORIGIN/dist/chat/style.css""""))
    }
}
