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

/** Theme surfaces mirrored from modern_awakening.css for launcher rendering. */
internal data class WidgetPalette(val panel: Int, val raised: Int, val ink: Int, val muted: Int, val accent: Int) {
    companion object {
        fun paint(views: android.widget.RemoteViews, id: Int, fallback: Int, color: Int?) {
            if (android.os.Build.VERSION.SDK_INT >= 31) {
                views.setInt(id, "setBackgroundResource", fallback)
                views.setColorStateList(id, "setBackgroundTintList",
                    color?.let(android.content.res.ColorStateList::valueOf))
            } else if (color != null) {
                views.setInt(id, "setBackgroundColor", color)
            } else {
                views.setInt(id, "setBackgroundResource", fallback)
            }
        }

        private val themes = mapOf(
        "ink" to Pair(
            WidgetPalette(0xff181d27.toInt(), 0xff232b38.toInt(), 0xfff3f6fc.toInt(), 0xffaeb9ca.toInt(), 0xffcbd8ed.toInt()),
            WidgetPalette(0xfff9fafd.toInt(), 0xffeff2f7.toInt(), 0xff222d40.toInt(), 0xff4c5b72.toInt(), 0xff405672.toInt())
        ),
        "obsidian" to Pair(
            WidgetPalette(0xff191a1e.toInt(), 0xff23252a.toInt(), 0xfff4f4f5.toInt(), 0xffb4b6bf.toInt(), 0xffd6d9e1.toInt()),
            WidgetPalette(0xfffafafa.toInt(), 0xfff2f2f3.toInt(), 0xff22242a.toInt(), 0xff50535c.toInt(), 0xff434b59.toInt())
        ),
        "midnight" to Pair(
            WidgetPalette(0xff172642.toInt(), 0xff203453.toInt(), 0xffeaf2ff.toInt(), 0xffacbfda.toInt(), 0xff97bff7.toInt()),
            WidgetPalette(0xfff6faff.toInt(), 0xffe9f0fc.toInt(), 0xff1d304d.toInt(), 0xff48607e.toInt(), 0xff2c5484.toInt())
        ),
        "amethyst" to Pair(
            WidgetPalette(0xff231a35.toInt(), 0xff33264a.toInt(), 0xfff5eeff.toInt(), 0xffc4b3d9.toInt(), 0xffc9a9ff.toInt()),
            WidgetPalette(0xfffaf5ff.toInt(), 0xfff2eafa.toInt(), 0xff35254a.toInt(), 0xff625179.toInt(), 0xff674293.toInt())
        ),
        "crimson-red" to Pair(
            WidgetPalette(0xff2b1921.toInt(), 0xff3c232e.toInt(), 0xfffcf0f4.toInt(), 0xffd6b3c0.toInt(), 0xfff5a0bb.toInt()),
            WidgetPalette(0xfffff6f8.toInt(), 0xfff8eaef.toInt(), 0xff472633.toInt(), 0xff775060.toInt(), 0xff9c3557.toInt())
        ),
        "emerald-green" to Pair(
            WidgetPalette(0xff132b23.toInt(), 0xff1e3b30.toInt(), 0xffe9faf2.toInt(), 0xffa9cbbd.toInt(), 0xff90d7b6.toInt()),
            WidgetPalette(0xfff5fbf7.toInt(), 0xffe9f5ee.toInt(), 0xff203c31.toInt(), 0xff4d6d60.toInt(), 0xff23694e.toInt())
        ),
        "royal-gold" to Pair(
            WidgetPalette(0xff282216.toInt(), 0xff382f1d.toInt(), 0xfffbf3e4.toInt(), 0xffcbbb9e.toInt(), 0xffe8c582.toInt()),
            WidgetPalette(0xfffffaf0.toInt(), 0xfff6efdf.toInt(), 0xff3d301b.toInt(), 0xff6e5e3d.toInt(), 0xff775616.toInt())
        ),
        "glacier" to Pair(
            WidgetPalette(0xff172d39.toInt(), 0xff223e4d.toInt(), 0xffe7f6ff.toInt(), 0xffb0ccd9.toInt(), 0xff93d5ef.toInt()),
            WidgetPalette(0xfff5fafc.toInt(), 0xffe8f4f8.toInt(), 0xff203d4d.toInt(), 0xff436473.toInt(), 0xff24637a.toInt())
        ),
        )

        fun resolve(prefs: android.content.SharedPreferences): WidgetPalette? {
            val palette = themes[prefs.getString("theme", "cyber")] ?: return null
            return if (prefs.getString("mode", "dark") == "light") palette.second else palette.first
        }
    }
}
