package com.systemrpg.productivity

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.widget.RemoteViews
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/** Read-only daily quest snapshot; never writes game progress or rewards. */
class SystemQuestWidget : AppWidgetProvider() {
    override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
        ids.forEach { update(context, manager, it) }
    }
    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        if (intent.action != ACTION_FILTER) return
        val id = intent.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID)
        val manager = AppWidgetManager.getInstance(context)
        if (!manager.getAppWidgetIds(ComponentName(context, SystemQuestWidget::class.java)).contains(id)) return
        val p = context.getSharedPreferences(PREF, Context.MODE_PRIVATE)
        p.edit().putInt("filter_$id", (p.getInt("filter_$id", 0) + 1) % SLOTS.size).apply()
        update(context, manager, id)
    }
    override fun onDeleted(context: Context, ids: IntArray) {
        val e = context.getSharedPreferences(PREF, Context.MODE_PRIVATE).edit()
        ids.forEach { e.remove("filter_$it") }; e.apply()
        super.onDeleted(context, ids)
    }
    companion object {
        const val PREF = "SystemRpgQuestWidgetV96"
        const val ACTION_OPEN = "com.systemrpg.productivity.OPEN_QUEST_WIDGET"
        const val EXTRA_SLOT = "quest_slot_v96"
        private const val ACTION_FILTER = "com.systemrpg.productivity.QUEST_WIDGET_FILTER"
        private val SLOTS = arrayOf("ALL", "Pagi", "Siang", "Sore", "Petang", "Malam", "Fleksibel")
        private val ROW_IDS = intArrayOf(R.id.q96_row1, R.id.q96_row2, R.id.q96_row3, R.id.q96_row4, R.id.q96_row5)
        fun put(context: Context, raw: String): Boolean {
            if (raw.length > 50000) return false
            return try {
                val obj = JSONObject(raw)
                if (!obj.optString("date").matches(Regex("(?:[0-9]{4}-[0-9]{2}-[0-9]{2})?")) || obj.optJSONObject("lists") == null) return false
                val p = context.getSharedPreferences(PREF, Context.MODE_PRIVATE)
                if (!p.edit().putString("snapshot", raw).commit()) return false
                updateAllWidgets(context)
                true
            } catch (_: Exception) { false }
        }
        fun updateAllWidgets(context: Context) {
            val manager = AppWidgetManager.getInstance(context)
            manager.getAppWidgetIds(ComponentName(context, SystemQuestWidget::class.java)).forEach { update(context, manager, it) }
        }
        private fun update(context: Context, manager: AppWidgetManager, id: Int) {
            val p = context.getSharedPreferences(PREF, Context.MODE_PRIVATE)
            val theme = context.getSharedPreferences("SystemRpgWidgetPrefs", Context.MODE_PRIVATE)
            val data = try { JSONObject(p.getString("snapshot", "{}") ?: "{}") } catch (_: Exception) { JSONObject() }
            val slot = SLOTS[p.getInt("filter_$id",0).coerceIn(0, SLOTS.lastIndex)]
            val lang = data.optString("lang", "id")
            fun tr(i:String,e:String,j:String)=when(lang){"en"->e;"ja"->j;else->i}
            val today = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date())
            val current = data.optString("date") == today
            val list = data.optJSONObject("lists")?.optJSONObject(slot)
            val rows = if (current) list?.optJSONArray("rows") else null
            val done = if (current) list?.optInt("done",0) ?: 0 else 0
            val total = if (current) list?.optInt("total",0) ?: 0 else 0
            val views = RemoteViews(context.packageName, R.layout.system_quest_widget_v96)
            val light = theme.getString("mode","dark")=="light"
            val fg=Color.parseColor(if(light) "#172554" else "#E2E8F0")
            val accent=if(light) Color.parseColor("#075985") else WidgetHistory.accent(theme)
            views.setInt(R.id.q96_root,"setBackgroundColor",Color.parseColor(if(light) "#F1F5F9" else "#0F172A"))
            views.setTextViewText(R.id.q96_title,tr("QUEST HARI INI","TODAY'S QUEST","今日のクエスト")); views.setTextColor(R.id.q96_title,accent)
            val fallback=when(slot){"Pagi"->tr("Pagi","Morning","朝");"Siang"->tr("Siang","Midday","昼");"Sore"->tr("Sore","Afternoon","午後");"Petang"->tr("Petang","Evening","夕方");"Malam"->tr("Malam","Night","夜");"Fleksibel"->tr("Fleksibel","Flexible","自由");else->tr("Semua","All","すべて")}
            views.setTextViewText(R.id.q96_filter,(list?.optString("label")?.takeIf{it.isNotBlank()}?:fallback)+" ▾");views.setTextColor(R.id.q96_filter,fg)
            views.setTextViewText(R.id.q96_count,if(current) "$done/$total" else "—");views.setTextColor(R.id.q96_count,fg)
            views.setProgressBar(R.id.q96_progress,total.coerceAtLeast(1),done.coerceIn(0,total.coerceAtLeast(1)),false)
            ROW_IDS.forEachIndexed { i, rid ->
                val row=rows?.optJSONObject(i)
                val status=row?.optInt("status",0)?:0
                val text=if(row==null) "" else (when(status){1->"✓ ";2->"◐ ";else->"○ "})+row.optString("title").take(120)
                views.setTextViewText(rid,text); views.setTextColor(rid,when(status){1->Color.parseColor(if(light)"#047857" else "#6EE7B7");2->Color.parseColor(if(light)"#92400E" else "#FCD34D");else->fg})
                views.setViewVisibility(rid,if(row==null) android.view.View.GONE else android.view.View.VISIBLE)
            }
            val msg=if(!current) tr("Buka aplikasi untuk sinkronisasi.","Open app to sync today's quests.","アプリを開いて同期してください。") else if(total==0) tr("Tidak ada quest terjadwal.","No scheduled quests.","予定クエストなし。") else if(total>5) tr("Lihat semua di Quest Board ($total)","View all in Quest Board ($total)","一覧を開く ($total)") else tr("Buka Quest Board","Open Quest Board","クエスト一覧を開く")
            views.setTextViewText(R.id.q96_open,msg);views.setTextColor(R.id.q96_open,accent)
            val open=Intent(context,MainActivity::class.java).apply{action=ACTION_OPEN;putExtra(EXTRA_SLOT,slot);flags=Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP}
            val pi=PendingIntent.getActivity(context,id,open,PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
            views.setOnClickPendingIntent(R.id.q96_root,pi);views.setOnClickPendingIntent(R.id.q96_open,pi)
            val fi=Intent(context,SystemQuestWidget::class.java).apply{action=ACTION_FILTER;putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID,id)}
            views.setOnClickPendingIntent(R.id.q96_filter,PendingIntent.getBroadcast(context,id,fi,PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE))
            manager.updateAppWidget(id,views)
        }
    }
}
