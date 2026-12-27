package dev.sittella.panes.sharedchat

import com.intellij.openapi.actionSystem.AnAction
import com.intellij.openapi.actionSystem.AnActionEvent
import com.intellij.openapi.components.service
import com.intellij.openapi.wm.ToolWindowManager
import dev.sittella.Resources
import dev.sittella.panes.SittellaToolboxPaneFactory
import dev.sittella.utils.getLastUsedProject

class ChatPaneInvokeAction: AnAction(Resources.Icons.LOGO_RED_16x16) {
    override fun actionPerformed(e: AnActionEvent) {
        actionPerformed()
    }

    fun actionPerformed() {
        val chat = ToolWindowManager.getInstance(getLastUsedProject()).getToolWindow("Sittella")
        chat?.activate {
            SittellaToolboxPaneFactory.focusChat()
        }
    }
}
