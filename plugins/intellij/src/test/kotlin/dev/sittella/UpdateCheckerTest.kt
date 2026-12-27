package dev.sittella

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class UpdateCheckerTest {
    private val response = """[{"id":1,"pluginId":2,"version":"8.10.0","pluginXmlId":"dev.sittella.plugin"},""" +
        """{"id":7,"pluginId":7,"version":"99.0.0","pluginXmlId":"other.plugin"}]"""

    @Test
    fun selectsOurPluginByXmlIdAndComparesVersionsNumerically() {
        assertEquals("8.10.0", newerCompatibleVersion(response, "dev.sittella.plugin", "8.9.0"))
    }

    @Test
    fun ignoresEqualOrOlderVersionsAndOtherPlugins() {
        assertNull(newerCompatibleVersion(response, "dev.sittella.plugin", "8.10.0"))
        assertNull(newerCompatibleVersion(response, "dev.sittella.plugin", "8.11.0"))
        assertNull(newerCompatibleVersion(response, "missing.plugin", "1.0.0"))
        assertNull(newerCompatibleVersion("[]", "dev.sittella.plugin", "8.9.0"))
    }
}
