package dev.sittella.acp

import com.intellij.openapi.application.ApplicationManager

/** Registered only by `sittella-air.xml`, so the service exists exactly when JetBrains Air is enabled. */
internal class AirPresence

internal fun isAirPresent(): Boolean =
    ApplicationManager.getApplication().getService(AirPresence::class.java) != null
