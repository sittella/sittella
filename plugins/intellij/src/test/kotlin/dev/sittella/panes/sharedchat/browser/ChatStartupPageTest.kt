package dev.sittella.panes.sharedchat.browser

import dev.sittella.lsp.LSPBackendConnectionStatus
import dev.sittella.lsp.LSPConnectionIssue
import dev.sittella.lsp.LSPConnectionIssueCode
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class ChatStartupPageTest {
    private val daemonGui = "http://127.0.0.1:8488/p/project-123/?daemon_token=t"

    @Test
    fun onlyTheBundledOriginServesWebviewResources() {
        assertEquals("http://sittella/index.html", SITTELLA_BOOTSTRAP_URL)
        assertEquals("webview/index.html", bundledWebviewPath(SITTELLA_BOOTSTRAP_URL))
        assertEquals("webview/dist/chat/index.umd.cjs", bundledWebviewPath("http://sittella/dist/chat/index.umd.cjs"))
        assertEquals("webview/dist/chat/style.css", bundledWebviewPath("http://sittella/dist/chat/style.css"))
        for (url in listOf(daemonGui, "http://sittella.invalid/index.html", "https://sittella/index.html",
            "http://sittella:8080/index.html", "http://sittella/%2e%2e/other", "http://sittella/%")) {
            assertNull(url, bundledWebviewPath(url))
        }
    }

    @Test
    fun attachedEngineOpensDaemonGuiFirst() {
        assertEquals(StartupPage.DAEMON_GUI, startupPageFor(daemonGui, LSPBackendConnectionStatus.READY, null))
    }

    @Test
    fun onlyACleanAttachInFlightHoldsTheBundledPage() {
        val held = LSPBackendConnectionStatus.entries.filter { startupPageFor(null, it, null) == StartupPage.HOLD }

        assertEquals(listOf(LSPBackendConnectionStatus.CONNECTING, LSPBackendConnectionStatus.STARTING), held)
    }

    @Test
    fun installingFailedOrGuiLessEngineShowsBundledPageNow() {
        for (status in listOf(LSPBackendConnectionStatus.INSTALLING, LSPBackendConnectionStatus.FAILED, LSPBackendConnectionStatus.READY, null)) {
            assertEquals("status=$status", StartupPage.BOOTSTRAP, startupPageFor(null, status, null))
        }
    }

    @Test
    fun workspaceAndStartupIssuesShowBundledPageNow() {
        for (code in LSPConnectionIssueCode.entries) {
            val issue = LSPConnectionIssue(code)
            assertEquals("$code while starting", StartupPage.BOOTSTRAP, startupPageFor(null, LSPBackendConnectionStatus.STARTING, issue))
            assertEquals("$code while connecting", StartupPage.BOOTSTRAP, startupPageFor(null, LSPBackendConnectionStatus.CONNECTING, issue))
        }
    }

    @Test
    fun nonDaemonUrlsDoNotCountAsAProjectGui() {
        for (url in listOf(SITTELLA_BOOTSTRAP_URL, "http://example.com/p/x/", "http://127.0.0.1:8488/", "")) {
            assertEquals(url, StartupPage.HOLD, startupPageFor(url, LSPBackendConnectionStatus.CONNECTING, null))
        }
    }

    @Test
    fun rejectedDaemonGuiDocumentsFallBackWhileServerErrorsKeepRetrying() {
        for (status in listOf(400, 401, 404)) assertTrue("status=$status", isRejectedDaemonGuiDocument(daemonGui, status))
        for (status in listOf(200, 304, 503)) assertFalse("status=$status", isRejectedDaemonGuiDocument(daemonGui, status))
        assertFalse(isRejectedDaemonGuiDocument(SITTELLA_BOOTSTRAP_URL, 404))
        assertFalse(isRejectedDaemonGuiDocument(null, 404))
    }

    @Test
    fun holdIsBoundedToAFastAttach() {
        assertTrue(BOOTSTRAP_DEFERRAL_MS in 1L..5_000L)
    }
}
