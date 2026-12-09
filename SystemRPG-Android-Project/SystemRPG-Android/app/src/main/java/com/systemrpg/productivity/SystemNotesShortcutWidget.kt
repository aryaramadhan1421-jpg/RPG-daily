package com.systemrpg.productivity

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.widget.RemoteViews

/** Launcher-compatible 1x1 entry point; no note content is exposed. */
class SystemNotesShortcutWidget : AppWidgetProvider() {
    override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
        ids.forEach { update(context, manager, it) }
    }
    companion object {
        internal fun update(context: Context, manager: AppWidgetManager, id: Int) {
            val prefs = context.getSharedPreferences(SystemStreakWidget.PREFS_NAME, Context.MODE_PRIVATE)
            val light = prefs.getString("mode", "dark") == "light"
            val palette = WidgetPalette.resolve(prefs)
            val label = when(WidgetHistory.language(context)) { "id" -> "Catatan"; "ja" -> "メモ"; else -> "Notes" }
            val views = RemoteViews(context.packageName, R.layout.system_notes_shortcut_widget)
            views.setTextViewText(R.id.notes_shortcut_label, "A · $label")
            views.setTextColor(R.id.notes_shortcut_label, palette?.accent ?: if(light) Color.parseColor("#075985") else WidgetHistory.accent(prefs))
            val root = if(light) R.drawable.widget_notes_light else R.drawable.widget_bg_cyber
            WidgetPalette.paint(views, R.id.notes_shortcut_root, root, palette?.panel)
            val route = Intent(context, MainActivity::class.java).apply {
                action = SystemNotesWidget.ACTION_OPEN
                data = Uri.parse("systemrpg-alpha://notes-shortcut-widget/$id")
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP
            }
            views.setOnClickPendingIntent(R.id.notes_shortcut_root, PendingIntent.getActivity(context,id,route,PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE))
            manager.updateAppWidget(id, views)
        }
    }
}
