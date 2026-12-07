package com.systemrpg.productivity

import android.content.Context
import android.webkit.JavascriptInterface
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class WidgetBridge(private val context: Context) {

    @JavascriptInterface
    fun updateWidget(
        streak: Int,
        rank: String,
        level: Int,
        dailyPct: Int,
        weekHistory: String
    ) {
        val todayStr = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date())
        val prefs = context.getSharedPreferences(
            SystemStreakWidget.PREFS_NAME,
            Context.MODE_PRIVATE
        )
        prefs.edit()
            .putInt("streak", streak)
            .putString("rank", rank)
            .putInt("level", level)
            .putInt("dailyPct", dailyPct)
            .putString("weekHistory", if(weekHistory.matches(Regex("[0-4]{7}"))) weekHistory else WidgetHistory.current(prefs,todayStr))
            .putString("weekHistoryDate", todayStr)
            .putString("lastUpdatedDate", todayStr)
            .apply()

        SystemStreakWidget.updateAllWidgets(context)
    }
}

/** Never infer daily completion from a streak count. Week history is date-anchored. */
object WidgetHistory {
    fun current(p: android.content.SharedPreferences, today:String):String {
        val anchor=p.getString("weekHistoryDate",p.getString("lastUpdatedDate",""))?:""
        val fmt=SimpleDateFormat("yyyy-MM-dd",Locale.US).apply{isLenient=false}
        return try {
            val cal=java.util.Calendar.getInstance();cal.time=fmt.parse(today)?:return "0000000"
            cal.add(java.util.Calendar.DAY_OF_YEAR,-((cal.get(java.util.Calendar.DAY_OF_WEEK)+5)%7))
            val monday=fmt.format(cal.time)
            if(anchor<monday||anchor>today) "0000000" else (p.getString("weekHistory","0000000")?:"0000000").takeIf{it.matches(Regex("[0-4]{7}"))}?:"0000000"
        }catch(_:Exception){"0000000"}
    }
    fun rolling(p: android.content.SharedPreferences, today: String): String {
        val fmt = SimpleDateFormat("yyyy-MM-dd", Locale.US).apply { isLenient=false }
        return try {
            val end = java.util.Calendar.getInstance().apply { time=fmt.parse(today) ?: return "0000000" }
            val anchor = p.getString("rollingHistoryDate", "") ?: ""
            val raw = p.getString("rollingHistory", "") ?: ""
            val dates = mutableMapOf<String, Char>()
            if (anchor.isNotEmpty() && anchor <= today && raw.matches(Regex("[0-4]{7}"))) {
                val start=java.util.Calendar.getInstance().apply { time=fmt.parse(anchor) ?: return "0000000"; add(java.util.Calendar.DAY_OF_YEAR,-6) }
                raw.forEach { c -> dates[fmt.format(start.time)]=c; start.add(java.util.Calendar.DAY_OF_YEAR,1) }
            } else {
                val oldAnchor=p.getString("weekHistoryDate",p.getString("lastUpdatedDate","")) ?: ""
                val old=p.getString("weekHistory", "") ?: ""
                if(oldAnchor.isNotEmpty()&&oldAnchor<=today&&old.matches(Regex("[0-4]{7}"))) {
                    val start=java.util.Calendar.getInstance().apply { time=fmt.parse(oldAnchor) ?: return "0000000"; add(java.util.Calendar.DAY_OF_YEAR,-((get(java.util.Calendar.DAY_OF_WEEK)+5)%7)) }
                    old.forEach { c -> val date=fmt.format(start.time); if(date<=oldAnchor)dates[date]=c; start.add(java.util.Calendar.DAY_OF_YEAR,1) }
                }
            }
            end.add(java.util.Calendar.DAY_OF_YEAR,-6)
            buildString { repeat(7) { append(dates[fmt.format(end.time)] ?: '0'); end.add(java.util.Calendar.DAY_OF_YEAR,1) } }
        } catch (_:Exception) { "0000000" }
    }
    fun language(context: Context): String {
        val p = context.getSharedPreferences(SystemStreakWidget.PREFS_NAME, Context.MODE_PRIVATE)
        val saved = p.getString("uiLanguage", null)
        if (saved in setOf("id", "en", "ja")) return saved!!
        val snapshot = context.getSharedPreferences(SystemQuestWidget.PREF, Context.MODE_PRIVATE).getString("snapshot", "{}")
        val old = runCatching { org.json.JSONObject(snapshot ?: "{}").optString("lang") }.getOrDefault("")
        return if (old in setOf("id", "en", "ja")) old else "en"
    }
    fun accent(p:android.content.SharedPreferences):Int=android.graphics.Color.parseColor(when(p.getString("theme","cyber")){"solar"->"#FB923C";"crimson"->"#FB7185";"cobalt"->"#7DD3FC";"cursed"->"#C4B5FD";"emerald"->"#6EE7B7";"monarch"->"#FCD34D";else->"#22D3EE"})
}
