package expo.modules.appexitreasons

import android.app.ActivityManager
import android.app.ApplicationExitInfo
import android.content.Context
import android.os.Build
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File

// Android records why each past process of this app ended. The phone shows "keeps stopping" without
// saying why; this lets the app show it. The crash stack itself is only kept by our own handler.
class AppExitReasonsModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("AppExitReasons")

    Function("installCrashRecorder") {
      val context = appContext.reactContext ?: return@Function false
      install(File(context.filesDir, CRASH_FILE))
      true
    }

    Function("lastCrash") {
      val context = appContext.reactContext ?: return@Function null
      val file = File(context.filesDir, CRASH_FILE)
      if (file.exists()) file.readText().take(MAX_STACK_CHARS) else null
    }

    Function("recentExits") { limit: Int ->
      val context = appContext.reactContext ?: return@Function emptyList<Map<String, Any?>>()
      if (Build.VERSION.SDK_INT < Build.VERSION_CODES.R) {
        return@Function emptyList<Map<String, Any?>>()
      }
      val manager = context.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
      manager.getHistoricalProcessExitReasons(context.packageName, 0, limit).map { info ->
        mapOf(
          "timestamp" to info.timestamp.toDouble(),
          "reason" to reasonName(info.reason),
          "description" to info.description,
          "importance" to info.importance,
          "status" to info.status
        )
      }
    }
  }

  companion object {
    private const val CRASH_FILE = "last-crash.txt"
    private const val MAX_STACK_CHARS = 8000
    @Volatile private var installed = false

    // Writes the stack, then hands over to the previous handler, so the crash itself is unchanged.
    private fun install(file: File) {
      if (installed) return
      installed = true
      val previous = Thread.getDefaultUncaughtExceptionHandler()
      Thread.setDefaultUncaughtExceptionHandler { thread, error ->
        try {
          val stack = android.util.Log.getStackTraceString(error)
          file.writeText("${System.currentTimeMillis()}\n${thread.name}\n$stack".take(MAX_STACK_CHARS))
        } catch (_: Throwable) {
        }
        previous?.uncaughtException(thread, error)
      }
    }

    private fun reasonName(reason: Int): String =
      if (Build.VERSION.SDK_INT < Build.VERSION_CODES.R) "unknown" else when (reason) {
        ApplicationExitInfo.REASON_ANR -> "anr"
        ApplicationExitInfo.REASON_CRASH -> "crash"
        ApplicationExitInfo.REASON_CRASH_NATIVE -> "native-crash"
        ApplicationExitInfo.REASON_DEPENDENCY_DIED -> "dependency-died"
        ApplicationExitInfo.REASON_EXCESSIVE_RESOURCE_USAGE -> "excessive-resource-usage"
        ApplicationExitInfo.REASON_EXIT_SELF -> "exit-self"
        ApplicationExitInfo.REASON_INITIALIZATION_FAILURE -> "initialization-failure"
        ApplicationExitInfo.REASON_LOW_MEMORY -> "low-memory"
        ApplicationExitInfo.REASON_OTHER -> "other"
        ApplicationExitInfo.REASON_PERMISSION_CHANGE -> "permission-change"
        ApplicationExitInfo.REASON_SIGNALED -> "signaled"
        ApplicationExitInfo.REASON_USER_REQUESTED -> "user-requested"
        ApplicationExitInfo.REASON_USER_STOPPED -> "user-stopped"
        else -> "reason-$reason"
      }
  }
}
