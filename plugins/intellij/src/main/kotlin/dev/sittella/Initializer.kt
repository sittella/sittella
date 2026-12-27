package dev.sittella

import com.intellij.ide.plugins.PluginInstaller
import com.intellij.openapi.Disposable
import com.intellij.openapi.application.ApplicationManager
import com.intellij.openapi.application.invokeLater
import com.intellij.openapi.diagnostic.Logger
import com.intellij.openapi.project.Project
import com.intellij.openapi.startup.ProjectActivity
import dev.sittella.acp.offerAirRepair
import dev.sittella.code_lens.CodeLensInlayService
import dev.sittella.lsp.LSPActiveDocNotifierService
import dev.sittella.lsp.LSPProcessHolder.Companion.initialize
import dev.sittella.notifications.BusNotificationClient
import dev.sittella.notifications.emitInfoWithDocLink
import dev.sittella.notifications.notificationStartup
import dev.sittella.panes.sharedchat.ChatPaneInvokeAction
import dev.sittella.settings.AppSettingsState
import dev.sittella.settings.settingsStartup
import dev.sittella.utils.JcefSupport
import dev.sittella.utils.ResourceCache
import java.util.concurrent.atomic.AtomicBoolean
import dev.sittella.lsp.LSPProcessHolder.Companion.getInstance as getLSPProcessHolder

class Initializer : ProjectActivity, Disposable {
    private val logger = Logger.getInstance("SittellaInitializer")

    override suspend fun execute(project: Project) {
        if (ApplicationManager.getApplication().isUnitTestMode) {
            return
        }
        val shouldInitialize = !initialized.getAndSet(true)
        if (shouldInitialize) {
            // Snapshot manifest before any user-invoked host package lifecycle operation.
            runCatching { dev.sittella.lsp.HostReleaseActivation.capture() }
                .onFailure { logger.warn("Native release activation identity unavailable") }
            JcefConfigurer.applyEarlyRemoteModeWorkaround()
            logger.info("Bin prefix = ${Resources.binPrefix}")
            initialize()
            if (AppSettingsState.instance.isFirstStart) {
                AppSettingsState.instance.isFirstStart = false
                invokeLater { ChatPaneInvokeAction().actionPerformed() }
            }
            settingsStartup()
            notificationStartup()
            UpdateChecker.instance

            checkJcefStatus()
            preWarmResources()
            ApplicationManager.getApplication().executeOnPooledThread { offerAirRepair(project) }
        }
        getLSPProcessHolder(project).ensureStartedIfNeeded("project-activity")
        project.getService(CodeLensInlayService::class.java).refreshAllEditors()
        project.getService(LSPActiveDocNotifierService::class.java)
        getLSPProcessHolder(project).ensureStartedIfNeeded("active-doc-notifier")
        project.getService(BusNotificationClient::class.java).start()
    }

    private fun preWarmResources() {
        if (!JcefSupport.isAvailable()) return
        ApplicationManager.getApplication().executeOnPooledThread {
            try {
                val resources = listOf(
                    "webview/index.html",
                    "webview/dist/chat/index.umd.cjs",
                    "webview/dist/chat/style.css"
                )
                resources.forEach { path ->
                    ResourceCache.getOrLoad(path) {
                        javaClass.classLoader.getResourceAsStream(path)
                    }
                }
                logger.info("Pre-warmed ${resources.size} resources for chat")
            } catch (e: Exception) {
                logger.debug("Resource pre-warming failed: ${e.message}")
            }
        }
    }

    private fun checkJcefStatus() {
        if (!JcefSupport.isAvailable()) {
            emitInfoWithDocLink(
                SittellaBundle.message("notifications.chatCanNotStartWarning"),
                "https://github.com/sittella/sittella/blob/main/plugins/intellij/README.md#chat-troubleshooting",
                false
            )
            return
        }
    }

    override fun dispose() {
    }
}

private val initialized = AtomicBoolean(false)
