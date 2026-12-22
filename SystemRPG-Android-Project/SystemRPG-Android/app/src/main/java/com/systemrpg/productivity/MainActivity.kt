package com.systemrpg.productivity

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.app.AlarmManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.speech.tts.TextToSpeech
import android.speech.tts.Voice
import android.speech.tts.UtteranceProgressListener
import android.view.ViewGroup
import android.view.WindowManager
import android.webkit.JavascriptInterface
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.app.ActivityCompat
import androidx.core.app.NotificationCompat
import androidx.core.content.ContextCompat
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.updatePadding
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale

class MainActivity : ComponentActivity() {

    private lateinit var webView: WebView
    private var discipline: com.systemrpg.productivity.discipline.DisciplineBridge? = null
    private fun routeDiscipline() {
        val request = intent ?: return
        if (request.action !in listOf("com.systemrpg.DISCIPLINE", "com.systemrpg.FOCUS_PROTECTION") || !::webView.isInitialized || discipline == null) return
        val focus = request.action == "com.systemrpg.FOCUS_PROTECTION"
        val id = request.getStringExtra("rule") ?: ""
        val help = request.getBooleanExtra("help",false)
        request.action = null
        request.removeExtra("rule"); request.removeExtra("help")
        webView.evaluateJavascript(if (focus) "window.FocusProtection?.route(${JSONObject.quote(id)},$help)" else "window.HunterDiscipline?.openFromIntent(${JSONObject.quote(id)},$help)", null)
    }
    private var lastNotificationAccess: Boolean? = null
    private var lastExactAlarmAccess: Boolean? = null
    @Volatile private var notificationPermissionInFlight = false
    private val CHANNEL_ID = "system_rpg_alpha_channel"

    private var academyTts: TextToSpeech? = null
    @Volatile private var academyVoices: Map<String, Voice> = emptyMap()
    private fun academyVoiceEvent(error: Boolean = false) {
        runOnUiThread {
            if (!isDestroyed && ::webView.isInitialized) {
                webView.evaluateJavascript(if (error) "window.dispatchEvent(new Event('v89-voice-error'))" else "window.dispatchEvent(new Event('v89-voices-changed'))", null)
            }
        }
    }
    private fun initAcademyTts() {
        academyTts = TextToSpeech(this) { status ->
            fingerprintHapticHandler.post {
                if (isDestroyed || status != TextToSpeech.SUCCESS) return@post
                val engine = academyTts ?: return@post
                try {
                    val local = engine.voices.orEmpty().filter { !it.isNetworkConnectionRequired && !it.features.orEmpty().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED) }
                    academyVoices = listOf("en", "ja").mapNotNull { code ->
                        local.filter { it.locale.language == code }.maxByOrNull { it.quality }?.let { code to it }
                    }.toMap()
                    engine.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
                        override fun onStart(utteranceId: String?) {}
                        override fun onDone(utteranceId: String?) {}
                        @Deprecated("Deprecated in Java")
                        override fun onError(utteranceId: String?) { academyVoiceEvent(true) }
                    })
                } catch (_: Exception) { academyVoices = emptyMap() }
                academyVoiceEvent()
            }
        }
    }

    private var filePathCallback: ValueCallback<Array<Uri>>? = null
    private val fingerprintHapticHandler = Handler(Looper.getMainLooper())
    private var fingerprintScanTimeout: Runnable? = null
    private var fingerprintScanVibrator: Vibrator? = null

    private fun stopFingerprintScanHaptic() {
        fingerprintScanTimeout?.let { fingerprintHapticHandler.removeCallbacks(it) }
        fingerprintScanTimeout = null
        try { fingerprintScanVibrator?.cancel() } catch (_: Exception) {}
        fingerprintScanVibrator = null
    }

    private fun beginFingerprintScanHaptic() {
        stopFingerprintScanHaptic()
        try {
            val vibrator = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                (getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as VibratorManager).defaultVibrator
            } else {
                @Suppress("DEPRECATION")
                getSystemService(Context.VIBRATOR_SERVICE) as Vibrator
            }
            if (!vibrator.hasVibrator()) return
            fingerprintScanVibrator = vibrator
            // Short, closely spaced pulses for the duration of a touch; not a solid motor lock.
            val pattern = longArrayOf(0, 44, 48, 44, 64)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                vibrator.vibrate(VibrationEffect.createWaveform(pattern, 0))
            } else {
                @Suppress("DEPRECATION")
                vibrator.vibrate(pattern, 0)
            }
            // Fail-safe if the WebView never delivers pointer-up/cancel.
            val expire = Runnable { stopFingerprintScanHaptic() }
            fingerprintScanTimeout = expire
            fingerprintHapticHandler.postDelayed(expire, 2500L)
        } catch (_: Exception) { stopFingerprintScanHaptic() }
    }

    private val fileChooserLauncher = registerForActivityResult(
        ActivityResultContracts.StartActivityForResult()
    ) { result ->
        if (filePathCallback == null) return@registerForActivityResult

        var results: Array<Uri>? = null
        if (result.resultCode == Activity.RESULT_OK && result.data != null) {
            val dataString = result.data?.dataString
            val clipData = result.data?.clipData

            if (clipData != null) {
                results = Array(clipData.itemCount) { i ->
                    clipData.getItemAt(i).uri
                }
            } else if (dataString != null) {
                results = arrayOf(Uri.parse(dataString))
            }
        }

        filePathCallback?.onReceiveValue(results)
        filePathCallback = null
    }

    private val legacyBackup by lazy { LegacyBackup(applicationContext) }
    private val legacyFolderLauncher = registerForActivityResult(ActivityResultContracts.OpenDocumentTree()) { uri ->
        if(uri != null) try {
            contentResolver.takePersistableUriPermission(uri, Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION)
            legacyBackup.select(uri)
            webView.evaluateJavascript("window.v91BackupSelected?.()", null)
        } catch (_:Exception) { android.widget.Toast.makeText(this,"Backup folder unavailable",android.widget.Toast.LENGTH_LONG).show() }
    }
    private val restoreFolderLauncher=registerForActivityResult(ActivityResultContracts.OpenDocumentTree()) { uri ->
        if(uri==null){legacyBackup.endFolderRestore();webView.evaluateJavascript("window.v91RestoreFolderCancelled?.()",null)}
        else try {
            contentResolver.takePersistableUriPermission(uri,Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION)
            if(!legacyBackup.beginFolderRestore(uri))throw IllegalStateException("Backup not found")
            webView.evaluateJavascript("window.v91RestoreFolderSelected?.()",null)
        }catch(_:Exception){legacyBackup.endFolderRestore();webView.evaluateJavascript("window.v91RestoreFolderFailed?.()",null)}
    }
    private fun streakToast(lang: String, success: Boolean) {
        val message = NativeExportMessages.streak(lang, success)
        android.widget.Toast.makeText(this,message,android.widget.Toast.LENGTH_SHORT).show()
    }
    private var pendingV8ReportLang = "en"
    private var pendingV8Report: ByteArray? = null
    private val reportLauncher = registerForActivityResult(ActivityResultContracts.CreateDocument("image/png")) { uri ->
        val data = pendingV8Report
        pendingV8Report = null
        if (uri != null && data != null) {
            try {
                val stream = contentResolver.openOutputStream(uri) ?: throw java.io.IOException("No output stream")
                stream.use { it.write(data) }
                streakToast(pendingV8ReportLang,true)
            } catch (_: Exception) {
                streakToast(pendingV8ReportLang,false)
            }
        }
    }

    private var pendingV84Backup: java.io.File? = null
    private var pendingV84Lang: String = "id"
    private fun backupToast(lang: String, success: Boolean) {
        val message = NativeExportMessages.backup(lang, success)
        android.widget.Toast.makeText(this, message, if (success) android.widget.Toast.LENGTH_SHORT else android.widget.Toast.LENGTH_LONG).show()
    }
    private val backupLauncher = registerForActivityResult(ActivityResultContracts.CreateDocument("application/json")) { uri ->
        val data = pendingV84Backup
        pendingV84Backup = null
        if (uri != null && data != null) {
            try {
                val out = contentResolver.openOutputStream(uri, "w") ?: throw java.io.IOException("No output stream")
                out.use { dest -> data.inputStream().use { source -> source.copyTo(dest) } }
                backupToast(pendingV84Lang, true)
            } catch (_: Exception) { backupToast(pendingV84Lang, false) }
        }
        data?.delete()
    }

    private var pendingV86Csv: java.io.File? = null
    private var pendingV86Lang = "id"
    private fun csvToast(lang: String, success: Boolean) {
        val text = NativeExportMessages.csv(lang, success)
        android.widget.Toast.makeText(this, text, android.widget.Toast.LENGTH_SHORT).show()
    }
    private val csvLauncher = registerForActivityResult(ActivityResultContracts.CreateDocument("text/csv")) { uri ->
        val file = pendingV86Csv
        pendingV86Csv = null
        if (uri != null && file != null) {
            try {
                val stream = contentResolver.openOutputStream(uri, "w") ?: throw java.io.IOException("No output stream")
                stream.use { out -> file.inputStream().use { it.copyTo(out) } }
                csvToast(pendingV86Lang, true)
            } catch (_: Exception) { csvToast(pendingV86Lang, false) }
        }
        file?.delete()
    }

    @Volatile private var quickNotesRequested = false
    private val notesShortcutAction = "com.systemrpg.productivity.alpha.QUICK_NOTES"
    private var shortcutLanguage: String? = null
    private fun isNotesEntry(request: Intent?): Boolean = request?.action in setOf(notesShortcutAction, SystemNotesWidget.ACTION_OPEN, SystemNotesWidget.ACTION_NEW)

    private fun notesRoute(mode: String, id: String, noteId: String = "") = Intent(this, MainActivity::class.java).apply {
        action = notesShortcutAction
        data = Uri.parse("systemrpg-alpha://quick-notes/$id")
        flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP
        putExtra("notesMode", mode)
        if (mode == "note") putExtra("notesId", noteId)
    }

    private fun publishNotesShortcuts(lang: String) {
        if (Build.VERSION.SDK_INT < 25 || shortcutLanguage == lang) return
        try {
            val manager = getSystemService(android.content.pm.ShortcutManager::class.java) ?: return
            fun tr(i: String, e: String, j: String) = when(lang) { "id" -> i; "ja" -> j; else -> e }
            val entries = listOf("open" to "Hunter Notes", "new" to tr("Catatan baru", "New Note", "新規メモ"), "checklist" to tr("Checklist baru", "New Checklist", "新規チェックリスト"))
            val shortcuts = entries.mapIndexed { index, (mode, label) ->
                val id = "notes-$mode"
                android.content.pm.ShortcutInfo.Builder(this, id).setShortLabel(label).setRank(index)
                    .setIcon(android.graphics.drawable.Icon.createWithResource(this, R.drawable.ic_notes_shortcut))
                    .setIntent(notesRoute(mode, id)).build()
            }
            if (manager.addDynamicShortcuts(shortcuts)) shortcutLanguage = lang
        } catch (e: Exception) { android.util.Log.w("SystemRPG", "Notes shortcuts unavailable", e) }
    }

    inner class AndroidBridge {
        @JavascriptInterface fun skipNotesAwakeningAudio(): Boolean = quickNotesRequested || isNotesEntry(intent)
        @JavascriptInterface fun finishNotesShortcut() {
            runOnUiThread { if (quickNotesRequested) { quickNotesRequested = false; finishAndRemoveTask() } }
        }
        @JavascriptInterface fun pinNotesShortcut(mode: String, noteId: String): Boolean {
            if (Build.VERSION.SDK_INT < 26 || mode !in setOf("open", "new", "checklist", "note")) return false
            if (mode == "note" && !noteId.matches(Regex("n_[a-zA-Z0-9_-]{1,80}"))) return false
            val manager = getSystemService(android.content.pm.ShortcutManager::class.java) ?: return false
            if (!manager.isRequestPinShortcutSupported) return false
            val lang = WidgetHistory.language(this@MainActivity)
            fun tr(i: String, e: String, j: String) = when(lang) { "id" -> i; "ja" -> j; else -> e }
            val label = when(mode) { "open" -> "Hunter Notes"; "new" -> tr("Catatan baru", "New Note", "新規メモ"); "checklist" -> tr("Checklist baru", "New Checklist", "新規チェックリスト"); else -> tr("Catatan sematan", "Pinned Note", "固定メモ") }
            val id = if (mode == "note") "notes-$noteId" else "notes-$mode"
            val route = notesRoute(mode, id, noteId)
            runOnUiThread {
                try {
                    val info = android.content.pm.ShortcutInfo.Builder(this@MainActivity, id).setShortLabel(label).setIntent(route)
                        .setIcon(android.graphics.drawable.Icon.createWithResource(this@MainActivity, R.drawable.ic_notes_shortcut)).build()
                    if (!manager.requestPinShortcut(info, null)) android.widget.Toast.makeText(this@MainActivity, tr("Pintasan tidak tersedia", "Shortcut unavailable", "ショートカットを利用できません"), android.widget.Toast.LENGTH_SHORT).show()
                } catch (_: Exception) { android.widget.Toast.makeText(this@MainActivity, tr("Pintasan gagal", "Shortcut failed", "ショートカットの作成に失敗"), android.widget.Toast.LENGTH_SHORT).show() }
            }
            return true
        }

        @JavascriptInterface fun chooseExternalBackup(){runOnUiThread{try{legacyFolderLauncher.launch(null)}catch(_:Exception){android.widget.Toast.makeText(this@MainActivity,"Backup folder unavailable",android.widget.Toast.LENGTH_LONG).show()}}}
        @JavascriptInterface fun disableExternalBackup(){legacyBackup.disable()}
        @JavascriptInterface fun autoBackupEnabled():Boolean=legacyBackup.enabled()
        @JavascriptInterface fun backupFolderConfigured():Boolean=legacyBackup.configured()
        @JavascriptInterface fun enableExternalBackup():Boolean=legacyBackup.enable()
        @JavascriptInterface fun approveBackupReplacement():Boolean=legacyBackup.approveReplacement()
        @JavascriptInterface fun chooseRestoreBackupFolder(){runOnUiThread{try{legacyBackup.pauseForRestore();restoreFolderLauncher.launch(null)}catch(_:Exception){legacyBackup.endFolderRestore();webView.evaluateJavascript("window.v91RestoreFolderFailed?.()",null)}}}
        @JavascriptInterface fun folderRestoreChunk():String=try{legacyBackup.folderRestoreChunk()}catch(_:Exception){"!ERROR"}
        @JavascriptInterface fun endFolderRestore(){legacyBackup.endFolderRestore()}
        @JavascriptInterface fun externalBackupStatus():String=legacyBackup.status()
        @JavascriptInterface fun externalBackupDetails():String=legacyBackup.details()
        @JavascriptInterface fun queueExternalBackup(raw:String,force:Boolean):Boolean=legacyBackup.enqueue(raw,force)
        @JavascriptInterface fun pdfBackupInventory():String=try{legacyBackup.pdfInventory()}catch(_:Exception){""}
        @JavascriptInterface fun pdfBackupPrefix(key:String):String=java.security.MessageDigest.getInstance("SHA-256").digest(key.toByteArray(Charsets.UTF_8)).joinToString(""){"%02x".format(it.toInt() and 255)}
        @JavascriptInterface fun pdfBackupHas(key:String,size:Long):Boolean=try{legacyBackup.pdfHas(key,size)}catch(_:Exception){false}
        @JavascriptInterface fun pdfBackupBegin(key:String,size:Long):Boolean=try{legacyBackup.pdfBegin(key,size)}catch(_:Exception){false}
        @JavascriptInterface fun pdfBackupAppend(data:String):Boolean=try{legacyBackup.pdfAppend(data)}catch(_:Exception){false}
        @JavascriptInterface fun pdfBackupFinish(name:String):Boolean=try{legacyBackup.pdfFinish(name)}catch(_:Exception){false}
        @JavascriptInterface fun pdfBackupAbort(){legacyBackup.pdfAbort()}
        @JavascriptInterface fun pdfBackupReadBegin(key:String,size:Long):Boolean=try{legacyBackup.pdfReadBegin(key,size)}catch(_:Exception){false}
        @JavascriptInterface fun pdfBackupReadChunk():String=try{legacyBackup.pdfReadChunk()}catch(_:Exception){"!ERROR"}
        @JavascriptInterface fun pdfBackupReadClose(){legacyBackup.pdfReadClose()}


        @JavascriptInterface
        fun academyVoiceAvailable(language: String): Boolean = academyVoices.containsKey(language)

        @JavascriptInterface
        fun academySpeak(text: String, language: String): Boolean {
            val voice = academyVoices[language] ?: return false
            if (text.isBlank() || text.length > 300) return false
            runOnUiThread {
                val engine = academyTts
                if (engine == null || engine.setVoice(voice) != TextToSpeech.SUCCESS) { academyVoiceEvent(true); return@runOnUiThread }
                engine.setSpeechRate(0.85f)
                if (engine.speak(text, TextToSpeech.QUEUE_FLUSH, null, "academy-${System.nanoTime()}") != TextToSpeech.SUCCESS) academyVoiceEvent(true)
            }
            return true
        }

        @JavascriptInterface
        fun academyStopSpeech() { runOnUiThread { academyTts?.stop() } }

        @JavascriptInterface
        fun exportV86Csv(csv: String, filename: String, lang: String): Boolean {
            if (csv.isBlank()) return false
            var temp: java.io.File? = null
            return try {
                val file = java.io.File.createTempFile("system-rpg-treasury-", ".csv", cacheDir)
                temp = file
                file.writeText(csv, Charsets.UTF_8)
                runOnUiThread {
                    if (pendingV86Csv != null) { file.delete(); csvToast(lang, false); return@runOnUiThread }
                    pendingV86Csv = file
                    pendingV86Lang = lang
                    try { csvLauncher.launch(("Alpha_"+filename).replace(Regex("[^a-zA-Z0-9_.-]"), "_").take(100)) }
                    catch (_: Exception) { pendingV86Csv = null; file.delete(); csvToast(lang, false) }
                }
                true
            } catch (_: Exception) { temp?.delete(); false }
        }

        @JavascriptInterface
        fun exportV84Backup(json: String, filename: String, lang: String): Boolean {
            if (json.isBlank()) return false
            var temp: java.io.File? = null
            return try {
                val file = java.io.File.createTempFile("system-rpg-export-", ".json", cacheDir)
                temp = file
                file.writeText(json, Charsets.UTF_8)
                runOnUiThread {
                    if (pendingV84Backup != null) { file.delete(); backupToast(lang, false); return@runOnUiThread }
                    pendingV84Backup = file
                    pendingV84Lang = lang
                    try { backupLauncher.launch(("Alpha_"+filename).replace(Regex("[^a-zA-Z0-9_.-]"), "_").take(100)) }
                    catch (_: Exception) { pendingV84Backup = null; file.delete(); backupToast(lang, false) }
                }
                true
            } catch (_: Exception) { temp?.delete(); false }
        }

        @JavascriptInterface
        fun shareV3501Report(base64: String, filename: String, lang: String): Boolean {
            if (base64.isEmpty() || base64.length > 12_000_000) return false
            return try {
                val bytes = android.util.Base64.decode(base64, android.util.Base64.DEFAULT)
                val dir = java.io.File(cacheDir, "streak-share")
                if (!dir.exists() && !dir.mkdirs()) return false
                val cutoff = System.currentTimeMillis() - 24L * 60 * 60 * 1000
                dir.listFiles()?.filter { it.isFile && it.lastModified() < cutoff }?.forEach { it.delete() }
                val safe = filename.replace(Regex("[^a-zA-Z0-9_.-]"), "_").take(80).removeSuffix(".png")
                val file = java.io.File.createTempFile("streak-", "-$safe.png", dir)
                try {
                    file.writeBytes(bytes)
                    val uri = androidx.core.content.FileProvider.getUriForFile(this@MainActivity, "$packageName.streakfiles", file)
                    runOnUiThread {
                        try {
                            val send = Intent(Intent.ACTION_SEND).apply {
                                type = "image/png"
                                putExtra(Intent.EXTRA_STREAM, uri)
                                clipData = android.content.ClipData.newRawUri("SYSTEM RPG", uri)
                                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                            }
                            startActivity(Intent.createChooser(send, when(lang){"id" -> "Bagikan kartu streak"; "ja" -> "ストリークカードを共有"; else -> "Share streak card"}))
                        } catch (_: Exception) { file.delete(); streakToast(lang, false) }
                    }
                    true
                } catch (_: Exception) { file.delete(); false }
            } catch (_: Exception) { false }
        }

        @JavascriptInterface
        fun saveV8Report(base64: String, filename: String) { saveV3501Report(base64, filename, "en") }

        @JavascriptInterface
        fun saveV3501Report(base64: String, filename: String, lang: String): Boolean {
            if (base64.isEmpty() || base64.length > 12_000_000) return false
            val bytes = try { android.util.Base64.decode(base64, android.util.Base64.DEFAULT) } catch (_: Exception) { return false }
            runOnUiThread {
                if (pendingV8Report != null) { streakToast(lang, false); return@runOnUiThread }
                try {
                    val name=filename.replace(Regex("[^a-zA-Z0-9_.-]"), "_").take(80)
                    if(Build.VERSION.SDK_INT>=29){
                        val values=android.content.ContentValues().apply{
                            put(android.provider.MediaStore.MediaColumns.DISPLAY_NAME,name)
                            put(android.provider.MediaStore.MediaColumns.MIME_TYPE,"image/png")
                            put(android.provider.MediaStore.MediaColumns.RELATIVE_PATH,"Pictures/SYSTEM RPG Alpha")
                            put(android.provider.MediaStore.MediaColumns.IS_PENDING,1)
                        }
                        val uri=contentResolver.insert(android.provider.MediaStore.Images.Media.EXTERNAL_CONTENT_URI,values)?:error("Gallery unavailable")
                        try{(contentResolver.openOutputStream(uri)?:error("output")).use{it.write(bytes)};contentResolver.update(uri,android.content.ContentValues().apply{put(android.provider.MediaStore.MediaColumns.IS_PENDING,0)},null,null);streakToast(lang,true)}catch(e:Exception){contentResolver.delete(uri,null,null);throw e}
                    }else{pendingV8Report=bytes;pendingV8ReportLang=lang;reportLauncher.launch(name)}
                } catch (_: Exception) { pendingV8Report=null;streakToast(lang,false) }
            }
            return true
        }

        @JavascriptInterface
        fun setKeepScreenOn(enable: Boolean) {
            runOnUiThread {
                if (enable) {
                    window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
                } else {
                    window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
                }
            }
        }

        @JavascriptInterface
        fun requestNotificationPermission(): Boolean {
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) return false
            val history = getSharedPreferences("SystemRpgNotificationPermission", Context.MODE_PRIVATE)
            synchronized(history) {
                if (notificationPermissionInFlight) return true
                if (history.getBoolean("requested", false)) return false
                if (ContextCompat.checkSelfPermission(this@MainActivity, Manifest.permission.POST_NOTIFICATIONS) ==
                    PackageManager.PERMISSION_GRANTED ||
                    ActivityCompat.shouldShowRequestPermissionRationale(this@MainActivity, Manifest.permission.POST_NOTIFICATIONS)) {
                    history.edit().putBoolean("requested", true).apply()
                    return false
                }
                if (!history.edit().putBoolean("requested", true).commit()) return false
                notificationPermissionInFlight = true
            }
            runOnUiThread {
                if (isFinishing || isDestroyed) {
                    notificationPermissionInFlight = false
                    history.edit().remove("requested").apply()
                    return@runOnUiThread
                }
                try {
                    ActivityCompat.requestPermissions(this@MainActivity, arrayOf(Manifest.permission.POST_NOTIFICATIONS), 101)
                } catch (_: Exception) {
                    notificationPermissionInFlight = false
                    history.edit().remove("requested").apply()
                    notifyWebPermissionResult()
                }
            }
            return true
        }

        @JavascriptInterface
        fun initialExactAlarmOffered(): Boolean = getSharedPreferences("SystemRpgNotificationPermission", Context.MODE_PRIVATE).getBoolean("rc2ExactOffered", false)

        @JavascriptInterface
        fun offerInitialExactAlarm(language: String): Boolean {
            if (Build.VERSION.SDK_INT < 31) return false
            if (getSystemService(AlarmManager::class.java)?.canScheduleExactAlarms() == true) return false
            if (notificationPermissionInFlight) return false
            // Runtime permission is authoritative immediately after its callback on API 33+.
            val canNotify = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                ContextCompat.checkSelfPermission(this@MainActivity, Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED
            } else getSystemService(NotificationManager::class.java)?.areNotificationsEnabled() == true
            if (!canNotify) return false
            val history = getSharedPreferences("SystemRpgNotificationPermission", Context.MODE_PRIVATE)
            synchronized(history) {
                if (history.getBoolean("rc2ExactOffered", false)) return false
                if (!history.edit().putBoolean("rc2ExactOffered", true).commit()) return false
            }
            runOnUiThread {
                if (isFinishing || isDestroyed) {
                    history.edit().remove("rc2ExactOffered").apply()
                    notifyWebExactAlarmResult()
                    return@runOnUiThread
                }
                if (getSystemService(AlarmManager::class.java)?.canScheduleExactAlarms() == true) {
                    notifyWebExactAlarmResult()
                    return@runOnUiThread
                }
                val words = when (language) {
                    "id" -> arrayOf("Alarm & pengingat", "Aktifkan izin di halaman System RPG berikutnya agar pengingat dan Dungeon tepat waktu. Setelah itu, tekan Kembali.", "Lanjut", "Nanti")
                    "ja" -> arrayOf("アラームとリマインダー", "次のSystem RPG設定で許可すると通知を定刻に受け取れます。設定後は戻るボタンを押してください。", "続ける", "後で")
                    else -> arrayOf("Alarms & reminders", "Enable access on the next System RPG settings screen for timely reminders and Dungeon alerts. Then press Back.", "Continue", "Later")
                }
                try {
                    android.app.AlertDialog.Builder(this@MainActivity).setTitle(words[0]).setMessage(words[1])
                        .setPositiveButton(words[2]) { _, _ ->
                            try {
                                initialExactAlarmLauncher.launch(Intent(android.provider.Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, Uri.parse("package:$packageName")))
                            } catch (_: Exception) { notifyWebExactAlarmResult() }
                        }
                        .setNegativeButton(words[3]) { _, _ -> notifyWebExactAlarmResult() }
                        .setOnCancelListener { notifyWebExactAlarmResult() }.show()
                } catch (_: Exception) {
                    history.edit().remove("rc2ExactOffered").apply()
                    notifyWebExactAlarmResult()
                }
            }
            return true
        }

        @JavascriptInterface
        fun notificationAccessIssue(): String {
            if (Build.VERSION.SDK_INT >= 24 && getSystemService(NotificationManager::class.java)?.areNotificationsEnabled() != true) return "notifications"
            if (Build.VERSION.SDK_INT >= 31 && getSystemService(AlarmManager::class.java)?.canScheduleExactAlarms() != true) return "exact"
            return ""
        }

        @JavascriptInterface
        fun openNotificationAccessSettings(issue: String) {
            runOnUiThread {
                val packageUri = android.net.Uri.parse("package:$packageName")
                val settings = when {
                    issue == "exact" && Build.VERSION.SDK_INT >= 31 -> Intent(android.provider.Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, packageUri)
                    Build.VERSION.SDK_INT >= 26 -> Intent(android.provider.Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(android.provider.Settings.EXTRA_APP_PACKAGE, packageName)
                    else -> Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS, packageUri)
                }
                try { startActivity(settings) } catch (_: Exception) { }
            }
        }

        @JavascriptInterface
        fun showNotification(title: String, body: String) {
            runOnUiThread {
                fireTopScreenNotification(title, body)
            }
        }

        @JavascriptInterface
        fun scheduleDailyReminders(timesJson: String, pendingCount: Int, playerName: String) {
            getSharedPreferences("SystemRpgReminderPrefs", Context.MODE_PRIVATE).edit()
                .putBoolean("enabled", true)
                .putString("timesJson", timesJson)
                .putInt("pendingCount", pendingCount)
                .putString("playerName", playerName)
                .apply()

            scheduleExactAlarmsFromPrefs(this@MainActivity)
        }

        // Jembatan yang diperbarui untuk menangkap streak & thresholdPct secara dinamis dari HTML
        @JavascriptInterface
        fun scheduleDailyRemindersFull(payloadJson: String) {
            try {
                val obj = JSONObject(payloadJson)
                val timesObj = obj.optJSONObject("times")
                val pendingCount = obj.optInt("pendingCount", 0)
                val doneCount = obj.optInt("doneCount", 0)
                val totalCount = obj.optInt("totalCount", 0)
                val pct = obj.optInt("pct", 0)
               val thresholdPct = obj.optInt("thresholdPct", 70)
                val playerName = obj.optString("playerName", "Hunter")
                val language = obj.optString("language", "id")
                
                // Ambil streak yang dikirimkan dari JavaScript (jika tidak ada, fallback ke SharedPreferences)
                val widgetPrefs = getSharedPreferences("SystemRpgWidgetPrefs", Context.MODE_PRIVATE)
                val streak = obj.optInt("streak", widgetPrefs.getInt("streak", 0))

                val todayStr = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date())

                val remPrefs = getSharedPreferences("SystemRpgReminderPrefs", Context.MODE_PRIVATE)
                val editor = remPrefs.edit()
                    .putBoolean("enabled", true)
                    .putInt("pendingCount", pendingCount)
                    .putInt("doneCount", doneCount)
                    .putInt("totalCount", totalCount)
                    .putString("progressDate", todayStr)
                    .putInt("pct", pct)
                    .putInt("dailyPct", pct)
                    .putInt("thresholdPct", thresholdPct)
                    .putString("playerName", playerName)
                    .putString("language", language)

                if (timesObj != null) {
                    editor.putString("timesJson", timesObj.toString())
                }
                editor.apply()
                scheduleExactAlarmsFromPrefs(this@MainActivity)

                // Simpan streak, dailyPct, dan target dinamis (dailyTargetPct) ke WidgetPrefs
                val weekHistory = WidgetHistory.current(widgetPrefs, todayStr)
                widgetPrefs.edit()
                    .putInt("streak", streak)
                    .putInt("dailyPct", pct)
                    .putInt("dailyTargetPct", thresholdPct)
                    .putString("weekHistory", weekHistory)
                    .putString("weekHistoryDate", todayStr)
                    .putString("lastUpdatedDate", todayStr)
                    .apply()

                refreshAllAppWidgets(this@MainActivity)
            } catch (_: Exception) {
            }
        }

        @JavascriptInterface
        fun cancelDailyReminders() {
            getSharedPreferences("SystemRpgReminderPrefs", Context.MODE_PRIVATE).edit()
                .putBoolean("enabled", false)
                .apply()

            try {
                val alarmManager = getSystemService(Context.ALARM_SERVICE) as AlarmManager
                for (reqCode in listOf(1001, 1002, 1003, 1004, 1005)) {
                    val intent = Intent(this@MainActivity, ReminderReceiver::class.java)
                    val pendingIntent = PendingIntent.getBroadcast(
                        this@MainActivity,
                        reqCode,
                        intent,
                        PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                    )
                    alarmManager.cancel(pendingIntent)
                }
            } catch (_: Exception) {
            }
        }

        // Fitur Haptic Feedback (Getaran Fisik HP)
        @JavascriptInterface
        fun vibrate(durationMs: Long) {
            triggerVibration(durationMs.coerceIn(10L, 2000L), null)
        }

        @JavascriptInterface
        fun startFingerprintScanning() {
            runOnUiThread { beginFingerprintScanHaptic() }
        }

        @JavascriptInterface
        fun stopFingerprintScanning() {
            runOnUiThread { stopFingerprintScanHaptic() }
        }

        @JavascriptInterface
        fun hapticFeedback(type: String) {
            when (type.lowercase(Locale.ROOT)) {
                "quest", "check", "tap" -> triggerVibration(35L, null)
                "fingerprint-touch" -> triggerVibration(90L, null)
                "fingerprint-scan" -> triggerVibration(48L, null)
                "complete", "claim" -> triggerVibration(0L, longArrayOf(0, 45, 50, 75))
                "levelup", "rankup" -> triggerVibration(0L, longArrayOf(0, 60, 50, 90, 60, 160))
                "damage", "penalty", "error" -> triggerVibration(0L, longArrayOf(0, 120, 60, 120))
                else -> triggerVibration(35L, null)
            }
        }

      @JavascriptInterface
        fun setAppLanguage(lang: String) {
            getSharedPreferences("SystemRpgReminderPrefs", Context.MODE_PRIVATE).edit()
                .putString("language", lang)
                .apply()
            if (lang in setOf("id", "en", "ja")) {
                val prefs = getSharedPreferences(SystemStreakWidget.PREFS_NAME, Context.MODE_PRIVATE)
                val changed = prefs.getString("uiLanguage", null) != lang
                if (changed) prefs.edit().putString("uiLanguage", lang).apply()
                runOnUiThread { publishNotesShortcuts(lang) }
                if (changed) refreshAllAppWidgets(this@MainActivity)
            }
        }

        // Full state remains a single durable transaction even after WebView's quota is reached.
        private fun stateBackupFile() = android.util.AtomicFile(java.io.File(filesDir, "system_rpg_autobackup.json"))

        private fun writeStateFile(file: android.util.AtomicFile, jsonStr: String): Boolean {
            if (jsonStr.isBlank()) return false
            var stream: java.io.FileOutputStream? = null
            return try {
                val out = file.startWrite()
                stream = out
                out.write(jsonStr.toByteArray(Charsets.UTF_8))
                file.finishWrite(out)
                true
            } catch (_: Exception) {
                stream?.let { try { file.failWrite(it) } catch (_: Exception) {} }
                false
            }
        }

        @JavascriptInterface
        fun saveLargeState(jsonStr: String): Boolean = writeStateFile(stateBackupFile(), jsonStr)

        private fun slotFile(index: Int) = android.util.AtomicFile(java.io.File(filesDir, "system_rpg_manual_slot_${index}.json"))
        @JavascriptInterface
        fun saveV84Slot(index: Int, jsonStr: String): Boolean = index in 1..3 && writeStateFile(slotFile(index), jsonStr)
        @JavascriptInterface
        fun deleteV871Slot(index: Int): Boolean {
            if (index !in 1..3) return false
            return try {
                val file = slotFile(index)
                file.delete()
                val base = file.baseFile
                !base.exists() && !java.io.File(base.path + ".bak").exists() && !java.io.File(base.path + ".new").exists()
            } catch (_: Exception) { false }
        }
        @JavascriptInterface
        fun loadV84Slot(index: Int): String {
            if (index !in 1..3) return ""
            return try { String(slotFile(index).readFully(), Charsets.UTF_8) } catch (_: Exception) { "" }
        }

        @JavascriptInterface
        fun loadLargeState(): String = try {
            String(stateBackupFile().readFully(), Charsets.UTF_8)
        } catch (_: Exception) { "" }

        @JavascriptInterface
        fun saveAutoBackup(jsonStr: String) {
            if (!saveLargeState(jsonStr)) return
            try {
                getSharedPreferences("SystemRpgAutoBackupPrefs", Context.MODE_PRIVATE).edit()
                    .putString("backupJson", jsonStr)
                    .putLong("updatedAt", System.currentTimeMillis()).apply()
            } catch (_: Exception) {}
        }

        @JavascriptInterface
        fun loadAutoBackup(): String {
            val full = loadLargeState()
            if (full.isNotBlank()) return full
            return try {
                getSharedPreferences("SystemRpgAutoBackupPrefs", Context.MODE_PRIVATE)
                    .getString("backupJson", "") ?: ""
            } catch (_: Exception) { "" }
        }

        @JavascriptInterface
        fun updateQuestWidgetV96(snapshot: String): Boolean { val ok=SystemQuestWidget.put(this@MainActivity, snapshot); if(ok) SystemNotesWidget.updateAllWidgets(this@MainActivity); return ok }

        @JavascriptInterface
        fun updateWidgetData(streak: Int, rank: String, level: Int, hp: Int, maxHp: Int, dailyPct: Int) {
            val weekHistory = computeWeekHistory(streak, dailyPct)
            saveAndRefreshWidget(streak, rank, level, hp, maxHp, dailyPct, weekHistory)
        }

        @JavascriptInterface
        fun updateWidgetDataWithHistory(
            streak: Int,
            rank: String,
            level: Int,
            hp: Int,
            maxHp: Int,
            dailyPct: Int,
            weekHistory: String
        ) {
            val cleanHistory = if (weekHistory.matches(Regex("[0-4]{7}"))) weekHistory else computeWeekHistory(streak, dailyPct)
            saveAndRefreshWidget(streak, rank, level, hp, maxHp, dailyPct, cleanHistory)
        }

        @JavascriptInterface fun updateGrowthWidgetStats(raw: String, refresh: Boolean) {
            if (raw.length > 4096) return
            runCatching {
                val json = JSONObject(raw)
                if (!json.optString("date").matches(Regex("[0-9]{4}-[0-9]{2}-[0-9]{2}"))) return
                val prefs = getSharedPreferences(SystemStreakWidget.PREFS_NAME, Context.MODE_PRIVATE)
                if (prefs.getString("r369Stats", "") == raw) return
                prefs.edit().putString("r369Stats", raw).apply()
                if (refresh) GrowthStatsWidgets.updateAll(this@MainActivity)
            }
        }

        @JavascriptInterface fun updateWidgetDataRolling(streak: Int, rank: String, level: Int, hp: Int, maxHp: Int, dailyPct: Int, week: String, rolling: String) {
            val today = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date())
            if (rolling.matches(Regex("[0-4]{7}"))) getSharedPreferences("SystemRpgWidgetPrefs", Context.MODE_PRIVATE).edit()
                .putString("rollingHistory", rolling).putString("rollingHistoryDate", today).apply()
            updateWidgetDataWithHistory(streak, rank, level, hp, maxHp, dailyPct, week)
        }

        private fun saveAndRefreshWidget(
            streak: Int,
            rank: String,
            level: Int,
            hp: Int,
            maxHp: Int,
            dailyPct: Int,
            weekHistory: String
        ) {
            val todayStr = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date())
           val remTarget = getSharedPreferences("SystemRpgReminderPrefs", Context.MODE_PRIVATE)
                .getInt("thresholdPct", 70)
            val prefs = getSharedPreferences("SystemRpgWidgetPrefs", Context.MODE_PRIVATE)
            prefs.edit()
                .putInt("streak", streak)
                .putString("rank", rank)
                .putInt("level", level)
                .putInt("hp", hp)
                .putInt("maxHp", maxHp)
                .putInt("dailyPct", dailyPct)
                .putInt("dailyTargetPct", remTarget)
                .putString("weekHistory", weekHistory)
                .putString("weekHistoryDate", todayStr)
                .putString("lastUpdatedDate", todayStr)
                .apply()

            // Sinkronkan juga dailyPct ke ReminderPrefs
            getSharedPreferences("SystemRpgReminderPrefs", Context.MODE_PRIVATE).edit()
                .putInt("pct", dailyPct)
                .putInt("dailyPct", dailyPct)
                .apply()

            refreshAllAppWidgets(this@MainActivity)
        }

        private fun computeWeekHistory(streak: Int, dailyPct: Int): String {
            val prefs=getSharedPreferences("SystemRpgWidgetPrefs", Context.MODE_PRIVATE)
            return WidgetHistory.current(prefs, SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date()))
        }
        @JavascriptInterface fun setWidgetTheme(theme: String, mode: String) {
            val prefs=getSharedPreferences("SystemRpgWidgetPrefs", Context.MODE_PRIVATE)
            val safeTheme = theme.take(20)
            val safeMode = if(mode == "light") "light" else "dark"
            if (prefs.getString("theme", "cyber") == safeTheme && prefs.getString("mode", "dark") == safeMode) return
            prefs.edit().putString("theme",safeTheme).putString("mode",safeMode).apply()
            SystemNotesWidget.updateAllWidgets(this@MainActivity)
            SystemStreakWidget.updateAllWidgets(this@MainActivity)
            SystemMiniStatsWidget.updateAllWidgets(this@MainActivity)
            GrowthStatsWidgets.updateAll(this@MainActivity)
            SystemQuestWidget.updateAllWidgets(this@MainActivity)
        }

    }

    private fun triggerVibration(durationMs: Long, pattern: LongArray?) {
        try {
            val vibrator = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                val vm = getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as VibratorManager
                vm.defaultVibrator
            } else {
                @Suppress("DEPRECATION")
                getSystemService(Context.VIBRATOR_SERVICE) as Vibrator
            }

            if (!vibrator.hasVibrator()) return

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                if (pattern != null) {
                    vibrator.vibrate(VibrationEffect.createWaveform(pattern, -1))
                } else {
                    vibrator.vibrate(VibrationEffect.createOneShot(durationMs, VibrationEffect.DEFAULT_AMPLITUDE))
                }
            } else {
                @Suppress("DEPRECATION")
                if (pattern != null) {
                    vibrator.vibrate(pattern, -1)
                } else {
                    vibrator.vibrate(durationMs)
                }
            }
        } catch (_: Exception) {
        }
    }

    private fun createHighPriorityNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                "SYSTEM RPG · Daily Quest",
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "SYSTEM RPG Daily Quest reminders"
                enableVibration(true)
                enableLights(true)
            }
            val manager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            manager.createNotificationChannel(channel)
        }
    }

    override fun onRequestPermissionsResult(requestCode: Int, permissions: Array<String>, grantResults: IntArray) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode != 101) return
        notificationPermissionInFlight = false
        if (grantResults.isEmpty()) {
            getSharedPreferences("SystemRpgNotificationPermission", Context.MODE_PRIVATE)
                .edit().remove("requested").apply()
        }
        refreshNotificationSchedules()
        notifyWebPermissionResult()
    }

    private val initialExactAlarmLauncher = registerForActivityResult(ActivityResultContracts.StartActivityForResult()) {
        notifyWebExactAlarmResult()
    }

    private fun notifyWebExactAlarmResult() {
        if (isDestroyed) return
        refreshNotificationSchedules()
        if (::webView.isInitialized) webView.evaluateJavascript("window.onSystemExactAlarmPermissionResult?.()", null)
    }

    private fun notifyWebPermissionResult() {
        if (::webView.isInitialized) webView.evaluateJavascript("window.onSystemNotificationPermissionResult?.()", null)
    }

    override fun onResume() {
        super.onResume()
        discipline?.onResume()
        try { com.systemrpg.productivity.discipline.SealService.ensureRunning(this) } catch (_: Exception) { }
        FocusNotification.activityForeground = true
        try { FocusNotification.dueIfOverdue(this) } catch (e: Exception) { android.util.Log.w("SystemRPGFocus", "Resume deadline check failed", e) }
        if (::webView.isInitialized) {
            webView.onResume()
            webView.evaluateJavascript("window.rpgFingerprintLifecycle?.(true,true);window.R3Surfaces?.resume?.()", null)
            if (!isNotesEntry(intent) && !quickNotesRequested && !notificationPermissionInFlight) {
                webView.evaluateJavascript("window.onSystemAlertAccessResumed?.()", null)
            }
            webView.post {
                if (!isFinishing && !isDestroyed) {
                    webView.requestLayout()
                    webView.invalidate()
                }
            }
        }
        refreshNotificationSchedules()
    }

    private fun refreshNotificationSchedules() {
        val alertAccess = if (Build.VERSION.SDK_INT >= 24) {
            getSystemService(NotificationManager::class.java)?.areNotificationsEnabled() == true
        } else true
        val exactAccess = if (Build.VERSION.SDK_INT >= 31) {
            getSystemService(AlarmManager::class.java)?.canScheduleExactAlarms() == true
        } else true
        val recoveredAccess = alertAccess && (lastNotificationAccess != true || lastExactAlarmAccess != true && exactAccess)
        lastNotificationAccess = alertAccess
        lastExactAlarmAccess = exactAccess
        if (!recoveredAccess) return
        scheduleExactAlarmsFromPrefs(this)
        try { FocusNotification.recover(this, fromBoot = false) } catch (_: Exception) { }
    }

    override fun onPause() {
        FocusNotification.activityForeground = false
        try { FocusNotification.dueIfOverdue(this) } catch (e: Exception) { android.util.Log.w("SystemRPGFocus", "Pause deadline check failed", e) }
        if (::webView.isInitialized) webView.evaluateJavascript("window.rpgFingerprintLifecycle?.(false,true)",null)
        academyTts?.stop()
        stopFingerprintScanHaptic()
        super.onPause()
    }

    override fun onDestroy() {
        discipline?.close()
        discipline = null
        FocusNotification.activityForeground = false
        academyVoices = emptyMap()
        academyTts?.stop()
        academyTts?.shutdown()
        academyTts = null
        stopFingerprintScanHaptic()
        if (::webView.isInitialized) {
            webView.evaluateJavascript("window.rpgFingerprintLifecycle?.(false,true)",null)
            (webView.parent as? android.view.ViewGroup)?.removeView(webView)
            webView.destroy()
        }
        super.onDestroy()
    }

    private fun fireTopScreenNotification(title: String, body: String) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
            ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS)
            != PackageManager.PERMISSION_GRANTED
        ) {
            return
        }

        val launchIntent = Intent(this, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP
        }
        val contentIntent = PendingIntent.getActivity(
            this,
            0,
            launchIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val manager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        val notification = NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_r339_notification)
            .setLargeIcon(SystemNotificationBrand.largeIcon(this))
            .setContentTitle("SYSTEM RPG · $title")
            .setContentText(body)
            .setStyle(NotificationCompat.BigTextStyle().bigText(body))
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setCategory(NotificationCompat.CATEGORY_REMINDER)
            .setDefaults(NotificationCompat.DEFAULT_ALL)
            .setContentIntent(contentIntent)
            .setAutoCancel(true)
            .build()

        manager.notify(System.currentTimeMillis().toInt(), notification)
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge(
            statusBarStyle = SystemBarStyle.dark(Color.parseColor("#101014")),
            navigationBarStyle = SystemBarStyle.dark(Color.parseColor("#101014"))
        )
        super.onCreate(savedInstanceState)
        publishNotesShortcuts(WidgetHistory.language(this))
        try { initAcademyTts() } catch (_: Exception) { academyVoices = emptyMap() }

        createHighPriorityNotificationChannel()
        scheduleMidnightWidgetReset(this)

        val container = FrameLayout(this).apply {
            setBackgroundColor(Color.parseColor("#101014"))
            layoutParams = ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
        }

        webView = WebView(this).apply {
            setBackgroundColor(Color.parseColor("#101014"))
            layoutParams = FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
            settings.apply {
                javaScriptEnabled = true
                domStorageEnabled = true
                databaseEnabled = true
                // Preserve local file import, but prevent file-origin cross-origin access.
                allowFileAccess = true
                allowContentAccess = true
                allowFileAccessFromFileURLs = false
                allowUniversalAccessFromFileURLs = false
                mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
                mediaPlaybackRequiresUserGesture = false
                cacheMode = WebSettings.LOAD_DEFAULT
            }
            addJavascriptInterface(AndroidBridge(), "AndroidBridge")
            if (android.os.Build.VERSION.SDK_INT >= 26) {
                discipline = com.systemrpg.productivity.discipline.DisciplineBridge(this@MainActivity,this)
                addJavascriptInterface(discipline!!,"DisciplineNative")
            }
            addJavascriptInterface(BackgroundBridge(this@MainActivity), "AndroidBackground")
            addJavascriptInterface(WidgetBridge(this@MainActivity), "SystemWidget")
            webViewClient = object : WebViewClient() {
                private fun allowAppDocument(uri: Uri): Boolean =
                    uri.scheme == "file" && uri.authority.isNullOrEmpty() &&
                        uri.path == "/android_asset/index.html" && uri.query == null

                override fun shouldOverrideUrlLoading(view: WebView?, request: android.webkit.WebResourceRequest): Boolean {
                    if (request.isForMainFrame && allowAppDocument(request.url)) return false
                    // Never load another document into the WebView containing native bridges.
                    if (request.isForMainFrame && request.hasGesture() &&
                        request.url.scheme in setOf("https", "http")) {
                        try { startActivity(Intent(Intent.ACTION_VIEW, request.url).addCategory(Intent.CATEGORY_BROWSABLE)) }
                        catch (_: Exception) { }
                    }
                    return true
                }

                @Suppress("DEPRECATION")
                override fun shouldOverrideUrlLoading(view: WebView?, url: String): Boolean =
                    !allowAppDocument(Uri.parse(url))

                override fun onPageFinished(view: WebView?, url: String?) {
                    super.onPageFinished(view, url)
                    if (url != "file:///android_asset/index.html") return
                    if (!isNotesEntry(intent) && !quickNotesRequested) view?.evaluateJavascript("window.requestFirstNotificationPermission?.()", null)
                    if (intent?.action == SystemQuestWidget.ACTION_OPEN) openQuestWidgetPage()
                    openQuickNotesPage()
                    routeDiscipline()
                }
            }

            webChromeClient = object : WebChromeClient() {
                override fun onShowFileChooser(
                    webView: WebView?,
                    callback: ValueCallback<Array<Uri>>?,
                    fileChooserParams: FileChooserParams?
                ): Boolean {
                    filePathCallback?.onReceiveValue(null)
                    filePathCallback = callback

                    val acceptTypes = fileChooserParams?.acceptTypes
                        ?.filter { it.isNotBlank() && it.contains("/") }
                        ?.toTypedArray()

                    val intent = Intent(Intent.ACTION_GET_CONTENT).apply {
                        addCategory(Intent.CATEGORY_OPENABLE)
                        type = "*/*"
                        putExtra(Intent.EXTRA_ALLOW_MULTIPLE, fileChooserParams?.mode == FileChooserParams.MODE_OPEN_MULTIPLE)
                        if (!acceptTypes.isNullOrEmpty()) {
                            putExtra(Intent.EXTRA_MIME_TYPES, acceptTypes)
                        }
                    }

                    return try {
                        fileChooserLauncher.launch(Intent.createChooser(intent, "Pilih File"))
                        true
                    } catch (e: Exception) {
                        filePathCallback?.onReceiveValue(null)
                        filePathCallback = null
                        false
                    }
                }
            }
        }

        container.addView(webView)

        ViewCompat.setOnApplyWindowInsetsListener(container) { view, windowInsets ->
            val insets = windowInsets.getInsets(
                WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout()
            )
            view.updatePadding(
                left = insets.left,
                top = insets.top,
                right = insets.right,
                bottom = maxOf(insets.bottom, windowInsets.getInsets(WindowInsetsCompat.Type.ime()).bottom)
            )
            WindowInsetsCompat.CONSUMED
        }

        setContentView(container)
        webView.loadUrl("file:///android_asset/index.html")
    }

    private fun openQuestWidgetPage() {
        if (!::webView.isInitialized) return
        val slot = intent?.getStringExtra(SystemQuestWidget.EXTRA_SLOT) ?: "ALL"
        val safe = if (slot in setOf("ALL", "Pagi", "Siang", "Sore", "Malam")) slot else "ALL"
        webView.evaluateJavascript("window.__v96OpenQuest=true; window.__v96QuestSlot=${JSONObject.quote(safe)}; window.V96?.openWidget(window.__v96QuestSlot);", null)
    }

    private fun openQuickNotesPage() {
        if (!::webView.isInitialized) return
        val request = intent ?: return
        val mode = when(request.action) {
            SystemNotesWidget.ACTION_OPEN -> "open"
            SystemNotesWidget.ACTION_NEW -> "new"
            notesShortcutAction -> request.getStringExtra("notesMode") ?: return
            else -> return
        }
        val id = request.getStringExtra("notesId") ?: ""
        if (mode !in setOf("open", "new", "checklist", "note") || mode == "note" && !id.matches(Regex("n_[a-zA-Z0-9_-]{1,80}"))) return
        quickNotesRequested = true
        webView.evaluateJavascript("window.rpgOpenQuickNotes?.(${JSONObject.quote(mode)},${JSONObject.quote(id)}) === true", nullSafeNotesCallback(request))
    }

    private fun nullSafeNotesCallback(request: Intent): ValueCallback<String> = ValueCallback { accepted ->
        if(accepted == "true" && intent === request) { request.action=null }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        if (quickNotesRequested && !isNotesEntry(intent)) {
            webView.evaluateJavascript("window.RPGUnified?.leaveQuickForMain?.() === true") { ok ->
                if (ok == "true") { quickNotesRequested = false; webView.reload() }
            }
            return
        }
        if (intent.action == SystemQuestWidget.ACTION_OPEN) openQuestWidgetPage()
        openQuickNotesPage()
        routeDiscipline()
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        if (!this::webView.isInitialized) { super.onBackPressed(); return }
        webView.evaluateJavascript("Boolean(window.HunterDiscipline?.back?.() || window.RPGUnified?.quickBack?.() || (window.systemReaderBack ? window.systemReaderBack() : (window.grimoireBack && window.grimoireBack())))") { handled ->
            if (handled != "true") {
                if (webView.canGoBack()) webView.goBack() else super.onBackPressed()
            }
        }
    }

    companion object {
        const val ACTION_MIDNIGHT_WIDGET_RESET = "com.systemrpg.productivity.alpha.ACTION_MIDNIGHT_WIDGET_RESET"
        const val REQ_CODE_MIDNIGHT_RESET = 1099

        fun refreshAllAppWidgets(context: Context) {
            SystemStreakWidget.updateAllWidgets(context)
            SystemMiniStatsWidget.updateAllWidgets(context)
            GrowthStatsWidgets.updateAll(context)
            SystemQuestWidget.updateAllWidgets(context)
            SystemNotesWidget.updateAllWidgets(context)
        }

        fun scheduleMidnightWidgetReset(context: Context) {
            try {
                val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
                val intent = Intent(context, ReminderReceiver::class.java).apply {
                    action = ACTION_MIDNIGHT_WIDGET_RESET
                }
                val pendingIntent = PendingIntent.getBroadcast(
                    context,
                    REQ_CODE_MIDNIGHT_RESET,
                    intent,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )

                alarmManager.cancel(pendingIntent)

                val cal = Calendar.getInstance().apply {
                    set(Calendar.HOUR_OF_DAY, 0)
                    set(Calendar.MINUTE, 1)
                    set(Calendar.SECOND, 0)
                    set(Calendar.MILLISECOND, 0)
                    if (timeInMillis <= System.currentTimeMillis()) {
                        add(Calendar.DAY_OF_YEAR, 1)
                    }
                }

                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && !alarmManager.canScheduleExactAlarms()) {
                    alarmManager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, cal.timeInMillis, pendingIntent)
                } else {
                    alarmManager.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, cal.timeInMillis, pendingIntent)
                }
            } catch (_: Exception) {
            }
        }

        fun handleMidnightWidgetReset(context: Context) {
            try {
                val prefs = context.getSharedPreferences("SystemRpgWidgetPrefs", Context.MODE_PRIVATE)
                val todayStr = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date())
                val lastUpdated = prefs.getString("lastUpdatedDate", "") ?: ""

                if (lastUpdated != todayStr) {
                    // The widget cannot determine whether a Streak Shield covered yesterday.
                    // Keep the last confirmed streak until JS settles missed days on the next app open.
                    val streak = prefs.getInt("streak", 0)
                    val newHistory=WidgetHistory.current(prefs,todayStr)
                    val rolling=WidgetHistory.rolling(prefs,todayStr)

                    prefs.edit()
                        .putString("rollingHistory", rolling)
                        .putString("rollingHistoryDate", todayStr)
                        .putInt("streak", streak)
                        .putInt("dailyPct", 0)
                        .putString("weekHistory", newHistory)
                        .putString("weekHistoryDate", todayStr)
                        .putString("lastUpdatedDate", todayStr)
                        .apply()

                    context.getSharedPreferences("SystemRpgReminderPrefs", Context.MODE_PRIVATE).edit()
                        .putInt("pct", 0)
                        .putInt("dailyPct", 0)
                        .putInt("doneCount", 0)
                        .apply()

                    refreshAllAppWidgets(context)
                }
            } catch (_: Exception) {
            } finally {
                scheduleMidnightWidgetReset(context)
            }
        }

        fun scheduleExactAlarmsFromPrefs(context: Context) {
            try { scheduleMidnightWidgetReset(context) } catch (_: Exception) { }
            try {
                val prefs = context.getSharedPreferences("SystemRpgReminderPrefs", Context.MODE_PRIVATE)
                if (!prefs.getBoolean("enabled", false)) return

                val timesJson = prefs.getString("timesJson", "{}") ?: "{}"
                val pendingCount = prefs.getInt("pendingCount", 1)
                val playerName = prefs.getString("playerName", "Hunter") ?: "Hunter"

                val times = JSONObject(timesJson)
                val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
                val slots = listOf("Pagi" to 1001, "Sore" to 1002, "Malam" to 1003, "Siang" to 1004, "Petang" to 1005)

                for ((slotName, reqCode) in slots) {
                    val intent = Intent(context, ReminderReceiver::class.java).apply {
                        putExtra("slot", slotName)
                        putExtra("pendingCount", pendingCount)
                        putExtra("playerName", playerName)
                    }
                    val pendingIntent = PendingIntent.getBroadcast(
                        context,
                        reqCode,
                        intent,
                        PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                    )

                    alarmManager.cancel(pendingIntent)

                    val defaults = mapOf("Pagi" to "04:00", "Siang" to "12:00", "Sore" to "15:30", "Petang" to "18:00", "Malam" to "20:00")
                    val timeStr = times.optString(slotName, defaults[slotName] ?: "")
                    val parts = timeStr.split(":")
                    if (parts.size == 2) {
                        val hour = parts[0].toIntOrNull() ?: continue
                        val minute = parts[1].toIntOrNull() ?: continue
                        if (hour !in 0..23 || minute !in 0..59) continue

                        val cal = Calendar.getInstance().apply {
                            set(Calendar.HOUR_OF_DAY, hour)
                            set(Calendar.MINUTE, minute)
                            set(Calendar.SECOND, 0)
                            set(Calendar.MILLISECOND, 0)
                            if (timeInMillis <= System.currentTimeMillis()) {
                                add(Calendar.DAY_OF_YEAR, 1)
                            }
                        }

                        try {
                            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && !alarmManager.canScheduleExactAlarms()) {
                                alarmManager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, cal.timeInMillis, pendingIntent)
                            } else {
                                try {
                                    alarmManager.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, cal.timeInMillis, pendingIntent)
                                } catch (_: SecurityException) {
                                    alarmManager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, cal.timeInMillis, pendingIntent)
                                }
                            }
                        } catch (error: Exception) {
                            android.util.Log.w("SystemRpgReminder", "Unable to schedule $slotName", error)
                        }
                    }
                }
            } catch (_: Exception) {
            }
        }
    }
}
