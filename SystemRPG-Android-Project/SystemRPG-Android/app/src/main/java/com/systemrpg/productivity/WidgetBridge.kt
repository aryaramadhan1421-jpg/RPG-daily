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
    fun accent(p:android.content.SharedPreferences):Int=android.graphics.Color.parseColor(when(p.getString("theme","cyber")){"solar"->"#FB923C";"crimson"->"#FB7185";"cobalt"->"#7DD3FC";"cursed"->"#C4B5FD";"emerald"->"#6EE7B7";"monarch"->"#FCD34D";else->"#22D3EE"})
}
