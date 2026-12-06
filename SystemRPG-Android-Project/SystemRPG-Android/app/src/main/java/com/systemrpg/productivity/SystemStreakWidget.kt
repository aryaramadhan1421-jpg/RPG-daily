package com.systemrpg.productivity

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.widget.RemoteViews

class SystemStreakWidget : AppWidgetProvider() {

    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        for (appWidgetId in appWidgetIds) {
            updateAppWidget(context, appWidgetManager, appWidgetId)
        }
    }

    companion object {
        const val PREFS_NAME = "SystemRpgWidgetPrefs"

        fun updateAllWidgets(context: Context) {
            val manager = AppWidgetManager.getInstance(context)
            val idsNew = manager.getAppWidgetIds(
                ComponentName(context, SystemStreakWidget::class.java)
            )
            for (id in idsNew) {
                updateAppWidget(context, manager, id)
            }
            val idsLegacy = manager.getAppWidgetIds(
                ComponentName(context, SystemWidgetProvider::class.java)
            )
            for (id in idsLegacy) {
                updateAppWidget(context, manager, id)
            }
        }

        internal fun updateAppWidget(
            context: Context,
            appWidgetManager: AppWidgetManager,
            appWidgetId: Int
        ) {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val streak = prefs.getInt("streak", 0)
            val rank = prefs.getString("rank", "E-RANK") ?: "E-RANK"
            val level = prefs.getInt("level", 1)
            val now=java.util.Calendar.getInstance()
            val fmt=java.text.SimpleDateFormat("yyyy-MM-dd",java.util.Locale.US)
            val today=fmt.format(now.time)
            val last=prefs.getString("lastUpdatedDate", "")?:""
            val dailyPct = if(last==today)prefs.getInt("dailyPct",0) else 0
            val weekHistory = WidgetHistory.rolling(prefs,today)
            val todayIndex=6
            val noQuests=last==today&&weekHistory.getOrNull(todayIndex)=='4'
            
            // Mengambil target dinamis dari SharedPreferences (default 70 jika belum ada)
           // Mengambil target dinamis dari SharedPreferences (default 70 jika belum ada)
            // Completion is taken from the date-specific evaluation/current snapshot.
            val remPrefs = context.getSharedPreferences("SystemRpgReminderPrefs", Context.MODE_PRIVATE)
            val lang = (remPrefs.getString("language", "id") ?: "id").lowercase()

            val views = RemoteViews(context.packageName, R.layout.system_streak_widget)

            val flame=when { streak>=365->R.drawable.flame_365;streak>=180->R.drawable.flame_180;streak>=90->R.drawable.flame_90;streak>=60->R.drawable.flame_60;streak>=30->R.drawable.flame_30;streak>=14->R.drawable.flame_14;streak>=7->R.drawable.flame_7;streak>0->R.drawable.flame_1;else->R.drawable.flame_0 }
            val dimFlame=when { streak>=365->R.drawable.flame_dim_365;streak>=180->R.drawable.flame_dim_180;streak>=90->R.drawable.flame_dim_90;streak>=60->R.drawable.flame_dim_60;streak>=30->R.drawable.flame_dim_30;streak>=14->R.drawable.flame_dim_14;streak>=7->R.drawable.flame_dim_7;streak>0->R.drawable.flame_dim_1;else->R.drawable.flame_0 }
            val todayMark = weekHistory.getOrNull(6) ?: '0'
            val achieved = last==today && todayMark=='1'
            views.setImageViewResource(R.id.widget_flame, if(todayMark=='2') R.drawable.flame_frozen else if(achieved) (if(streak==0) R.drawable.flame_1 else flame) else dimFlame)
            val dayWord = when {
                lang.startsWith("ja") -> "日連続"
                streak == 1 -> "DAY"
                else -> "DAYS"
            }
            views.setTextViewText(R.id.widget_streak, if (lang.startsWith("ja")) "$streak$dayWord" else "$streak $dayWord")
            views.setTextColor(
                R.id.widget_streak,
                if (todayMark=='2') Color.parseColor("#7DD3FC") else if (achieved) Color.parseColor("#FB923C") else Color.parseColor("#CBD5E1")
            )

            views.setTextViewText(R.id.widget_rank_lv, "$rank • Lv.$level")
            views.setTextColor(R.id.widget_rank_lv,WidgetHistory.accent(prefs))

            val statusText = if(todayMark=='2') when{lang.startsWith("ja")->"ストリーク保護";lang.startsWith("en")->"Streak protected";else->"Streak terlindungi"} else if(noQuests) when{lang.startsWith("ja")->"予定クエストなし";lang.startsWith("en")->"No scheduled quests";else->"Tidak ada quest terjadwal"} else when {
                lang.startsWith("en") -> if (achieved) {
                    "Daily Quest: $dailyPct% Clear! • Streak Safe"
                } else {
                    "Daily Quest: $dailyPct% Clear!"
                }
                lang.startsWith("ja") -> if (achieved) {
                    "デイリー達成率: $dailyPct% • ストリーク維持"
                } else {
                    "デイリー達成率: $dailyPct%"
                }
                else -> if (achieved) {
                    "Daily Quest: $dailyPct% Clear! • Streak Aman"
                } else {
                    "Daily Quest: $dailyPct% Clear!"
                }
            }
            
            views.setTextViewText(R.id.widget_daily_status, statusText)
            views.setTextColor(
                R.id.widget_daily_status,
                if (achieved) Color.parseColor("#4ADE80") else Color.parseColor("#E2E8F0")
            )

            // Update Progress Bar visual sesuai persentase harian
            views.setProgressBar(R.id.widget_daily_progress, 100, dailyPct.coerceIn(0, 100), false)

            val dayLabels = when {
                lang.startsWith("en") -> arrayOf("M", "T", "W", "T", "F", "S", "S")
                lang.startsWith("ja") -> arrayOf("月", "火", "水", "木", "金", "土", "日")
                else -> arrayOf("S", "S", "R", "K", "J", "S", "M")
            }

            val dayIconIds = intArrayOf(
                R.id.day_icon_0, R.id.day_icon_1, R.id.day_icon_2,
                R.id.day_icon_3, R.id.day_icon_4, R.id.day_icon_5, R.id.day_icon_6
            )
            val dayLabelIds = intArrayOf(
                R.id.day_label_0, R.id.day_label_1, R.id.day_label_2,
                R.id.day_label_3, R.id.day_label_4, R.id.day_label_5, R.id.day_label_6
            )

            val dateCursor=now.clone() as java.util.Calendar
            dateCursor.add(java.util.Calendar.DAY_OF_YEAR,-6)
            for (i in 0 until 7) {
                val dayIndex=(dateCursor.get(java.util.Calendar.DAY_OF_WEEK)+5)%7
                views.setTextViewText(dayLabelIds[i], dayLabels[dayIndex]+" "+dateCursor.get(java.util.Calendar.DAY_OF_MONTH))
                dateCursor.add(java.util.Calendar.DAY_OF_YEAR,1)
                val mark = weekHistory.getOrNull(i) ?: '0'
                if (mark == '2' || mark == '3' || mark == '4') {
                    views.setInt(dayIconIds[i], "setBackgroundResource", R.drawable.day_circle_pending)
                    views.setTextViewText(dayIconIds[i], when(mark){ '2' -> "❄"; '3' -> "♨"; else -> "–" })
                    val tint = Color.parseColor(when(mark){ '2' -> "#7DD3FC"; '3' -> "#94A3B8"; else -> "#94A3B8" })
                    views.setTextColor(dayIconIds[i], tint)
                    views.setTextColor(dayLabelIds[i], tint)
                } else if (mark == '1') {
                    views.setInt(dayIconIds[i], "setBackgroundResource", R.drawable.day_circle_pending)
                    views.setTextViewText(dayIconIds[i], "🔥")
                    views.setTextColor(dayIconIds[i], Color.parseColor("#FB923C"))
                    views.setTextColor(dayLabelIds[i], Color.parseColor("#22D3EE"))
                } else {
                    views.setInt(dayIconIds[i], "setBackgroundResource", R.drawable.day_circle_pending)
                    views.setTextViewText(dayIconIds[i], if(i==6) "♨" else "•")
                    views.setTextColor(dayIconIds[i], Color.parseColor("#64748B"))
                    views.setTextColor(dayLabelIds[i], Color.parseColor("#94A3B8"))
                }
            }

            val intent = Intent(context, MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            }
            val pendingIntent = PendingIntent.getActivity(
                context,
                0,
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.widget_root, pendingIntent)

            appWidgetManager.updateAppWidget(appWidgetId, views)
        }
    }
}
