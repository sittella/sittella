package dev.sittella.lsp

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import java.nio.file.Files
import java.nio.file.Path
import java.util.Comparator

class SittellaPathRegistrarTest {

    // ----------------------------------------------------------------------------------------
    // Profile selection
    // ----------------------------------------------------------------------------------------

    @Test
    fun selectsZprofileForMacZsh() {
        val home = Path.of("/home/user")
        val kind = SittellaPathRegistrar.shellKind("/bin/zsh")
        val profile = SittellaPathRegistrar.unixProfileFile(home, "Mac OS X", kind)
        assertEquals(home.resolve(".zprofile"), profile)
    }

    @Test
    fun selectsBashProfileForMacBash() {
        val home = Path.of("/home/user")
        val kind = SittellaPathRegistrar.shellKind("/bin/bash")
        val profile = SittellaPathRegistrar.unixProfileFile(home, "Mac OS X", kind)
        assertEquals(home.resolve(".bash_profile"), profile)
    }

    @Test
    fun selectsZshrcForLinuxZsh() {
        val home = Path.of("/home/user")
        val kind = SittellaPathRegistrar.shellKind("/usr/bin/zsh")
        val profile = SittellaPathRegistrar.unixProfileFile(home, "Linux", kind)
        assertEquals(home.resolve(".zshrc"), profile)
    }

    @Test
    fun selectsBashrcForLinuxBash() {
        val home = Path.of("/home/user")
        val kind = SittellaPathRegistrar.shellKind("/bin/bash")
        val profile = SittellaPathRegistrar.unixProfileFile(home, "Linux", kind)
        assertEquals(home.resolve(".bashrc"), profile)
    }

    @Test
    fun selectsFishConfig() {
        val home = Path.of("/home/user")
        val kind = SittellaPathRegistrar.shellKind("/usr/bin/fish")
        val profile = SittellaPathRegistrar.unixProfileFile(home, "Linux", kind)
        assertEquals(home.resolve(".config").resolve("fish").resolve("config.fish"), profile)
    }

    @Test
    fun selectsFishConfigFromXdgHome() {
        val home = Path.of("/home/user")
        val xdgHome = home.resolve("custom-config")
        val kind = SittellaPathRegistrar.shellKind("/usr/bin/fish")
        val profile = SittellaPathRegistrar.unixProfileFile(home, "Linux", kind, xdgHome)
        assertEquals(xdgHome.resolve("fish").resolve("config.fish"), profile)
    }

    @Test
    fun fallsBackToProfileForUnknownShell() {
        val home = Path.of("/home/user")
        val kind = SittellaPathRegistrar.shellKind("/bin/tcsh")
        val profile = SittellaPathRegistrar.unixProfileFile(home, "Linux", kind)
        assertEquals(home.resolve(".profile"), profile)
    }

    // ----------------------------------------------------------------------------------------
    // Add / update / idempotence
    // ----------------------------------------------------------------------------------------

    @Test
    fun addsBlockWhenMissing() {
        withTempHome { home ->
            val result = SittellaPathRegistrar.register(home, "Linux", "/bin/bash")
            assertTrue(result is RegistrationResult.Changed)

            val content = Files.readString(home.resolve(".bashrc"))
            assertTrue(content.contains(SITTELLA_PATH_MARKER_BEGIN))
            assertTrue(content.contains(SITTELLA_PATH_MARKER_END))
            assertTrue(content.contains(".sittella"))
        }
    }

    @Test
    fun secondRegistrationIsNoOp() {
        withTempHome { home ->
            val first = SittellaPathRegistrar.register(home, "Linux", "/bin/bash")
            assertTrue(first is RegistrationResult.Changed)
            val afterFirst = Files.readString(home.resolve(".bashrc"))

            val second = SittellaPathRegistrar.register(home, "Linux", "/bin/bash")
            assertTrue(second is RegistrationResult.Unchanged)
            assertEquals(afterFirst, Files.readString(home.resolve(".bashrc")))
        }
    }

    @Test
    fun replacesStaleOwnedContent() {
        withTempHome { home ->
            val profile = home.resolve(".bashrc")
            Files.createDirectories(profile.parent)
            Files.writeString(
                profile,
                "# user content\n$SITTELLA_PATH_MARKER_BEGIN\nexport PATH=\"/old/path:\$PATH\"\n$SITTELLA_PATH_MARKER_END\n# tail\n"
            )

            val result = SittellaPathRegistrar.register(home, "Linux", "/bin/bash")
            assertTrue(result is RegistrationResult.Changed)

            val content = Files.readString(profile)
            assertTrue(content.contains("# user content"))
            assertTrue(content.contains("# tail"))
            assertFalse(content.contains("/old/path"))
            assertTrue(content.contains(".sittella"))
            // exactly one owned block remains
            assertEquals(1, content.split(SITTELLA_PATH_MARKER_BEGIN).size - 1)
            assertEquals(1, content.split(SITTELLA_PATH_MARKER_END).size - 1)
        }
    }

    @Test
    fun preservesUserContentWhenAppending() {
        withTempHome { home ->
            val profile = home.resolve(".bashrc")
            Files.createDirectories(profile.parent)
            Files.writeString(profile, "alias foo=bar\n")

            SittellaPathRegistrar.register(home, "Linux", "/bin/bash")

            val content = Files.readString(profile)
            assertTrue(content.contains("alias foo=bar"))
            assertTrue(content.contains(SITTELLA_PATH_MARKER_BEGIN))
        }
    }

    // ----------------------------------------------------------------------------------------
    // Malformed markers
    // ----------------------------------------------------------------------------------------

    @Test
    fun malformedMarkersReturnWarningAndDoNotTouchFile() {
        withTempHome { home ->
            val profile = home.resolve(".bashrc")
            Files.createDirectories(profile.parent)
            val original = "# user\n$SITTELLA_PATH_MARKER_BEGIN\nexport PATH=\"/x:\$PATH\"\n"
            Files.writeString(profile, original)

            val result = SittellaPathRegistrar.register(home, "Linux", "/bin/bash")
            assertTrue(result is RegistrationResult.Warning)
            assertEquals(original, Files.readString(profile))
        }
    }

    @Test
    fun extractOwnedBlockFlagsUnbalancedMarkers() {
        val onlyBegin = "$SITTELLA_PATH_MARKER_BEGIN\nline"
        assertTrue(SittellaPathRegistrar.extractOwnedBlock(onlyBegin)!!.malformed)

        val reversed = "$SITTELLA_PATH_MARKER_END\nline\n$SITTELLA_PATH_MARKER_BEGIN"
        assertTrue(SittellaPathRegistrar.extractOwnedBlock(reversed)!!.malformed)
    }

    // ----------------------------------------------------------------------------------------
    // Windows
    // ----------------------------------------------------------------------------------------

    @Test
    fun windowsSuccessReturnsChangedWithoutTouchingRegistry() {
        val runner = RecordingWindowsRunner(WindowsPathCommandResult(exitCode = 0, changed = true))
        val result = SittellaPathRegistrar.register(Path.of("C:\\Users\\me"), "Windows 11", null, runner)
        assertTrue(result is RegistrationResult.Changed)
        assertEquals(1, runner.calls.size)
        assertTrue(runner.calls.first().toString().endsWith("bin"))
    }

    @Test
    fun windowsAlreadyPresentReturnsUnchanged() {
        val runner = RecordingWindowsRunner(WindowsPathCommandResult(exitCode = 0, changed = false))
        val result = SittellaPathRegistrar.register(Path.of("C:\\Users\\me"), "Windows 11", null, runner)
        assertTrue(result is RegistrationResult.Unchanged)
    }

    @Test
    fun windowsFailureReturnsWarning() {
        val runner = RecordingWindowsRunner(WindowsPathCommandResult(exitCode = 1))
        val result = SittellaPathRegistrar.register(Path.of("C:\\Users\\me"), "Windows 11", null, runner)
        assertTrue(result is RegistrationResult.Warning)
    }

    @Test
    fun windowsRunnerExceptionIsCapturedAsWarning() {
        val runner = object : WindowsPathCommandRunner {
            override fun addToUserPath(binDir: Path): WindowsPathCommandResult = throw RuntimeException("boom")
        }
        val result = SittellaPathRegistrar.register(Path.of("C:\\Users\\me"), "Windows 11", null, runner)
        assertTrue(result is RegistrationResult.Warning)
    }

    @Test
    fun powerShellScriptIsCaseInsensitiveAndIdempotent() {
        val script = PowerShellWindowsPathCommandRunner.buildPowerShellScript()
        assertTrue(script.contains("-ieq"))
        assertTrue(script.contains("if (-not \$exists)"))
        assertTrue(script.contains("SetEnvironmentVariable"))
        assertTrue(script.contains("[Console]::In.ReadToEnd()"))
        assertTrue(script.contains("FromBase64String"))
        assertFalse(script.contains("C:\\Users"))
    }

    // ----------------------------------------------------------------------------------------
    // Helpers
    // ----------------------------------------------------------------------------------------

    private class RecordingWindowsRunner(private val result: WindowsPathCommandResult) : WindowsPathCommandRunner {
        val calls = mutableListOf<Path>()
        override fun addToUserPath(binDir: Path): WindowsPathCommandResult {
            calls.add(binDir)
            return result
        }
    }

    private fun withTempHome(block: (Path) -> Unit) {
        val home = Files.createTempDirectory("sittella-path-registrar")
        try {
            block(home)
        } finally {
            home.deleteRecursively()
        }
    }

    private fun Path.deleteRecursively() {
        if (!Files.exists(this)) return
        Files.walk(this).use { paths ->
            paths.sorted(Comparator.reverseOrder()).forEach { Files.deleteIfExists(it) }
        }
    }
}
