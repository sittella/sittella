package dev.sittella.listeners

import com.intellij.codeInsight.hint.HintManagerImpl.ActionToIgnore
import com.intellij.openapi.actionSystem.DataContext
import com.intellij.openapi.diagnostic.Logger
import com.intellij.openapi.editor.Caret
import com.intellij.openapi.editor.Editor
import com.intellij.openapi.editor.actionSystem.EditorAction
import com.intellij.openapi.editor.actionSystem.EditorWriteActionHandler
import dev.sittella.Resources
import dev.sittella.modes.ModeProvider

const val ACTION_ID_ = "Sittella.ApproveDiff"

fun isSittellaDiffActive(editor: Editor): Boolean =
    ModeProvider.findModeProvider(editor)?.modeInActiveState() == true

class TabPressedAction : EditorAction(ApproveDiffHandler()), ActionToIgnore {
    val ACTION_ID = ACTION_ID_

    init {
        this.templatePresentation.icon = Resources.Icons.LOGO_RED_16x16
    }

    class ApproveDiffHandler : EditorWriteActionHandler() {
        override fun executeWriteAction(editor: Editor, caret: Caret?, dataContext: DataContext) {
            Logger.getInstance(TabPressedAction::class.java).debug("executeWriteAction")
            ModeProvider.getOrCreateModeProvider(editor).onTabPressed(editor, caret, dataContext)
        }

        override fun isEnabledForCaret(
            editor: Editor,
            caret: Caret,
            dataContext: DataContext
        ): Boolean {
            return isSittellaDiffActive(editor)
        }
    }
}
