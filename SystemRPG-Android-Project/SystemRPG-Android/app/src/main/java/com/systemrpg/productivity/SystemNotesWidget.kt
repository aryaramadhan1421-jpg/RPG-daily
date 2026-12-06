package com.systemrpg.productivity

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.widget.RemoteViews
import org.json.JSONObject

/** Quick actions only: never exposes private note content on the launcher. */
class SystemNotesWidget : AppWidgetProvider() {
    override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
        ids.forEach { update(context,manager,it) }
    }
    companion object {
        const val ACTION_OPEN="com.systemrpg.productivity.OPEN_NOTES_WIDGET"
        const val ACTION_NEW="com.systemrpg.productivity.NEW_NOTE_WIDGET"
        fun updateAllWidgets(context:Context) {
            val manager=AppWidgetManager.getInstance(context)
            manager.getAppWidgetIds(ComponentName(context,SystemNotesWidget::class.java)).forEach { update(context,manager,it) }
        }
        private fun update(context:Context, manager:AppWidgetManager,id:Int) {
            val theme=context.getSharedPreferences("SystemRpgWidgetPrefs",Context.MODE_PRIVATE)
            val p=context.getSharedPreferences(SystemQuestWidget.PREF,Context.MODE_PRIVATE)
            val lang=runCatching{JSONObject(p.getString("snapshot","{}")?:"{}").optString("lang","en")}.getOrDefault("en")
            fun tr(i:String,e:String,j:String)=when(lang){"id"->i;"ja"->j;else->e}
            val light=theme.getString("mode","dark")=="light"
            val fg=Color.parseColor(if(light) "#172554" else "#E2E8F0")
            val accent=if(light) Color.parseColor("#075985") else WidgetHistory.accent(theme)
            val views=RemoteViews(context.packageName,R.layout.system_notes_widget)
            views.setInt(R.id.notes_widget_root,"setBackgroundResource",if(light) R.drawable.widget_notes_light else R.drawable.widget_bg_cyber)
            if(light){views.setInt(R.id.notes_widget_open,"setBackgroundResource",R.drawable.widget_notes_light);views.setInt(R.id.notes_widget_new,"setBackgroundResource",R.drawable.widget_notes_light)}
            views.setTextViewText(R.id.notes_widget_title,tr("HUNTER NOTES","HUNTER NOTES","ハンターメモ"));views.setTextColor(R.id.notes_widget_title,accent)
            views.setTextViewText(R.id.notes_widget_open,tr("Buka Notes","Open Notes","メモを開く"));views.setTextColor(R.id.notes_widget_open,fg)
            views.setTextViewText(R.id.notes_widget_new,tr("＋ Catatan baru","＋ New Note","＋ 新規メモ"));views.setTextColor(R.id.notes_widget_new,accent)
            fun action(name:String):PendingIntent {
                val request=Intent(context,MainActivity::class.java).apply {action=name;data=Uri.parse("systemrpg://notes-widget/$id/$name");flags=Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP}
                return PendingIntent.getActivity(context,id,request,PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
            }
            views.setOnClickPendingIntent(R.id.notes_widget_open,action(ACTION_OPEN));views.setOnClickPendingIntent(R.id.notes_widget_new,action(ACTION_NEW));views.setOnClickPendingIntent(R.id.notes_widget_title,action(ACTION_OPEN))
            manager.updateAppWidget(id,views)
        }
    }
}
