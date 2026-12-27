package dev.sittella.notifications

import com.intellij.openapi.application.ApplicationManager
import dev.sittella.ExtraInfoChangedNotifier
import dev.sittella.PluginState

fun notificationStartup() {
    ApplicationManager.getApplication()
        .messageBus
        .connect(PluginState.instance)
        .subscribe(ExtraInfoChangedNotifier.TOPIC, object : ExtraInfoChangedNotifier {
            override fun loginMessageChanged(newMsg: String?) {
                if (newMsg != null)
                    emitInfo(newMsg)
            }
            override fun inferenceMessageChanged(newMsg: String?) {
                if (newMsg != null)
                    emitInfo(newMsg)
            }
        })
    startup()
}
