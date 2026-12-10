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

    override fun onAppWidgetOptionsChanged(context: Context, appWidgetManager: AppWidgetManager, appWidgetId: Int, newOptions: android.os.Bundle) {
        updateAppWidget(context, appWidgetManager, appWidgetId)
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

        private fun calendarIcon(context: Context, mark: Char, today: Boolean, accent: Int): android.graphics.Bitmap {
            // Small fixed-resolution bitmap: consistent flame and outline across launchers.
            val bitmap = android.graphics.Bitmap.createBitmap(72, 72, android.graphics.Bitmap.Config.ARGB_8888)
            val canvas = android.graphics.Canvas(bitmap)
            val paint = android.graphics.Paint(android.graphics.Paint.ANTI_ALIAS_FLAG)
            paint.color = Color.parseColor("#1E293B")
            canvas.drawCircle(36f, 36f, 34f, paint)
            paint.style = android.graphics.Paint.Style.STROKE
            paint.strokeWidth = if(today) 4f else 2f
            paint.color = if(today) accent else Color.parseColor("#334155")
            canvas.drawCircle(36f, 36f, 33f, paint)
            val icon = when(mark) {
                '1' -> R.drawable.flame_1
                '2' -> R.drawable.flame_frozen
                '3' -> R.drawable.flame_dim_1
                '4' -> 0
                else -> if(today) R.drawable.flame_dim_1 else 0
            }
            if(icon != 0) {
                context.getDrawable(icon)?.mutate()?.apply { setBounds(15, 10, 57, 62); draw(canvas) }
            } else {
                paint.color = Color.parseColor("#94A3B8")
                paint.style = android.graphics.Paint.Style.FILL
                if(mark == '4') canvas.drawRoundRect(25f, 33f, 47f, 39f, 3f, 3f, paint)
                else canvas.drawCircle(36f, 36f, 4f, paint)
            }
            return bitmap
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
            
            // Completion is taken from the date-specific evaluation/current snapshot.
            val lang = WidgetHistory.language(context)
            val accent = Color.parseColor("#22D3EE")

            val options=appWidgetManager.getAppWidgetOptions(appWidgetId)
            val width=options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH,250).coerceAtLeast(200)
            val height=options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT,140)
            val shortHeight=height in 1..139
            val compact=width<280||shortHeight
            val views = RemoteViews(context.packageName, if(shortHeight) R.layout.system_streak_widget_compact else R.layout.system_streak_widget)
            views.setInt(R.id.widget_root, "setBackgroundResource", R.drawable.widget_bg_cyber)
            views.setInt(R.id.widget_rank_lv, "setBackgroundResource", R.drawable.widget_rank_pill)
            val sp=android.util.TypedValue.COMPLEX_UNIT_SP
            val paint=android.graphics.Paint().apply { typeface=android.graphics.Typeface.DEFAULT_BOLD }
            val dm=context.resources.displayMetrics
            fun measure(text:String,size:Float):Float {paint.textSize=android.util.TypedValue.applyDimension(sp,size,dm);return paint.measureText(text)/dm.density}
            fun fit(text:String,desired:Float,budget:Float,min:Float):Float {var size=desired;while(size>min&&measure(text,size)>budget)size=(size-.5f).coerceAtLeast(min);return size}
            val rankLabel="${rank.substringBefore('•').trim()} • Lv.$level"
            val headerBudget=(width-48f).coerceAtLeast(140f)
            val rankSize=fit(rankLabel,if(shortHeight)9f else if(compact)10f else 11f,headerBudget*.54f-14f,8f)
            val brandBudget=headerBudget-measure(rankLabel,rankSize)-18f
            views.setTextViewText(R.id.widget_brand, "SYSTEM RPG")
            views.setTextViewTextSize(R.id.widget_brand,sp,fit("SYSTEM RPG",if(shortHeight)11f else if(compact)12f else 13f,brandBudget,9f))
            views.setTextViewTextSize(R.id.widget_rank_lv,sp,rankSize)
            views.setTextColor(R.id.widget_brand, Color.parseColor("#38BDF8"))
            val flame=when { streak>=365->R.drawable.flame_365;streak>=180->R.drawable.flame_180;streak>=90->R.drawable.flame_90;streak>=60->R.drawable.flame_60;streak>=30->R.drawable.flame_30;streak>=14->R.drawable.flame_14;streak>=7->R.drawable.flame_7;streak>0->R.drawable.flame_1;else->R.drawable.flame_0 }
            val dimFlame=when { streak>=365->R.drawable.flame_dim_365;streak>=180->R.drawable.flame_dim_180;streak>=90->R.drawable.flame_dim_90;streak>=60->R.drawable.flame_dim_60;streak>=30->R.drawable.flame_dim_30;streak>=14->R.drawable.flame_dim_14;streak>=7->R.drawable.flame_dim_7;streak>0->R.drawable.flame_dim_1;else->R.drawable.flame_0 }
            val todayMark = weekHistory.getOrNull(6) ?: '0'
            val achieved = last==today && todayMark=='1'
            val flameRes = if(todayMark=='2') R.drawable.flame_frozen else if(achieved) (if(streak==0) R.drawable.flame_1 else flame) else dimFlame
            val tier = when { streak>=365->8;streak>=180->7;streak>=90->6;streak>=60->5;streak>=30->4;streak>=14->3;streak>=7->2;streak>0->1;else->0 }
            val flameBitmap = android.graphics.Bitmap.createBitmap(80, 96, android.graphics.Bitmap.Config.ARGB_8888)
            val flameCanvas = android.graphics.Canvas(flameBitmap)
            val h = if(todayMark=='2') 78 else 60 + tier * 4
            val w = h * 5 / 6
            context.getDrawable(flameRes)?.mutate()?.apply { setBounds((80-w)/2, (96-h)/2, (80+w)/2, (96+h)/2); draw(flameCanvas) }
            views.setImageViewBitmap(R.id.widget_flame, flameBitmap)
            val dayWord = when {
                lang.startsWith("ja") -> "日連続"
                lang == "id" -> "HARI"
                streak == 1 -> "DAY"
                else -> "DAYS"
            }
            val streakLabel = if (lang.startsWith("ja")) "$streak$dayWord" else "$streak $dayWord"
            views.setTextViewText(R.id.widget_streak, streakLabel)
            val streakSize=fit(streakLabel,if(shortHeight)18f else if(compact)19f else 22f, minOf(120f,(width-60f)*.48f),11f)
            views.setTextViewTextSize(R.id.widget_streak,sp,streakSize)
            views.setTextColor(
                R.id.widget_streak,
                if (todayMark=='2') Color.parseColor("#7DD3FC") else if (achieved) Color.parseColor("#FB923C") else Color.parseColor("#CBD5E1")
            )

            views.setTextViewText(R.id.widget_rank_lv, "${rank.substringBefore('•').trim()} • Lv.$level")
            views.setTextColor(R.id.widget_rank_lv,accent)

            val statusText = when {
                todayMark == '2' -> when(lang) { "ja" -> "ストリーク保護"; "id" -> "Streak terlindungi"; else -> "Streak protected" }
                noQuests -> when(lang) { "ja" -> "予定クエストなし"; "id" -> "Tidak ada quest"; else -> "No scheduled quests" }
                else -> when(lang) { "ja" -> "デイリー · $dailyPct%"; "id" -> "Quest Harian · $dailyPct%"; else -> "Daily Quest · $dailyPct%" }
            }

            views.setTextViewText(R.id.widget_daily_status, statusText)
            val dailyBudget=width-65f-measure(streakLabel,streakSize)
            views.setTextViewTextSize(R.id.widget_daily_status,sp,fit(statusText,if(shortHeight)10f else if(compact)11f else 12f,dailyBudget,9f))
            views.setTextColor(
                R.id.widget_daily_status,
                Color.parseColor("#E2E8F0")
            )

            // Update Progress Bar visual sesuai persentase harian
            views.setProgressBar(R.id.widget_daily_progress, 100, dailyPct.coerceIn(0, 100), false)

            val dayLabels = when {
                lang.startsWith("en") -> arrayOf("Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun")
                lang.startsWith("ja") -> arrayOf("月", "火", "水", "木", "金", "土", "日")
                else -> arrayOf("Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min")
            }

            val dayIconIds = intArrayOf(
                R.id.day_icon_0, R.id.day_icon_1, R.id.day_icon_2,
                R.id.day_icon_3, R.id.day_icon_4, R.id.day_icon_5, R.id.day_icon_6
            )
            val dayLabelIds = intArrayOf(
                R.id.day_label_0, R.id.day_label_1, R.id.day_label_2,
                R.id.day_label_3, R.id.day_label_4, R.id.day_label_5, R.id.day_label_6
            )

            val dateIds = intArrayOf(R.id.day_date_0, R.id.day_date_1, R.id.day_date_2, R.id.day_date_3, R.id.day_date_4, R.id.day_date_5, R.id.day_date_6)
            val dateCursor = now.clone() as java.util.Calendar
            dateCursor.add(java.util.Calendar.DAY_OF_YEAR, -6)
            for (i in 0 until 7) {
                val dayIndex = (dateCursor.get(java.util.Calendar.DAY_OF_WEEK) + 5) % 7
                val mark = weekHistory.getOrNull(i) ?: '0'
                val isToday = i == todayIndex
                val color = if(isToday || mark == '1') accent else Color.parseColor("#94A3B8")
                views.setTextViewTextSize(dayLabelIds[i],sp,if(shortHeight)9f else if(compact)10f else 11f)
                views.setTextViewTextSize(dateIds[i],sp,if(shortHeight)9f else if(compact)10f else 11f)
                views.setTextViewText(dayLabelIds[i], dayLabels[dayIndex])
                views.setTextViewText(dateIds[i], dateCursor.get(java.util.Calendar.DAY_OF_MONTH).toString())
                views.setTextColor(dayLabelIds[i], color)
                views.setTextColor(dateIds[i], color)
                views.setImageViewBitmap(dayIconIds[i], calendarIcon(context, mark, isToday, accent))
                val meaning = when(mark) {
                    '1' -> when(lang) { "id" -> "Target tercapai"; "ja" -> "目標達成"; else -> "Target reached" }
                    '2' -> when(lang) { "id" -> "Freeze"; "ja" -> "保護"; else -> "Protected" }
                    '3' -> when(lang) { "id" -> "Target tidak tercapai"; "ja" -> "目標未達"; else -> "Target missed" }
                    '4' -> when(lang) { "id" -> "Tidak ada quest"; "ja" -> "予定なし"; else -> "No scheduled quests" }
                    else -> when(lang) { "id" -> "Belum ada pencapaian tercatat"; "ja" -> "達成記録なし"; else -> "No completion recorded" }
                }
                val dateFormat = java.text.SimpleDateFormat("EEE, d MMM yyyy", java.util.Locale.forLanguageTag(lang))
                views.setContentDescription(dayIconIds[i], "${dateFormat.format(dateCursor.time)} · $meaning")
                dateCursor.add(java.util.Calendar.DAY_OF_YEAR, 1)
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
