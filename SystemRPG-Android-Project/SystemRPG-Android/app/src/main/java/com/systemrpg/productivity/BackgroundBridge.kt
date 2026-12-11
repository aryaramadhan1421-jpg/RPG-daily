package com.systemrpg.productivity

import android.app.*
import android.content.*
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.util.Log
import android.util.Base64
import android.webkit.JavascriptInterface
import org.json.JSONObject
import java.io.File
import java.io.RandomAccessFile

/** Native timers are notification-only. RPG rewards are committed by the WebView save transaction. */
class BackgroundBridge(private val context: Context) {
    private val app = context.applicationContext
    @JavascriptInterface fun startDungeon(raw: String): Boolean = try { FocusNotification.start(app, JSONObject(raw)) } catch (_: Exception) { false }
    @JavascriptInterface fun finishDungeon(id: String, cleared: Boolean): Boolean = try { FocusNotification.finish(app, id, cleared); true } catch (_: Exception) { false }
    @JavascriptInterface fun setDungeonSilent(id: String, silent: Boolean): Boolean = FocusNotification.setSilent(app, id, silent)
    @JavascriptInterface fun setDungeonHaptic(id:String, enabled:Boolean):Boolean=FocusNotification.setHaptic(app,id,enabled)
    @JavascriptInterface fun dungeonAlertStatus(): String = try { FocusNotification.alertStatus(app) } catch (_: Exception) { "unavailable" }
    @JavascriptInterface fun completeDungeon(id: String, foreground: Boolean): String =
        try { FocusNotification.finish(app, id, true, foreground = foreground) }
        catch (_: Exception) { "unavailable" }
    private fun track(id: String): File { require(id.matches(Regex("p-[A-Za-z0-9-]{1,100}"))); return File(File(app.filesDir, "v88-music").apply { mkdirs() }, id) }
    @JavascriptInterface fun hasTrack(id: String, size: Long): Boolean = try { val f=track(id); f.isFile && size in 1..262144000 && f.length()==size } catch (_: Exception) { false }
    @JavascriptInterface @Synchronized fun writeTrack(id: String, chunk: String, offset: Long, total: Long): Boolean = try {
        require(total in 1..262144000 && offset in 0 until total && chunk.length <= 300000)
        val bytes=Base64.decode(chunk, Base64.DEFAULT); require(bytes.isNotEmpty() && offset+bytes.size<=total)
        val dest=track(id); val part=File(dest.parentFile, dest.name+".part")
        RandomAccessFile(part,"rw").use { f -> if(offset==0L)f.setLength(0); require(f.length()==offset); f.seek(offset); f.write(bytes); if(offset+bytes.size==total)f.fd.sync() }
        if(offset+bytes.size==total) { require(part.renameTo(dest)) }; true
    } catch (_: Exception) { false }
    @JavascriptInterface fun deleteTrack(id: String): Boolean = try { val f=track(id); File(f.parentFile,f.name+".part").delete(); !f.exists() || f.delete() } catch (_: Exception) { false }
    @JavascriptInterface fun startMusic(raw: String): Boolean = try {
        require(raw.length<=300000); val i=Intent(app, HunterMusicService::class.java).setAction("start").putExtra("payload",raw)
        if(Build.VERSION.SDK_INT>=26) app.startForegroundService(i) else app.startService(i); true
    } catch (_: Exception) { false }
    @JavascriptInterface fun musicCommand(command: String, arg: String): Boolean = try { if(command=="stop"&&!HunterMusicService.dispatch(command,arg)){app.stopService(Intent(app,HunterMusicService::class.java));true}else if(command=="stop")true else HunterMusicService.dispatch(command,arg) } catch (_: Exception) { false }
    @JavascriptInterface fun musicState(): String = HunterMusicService.snapshot
}

/** Shared branding for native notifications; Android small icon stays monochrome. */
object SystemNotificationBrand {
    fun largeIcon(c:Context):android.graphics.Bitmap? = try {
        android.graphics.BitmapFactory.decodeResource(c.resources,R.drawable.r353_notification_brand)
    } catch (_:Exception){ null }
}

object FocusNotification {
    @Volatile var activityForeground: Boolean = false

    private val deadlineHandler=Handler(Looper.getMainLooper())
    private var deadlineCallback: Runnable? = null
    private fun cancelWatchdog(){ deadlineCallback?.let { deadlineHandler.removeCallbacks(it) }; deadlineCallback=null }
    private fun armWatchdog(c:Context,end:Long){
        cancelWatchdog()
        val app=c.applicationContext
        val task=Runnable { try { due(app) } catch(e:Exception){ Log.w("SystemRPGFocus","Deadline watchdog failed",e) } }
        deadlineCallback=task
        deadlineHandler.postDelayed(task,(end-System.currentTimeMillis()).coerceAtLeast(0L))
    }
    private const val ID=88201
    private const val LEGACY_COMPLETION_ID=88202
    private const val CHANNEL="rpg_alpha_focus_timer_v88"
    private const val CLEAR="rpg_alpha_focus_clear_r358"
    private const val CLEAR_NO_VIB="rpg_alpha_focus_clear_r358_no_vibration"
    private fun prefs(c:Context)=c.getSharedPreferences("rpg_focus_v88",Context.MODE_PRIVATE)
    private fun manager(c:Context)=requireNotNull(c.getSystemService(NotificationManager::class.java))
    private fun alarm(c:Context)=requireNotNull(c.getSystemService(AlarmManager::class.java))
    private fun pi(c:Context)=PendingIntent.getBroadcast(c,ID,Intent(c,FocusAlarmReceiver::class.java),PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
    private fun launch(c:Context)=PendingIntent.getActivity(c,ID,Intent(c,MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP),PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
    private fun text(l:String,id:String,en:String,ja:String)=when(l){"en"->en;"ja"->ja;else->id}
    private const val SILENT_CLEAR="dungeon_alpha_clear_silent_v98"
    private fun channels(c:Context){if(Build.VERSION.SDK_INT>=26){manager(c).createNotificationChannel(NotificationChannel(CHANNEL,"SYSTEM RPG · Dungeon timer",NotificationManager.IMPORTANCE_LOW));manager(c).createNotificationChannel(NotificationChannel(CLEAR,"SYSTEM RPG · Dungeon clear",NotificationManager.IMPORTANCE_HIGH).apply{setSound(android.media.RingtoneManager.getDefaultUri(android.media.RingtoneManager.TYPE_ALARM),android.media.AudioAttributes.Builder().setUsage(android.media.AudioAttributes.USAGE_ALARM).setContentType(android.media.AudioAttributes.CONTENT_TYPE_SONIFICATION).build());enableVibration(true)});manager(c).createNotificationChannel(NotificationChannel(CLEAR_NO_VIB,"SYSTEM RPG · Dungeon clear (sound)",NotificationManager.IMPORTANCE_HIGH).apply{setSound(android.media.RingtoneManager.getDefaultUri(android.media.RingtoneManager.TYPE_ALARM),android.media.AudioAttributes.Builder().setUsage(android.media.AudioAttributes.USAGE_ALARM).setContentType(android.media.AudioAttributes.CONTENT_TYPE_SONIFICATION).build());enableVibration(false)});manager(c).createNotificationChannel(NotificationChannel(SILENT_CLEAR,"SYSTEM RPG · Dungeon clear (silent)",NotificationManager.IMPORTANCE_LOW).apply{setSound(null,null);enableVibration(false)})}}
    @Suppress("DEPRECATION") private fun builder(c:Context,ch:String)=if(Build.VERSION.SDK_INT>=26)Notification.Builder(c,ch) else Notification.Builder(c)
    @Synchronized fun start(c:Context,s:JSONObject):Boolean {
        val id=s.getString("id");val end=s.getLong("end");val seconds=s.getInt("seconds");val lang=s.optString("lang","id")
        require(id.startsWith("focus-")&&id.length<100&&seconds in 60..10800&&end>System.currentTimeMillis()&&end-System.currentTimeMillis()<=10800000)
        val p=prefs(c); if(p.getString("completed","")==id)return true
        if(!p.edit().putString("id",id).putLong("end",end).putString("lang",lang).putBoolean("silent",s.optBoolean("silent",false)).putBoolean("haptic",s.optBoolean("haptic",true)).commit())return false
        schedule(c,end)
        manager(c).cancel(LEGACY_COMPLETION_ID)
        return showTimer(c,end,lang)
    }
    private fun schedule(c:Context,end:Long) {
        armWatchdog(c,end)
        val a=alarm(c)
        val pending=pi(c)
        if(Build.VERSION.SDK_INT<31||a.canScheduleExactAlarms()) {
            try { a.setAlarmClock(AlarmManager.AlarmClockInfo(end,launch(c)),pending); return }
            catch(_:SecurityException) { }
        }
        a.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,end,pending)
    }
    private fun showTimer(c:Context,end:Long,lang:String):Boolean {
        channels(c)
        val remaining=end-System.currentTimeMillis()
        if(remaining<=0)return false
        val finishTime=android.text.format.DateFormat.getTimeFormat(c).format(java.util.Date(end))
        val b=builder(c,CHANNEL).setSmallIcon(R.drawable.ic_r339_notification)
            .setContentTitle("SYSTEM RPG · Deep Focus Raid")
            .setContentText(text(lang,"Selesai pukul $finishTime","Ends at $finishTime","終了時刻 $finishTime"))
            .setWhen(end).setOngoing(true).setOnlyAlertOnce(true).setContentIntent(launch(c))
        SystemNotificationBrand.largeIcon(c)?.let { b.setLargeIcon(it) }
        // System countdown requires no polling or foreground timer.
        // Do not display an OS chronometer that continues below zero when delivery is delayed.
        if(Build.VERSION.SDK_INT>=26) b.setUsesChronometer(true).setChronometerCountDown(true).setTimeoutAfter(remaining.coerceAtLeast(1L))
        else b.setShowWhen(false)
        return try { manager(c).notify(ID,b.build()); Build.VERSION.SDK_INT<24||manager(c).areNotificationsEnabled() }
        catch(_:SecurityException) { false }
    }
    fun alertStatus(c:Context):String {
        channels(c)
        val nm=manager(c)
        if(Build.VERSION.SDK_INT>=24&&!nm.areNotificationsEnabled())return "unavailable"
        if(Build.VERSION.SDK_INT>=26){
            val channel=nm.getNotificationChannel(CLEAR)
            if(channel==null||channel.importance<NotificationManager.IMPORTANCE_DEFAULT||channel.sound==null)return "silent"
        }
        return "available"
    }
    @Synchronized fun recover(c:Context,fromBoot:Boolean=true) {
        val p=prefs(c)
        val id=p.getString("id",null)?:return
        val end=p.getLong("end",0)
        if(end<=0)return
        if(end<=System.currentTimeMillis()) {
            if(fromBoot)finish(c,id,true,quiet=true)
        } else {
            schedule(c,end)
            showTimer(c,end,p.getString("lang","id")?:"id")
        }
    }
    @Synchronized fun setSilent(c: Context, id: String, silent: Boolean): Boolean {
        val p = prefs(c)
        return p.getString("id", null) == id && p.edit().putBoolean("silent", silent).commit()
    }
    @Synchronized fun setHaptic(c:Context,id:String,enabled:Boolean):Boolean{val p=prefs(c);return p.getString("id",null)==id&&p.edit().putBoolean("haptic",enabled).commit()}
    @Synchronized fun dueIfOverdue(c:Context){
        val p=prefs(c)
        if(p.getString("id",null)!=null && p.getLong("end",Long.MAX_VALUE)<=System.currentTimeMillis()) due(c)
    }
    @Synchronized fun due(c:Context) {
        val p=prefs(c)
        val id=p.getString("id",null)?:return
        val end=p.getLong("end",0)
        if(end>System.currentTimeMillis()){schedule(c,end);return}
        finish(c,id,true,foreground=activityForeground)
    }
    @Synchronized fun finish(c:Context,id:String,cleared:Boolean,quiet:Boolean=false,foreground:Boolean=false):String {
        val p=prefs(c)
        if(p.getString("completed",null)==id){
            return if(foreground) when(p.getString("completionOutcome",null)) { "foreground" -> "foreground"; "silent" -> "silent"; "unavailable" -> "unavailable"; else -> if(System.currentTimeMillis()-p.getLong("completionNotifiedAt",0L) in 0L..1200L) "recent_notification" else "already" } else "already"
        }
        if(p.getString("id",null)!=id)return "missing"
        if(cleared&&System.currentTimeMillis()<p.getLong("end",0))return "early"

        val lang=p.getString("lang","id")?:"id"
        val silent=quiet||p.getBoolean("silent",false)
        val haptic=p.getBoolean("haptic",true)
        val notificationManager=manager(c)
        val outcome=when {
            !cleared -> "cancelled"
            Build.VERSION.SDK_INT>=24 && !notificationManager.areNotificationsEnabled() -> "unavailable"
            silent -> "silent"
            else -> "notification"
        }
        if(!p.edit().remove("id").remove("end").putString("completed",id).putString("completionOutcome",outcome).remove("completionNotifiedAt").commit())return "pending"
        cancelWatchdog()
        alarm(c).cancel(pi(c))
        notificationManager.cancel(ID)
        if(!cleared || outcome=="unavailable")return outcome
        if(Build.VERSION.SDK_INT>=24 && !notificationManager.areNotificationsEnabled())return outcome

        val notificationSilent=silent || outcome=="foreground" || outcome=="silent"
        channels(c)
        val b=builder(c,if(notificationSilent)SILENT_CLEAR else if(haptic)CLEAR else CLEAR_NO_VIB).setSmallIcon(R.drawable.ic_r339_notification)
            .setContentTitle("SYSTEM RPG · Dungeon clear!")
            .setContentText(text(lang,"Waktu fokus selesai. Buka SYSTEM RPG untuk memproses reward.","Focus timer finished. Open SYSTEM RPG to process rewards.","集中時間終了。アプリを開いて報酬を処理してください。"))
            .setAutoCancel(true).setContentIntent(launch(c))
        SystemNotificationBrand.largeIcon(c)?.let { b.setLargeIcon(it) }
        if(Build.VERSION.SDK_INT<26&&!notificationSilent)b.setDefaults(Notification.DEFAULT_SOUND or (if(haptic)Notification.DEFAULT_VIBRATE else 0))
        return try {
            notificationManager.notify(ID,b.build())
            if(outcome=="notification"&&!notificationSilent)p.edit().putLong("completionNotifiedAt",System.currentTimeMillis()).apply()
            if(outcome=="notification") "posted" else outcome
        } catch(_:SecurityException) {
            if(outcome=="notification"){p.edit().putString("completionOutcome","unavailable").apply();"unavailable"}else outcome
        }
    }
}
class FocusAlarmReceiver:BroadcastReceiver(){override fun onReceive(context:Context,intent:Intent){try{FocusNotification.due(context)}catch(e:Exception){Log.w("SystemRPGFocus","Alarm delivery failed",e)}}}
