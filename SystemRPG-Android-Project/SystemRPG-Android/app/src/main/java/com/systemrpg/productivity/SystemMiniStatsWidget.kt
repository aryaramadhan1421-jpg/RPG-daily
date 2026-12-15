package com.systemrpg.productivity

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.widget.RemoteViews
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class SystemMiniStatsWidget : AppWidgetProvider() {

    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        for (appWidgetId in appWidgetIds) {
            updateAppWidget(context, appWidgetManager, appWidgetId)
        }
    }

    override fun onAppWidgetOptionsChanged(context: Context, appWidgetManager: AppWidgetManager, appWidgetId: Int, newOptions: android.os.Bundle) {
        updateAppWidget(context, appWidgetManager, appWidgetId)
    }

    companion object {
        fun updateAllWidgets(context: Context) {
            val manager = AppWidgetManager.getInstance(context)
            val ids = manager.getAppWidgetIds(
                ComponentName(context, SystemMiniStatsWidget::class.java)
            )
            for (id in ids) {
                updateAppWidget(context, manager, id)
            }
        }

        private fun updateAppWidget(
            context: Context,
            appWidgetManager: AppWidgetManager,
            appWidgetId: Int
        ) {
            val prefs = context.getSharedPreferences("SystemRpgWidgetPrefs", Context.MODE_PRIVATE)
            val todayStr = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date())
            val lastUpdated = prefs.getString("lastUpdatedDate", "") ?: ""

            val streak = prefs.getInt("streak", 0)
            val rank = prefs.getString("rank", "E-RANK") ?: "E-RANK"
            val level = prefs.getInt("level", 1)
            val hp = prefs.getInt("hp", 100)
            val maxHp = prefs.getInt("maxHp", 100).coerceAtLeast(1)

            // Pastikan persentase yang tampil memang data hari ini
            val dailyPct = if (lastUpdated == todayStr) {
                prefs.getInt("dailyPct", 0).coerceIn(0, 100)
            } else {
                0
            }

            val views = RemoteViews(context.packageName, R.layout.system_mini_stats_widget)
            val palette = WidgetPalette.resolve(prefs)
            val light = prefs.getString("mode", "dark") == "light"
            WidgetPalette.paint(views, R.id.mini_widget_root, R.drawable.widget_bg_cyber, palette?.panel)
            views.setTextColor(R.id.mini_level, palette?.ink ?: Color.parseColor("#FB923C"))
            views.setTextColor(R.id.mini_hp_text, Color.parseColor(if (light && palette != null) "#9C354E" else "#FCA5A5"))
            val dayIndex=(java.util.Calendar.getInstance().get(java.util.Calendar.DAY_OF_WEEK)+5)%7
            val noQuests=lastUpdated==todayStr&&WidgetHistory.current(prefs,todayStr).getOrNull(dayIndex)=='4'
            val lang=context.getSharedPreferences("SystemRpgReminderPrefs",Context.MODE_PRIVATE).getString("language","en")?:"en"

            val snapshot = GrowthStatsWidgets.snapshot(prefs)
            val width = appWidgetManager.getAppWidgetOptions(appWidgetId).getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 130)
            val avatar=if(width>=135)GrowthStatsWidgets.avatar(context,snapshot.optString("avatar")) else null
            views.setViewVisibility(R.id.mini_avatar, if (width >= 135) android.view.View.VISIBLE else android.view.View.GONE)
            if (avatar != null) views.setImageViewBitmap(R.id.mini_avatar, avatar) else views.setImageViewResource(R.id.mini_avatar, R.drawable.r351_brand_launcher)
            val counts = if (snapshot.optString("date") == todayStr) GrowthStatsWidgets.dailyCounts(snapshot) else null

            // Rank & Level
            views.setTextViewText(R.id.mini_rank, snapshot.optString("rankCode",rank).takeIf{it in setOf("E-RANK","D-RANK","C-RANK","B-RANK","A-RANK","S-RANK","NATIONAL")} ?: rank)
            views.setTextColor(R.id.mini_rank, palette?.accent ?: WidgetHistory.accent(prefs))
            views.setTextViewText(R.id.mini_level, "Lv.$level")

            // HP Bar & Text
            views.setTextViewText(R.id.mini_hp_text, "HP $hp/$maxHp")
            views.setProgressBar(R.id.mini_hp_bar, maxHp, hp.coerceIn(0, maxHp), false)

            // Daily Quest Progress Bar & Text
            views.setTextViewText(R.id.mini_daily_text, if(noQuests) when(lang){"ja"->"予定なし";"id"->"Tanpa quest";else->"No quests"} else if (counts != null) "${when(lang){"ja"->"デイリー";"id"->"HARIAN";else->"DAILY"}} $counts" else "DAILY $dailyPct%")
            views.setTextColor(
                R.id.mini_daily_text,
                if (!noQuests && dailyPct >= prefs.getInt("dailyTargetPct",80)) Color.parseColor(if (light && palette != null) "#176244" else "#4ADE80") else palette?.accent ?: Color.parseColor("#22D3EE")
            )
            views.setProgressBar(R.id.mini_daily_bar, 100, dailyPct, false)

            // Klik widget -> Buka SYSTEM RPG
            val intent = Intent(context, MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            }
            val pendingIntent = PendingIntent.getActivity(
                context,
                1,
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.mini_widget_root, pendingIntent)

            appWidgetManager.updateAppWidget(appWidgetId, views)
        }
    }
}
