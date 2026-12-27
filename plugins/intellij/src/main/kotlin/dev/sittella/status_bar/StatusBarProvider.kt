package dev.sittella.status_bar

import com.intellij.openapi.Disposable
import com.intellij.openapi.project.Project
import com.intellij.openapi.util.Disposer
import com.intellij.openapi.wm.StatusBar
import com.intellij.openapi.wm.StatusBarWidget
import com.intellij.openapi.wm.StatusBarWidgetFactory
import dev.sittella.Resources
import org.jetbrains.annotations.Nullable

class SittellaStatusBarWidgetFactory : StatusBarWidgetFactory, Disposable {
    override fun getId(): String {
        return Resources.STATUS_BAR_ID
    }

    override fun getDisplayName(): String {
        return Resources.titleStr
    }

    override fun isAvailable(project: Project): Boolean {
        return true
    }

    @Nullable
    override fun createWidget(project: Project): StatusBarWidget {
        return SittellaStatusBarWidget(project)
    }

    override fun disposeWidget(widget: StatusBarWidget) {
        Disposer.dispose(widget)
    }

    override fun canBeEnabledOn(statusBar: StatusBar): Boolean {
        return true
    }

    override fun dispose() {}
}
