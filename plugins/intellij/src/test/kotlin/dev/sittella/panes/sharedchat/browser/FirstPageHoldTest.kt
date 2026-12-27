package dev.sittella.panes.sharedchat.browser

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Assert.fail
import org.junit.Test

class FirstPageHoldTest {
    private val daemonGui = "http://127.0.0.1:8488/p/project-123/?sittella_ide_bus=1"
    private val loads = mutableListOf<String>()
    private var shown = 0
    private val hold = FirstPageHold { loads.add(it) }.also { it.whenRequested { shown++ } }

    @Test
    fun heldBundledPageLoadsOnlyOnRelease() {
        hold.hold()
        assertEquals(emptyList<String>(), loads)

        assertTrue(hold.release())
        assertFalse(hold.release())
        assertEquals(listOf(SITTELLA_BOOTSTRAP_URL), loads)
        assertEquals(1, shown)
    }

    @Test
    fun daemonGuiFirstTurnsALaterFallbackIntoANoOp() {
        hold.hold()
        hold.request(daemonGui)

        assertFalse(hold.release())
        assertEquals(listOf(daemonGui), loads)
        assertEquals(1, shown)
    }

    @Test
    fun fallbackFirstStillLetsTheDaemonGuiNavigate() {
        hold.hold()
        hold.release()
        hold.request(daemonGui)

        assertEquals(listOf(SITTELLA_BOOTSTRAP_URL, daemonGui), loads)
        assertEquals(1, shown)
    }

    @Test
    fun nothingIsHeldWithoutAHoldOrAfterAPageLoaded() {
        assertFalse(hold.release())
        hold.request(SITTELLA_BOOTSTRAP_URL)
        hold.hold()

        assertFalse(hold.held)
        assertFalse(hold.release())
        assertEquals(listOf(SITTELLA_BOOTSTRAP_URL), loads)
    }

    @Test
    fun aRejectedFirstLoadStillEndsTheLoadingIndicator() {
        var ended = 0
        val failing = FirstPageHold { throw IllegalStateException("browser disposed") }.also { it.whenRequested { ended++ } }
        failing.hold()

        try {
            failing.release()
            fail("the load failure must reach the caller")
        } catch (_: IllegalStateException) {
        }
        assertTrue(failing.requested)
        assertFalse(failing.held)
        assertEquals(1, ended)
    }

    @Test
    fun listenerRunsImmediatelyOnceAPageWasRequested() {
        hold.request(daemonGui)
        var late = 0
        hold.whenRequested { late++ }

        assertEquals(1, late)
    }

    @Test
    fun clearDropsTheHoldAndTheListener() {
        hold.hold()
        hold.clear()

        assertFalse(hold.release())
        hold.request(daemonGui)
        assertEquals(0, shown)
    }
}
