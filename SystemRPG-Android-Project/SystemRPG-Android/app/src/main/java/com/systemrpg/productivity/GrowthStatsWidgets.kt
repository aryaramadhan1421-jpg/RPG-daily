package com.systemrpg.productivity

import android.app.Activity
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.SharedPreferences
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Color
import android.os.Bundle
import android.view.View
import android.widget.ArrayAdapter
import android.widget.Button
import android.widget.LinearLayout
import android.widget.RemoteViews
import android.widget.ScrollView
import android.widget.Spinner
import android.widget.TextView
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale

/** Separate, read-only projection of committed app data. Config only affects individual new widgets. */
object GrowthStatsWidgets {
    private val cellIds = intArrayOf(R.id.gw_cell0,R.id.gw_cell1,R.id.gw_cell2,R.id.gw_cell3)
    private val labelIds = intArrayOf(R.id.gw_label0,R.id.gw_label1,R.id.gw_label2,R.id.gw_label3)
    private val valueIds = intArrayOf(R.id.gw_value0,R.id.gw_value1,R.id.gw_value2,R.id.gw_value3)
    private val unitIds = intArrayOf(R.id.gw_unit0,R.id.gw_unit1,R.id.gw_unit2,R.id.gw_unit3)
    private val dayIds = intArrayOf(R.id.gw_day0,R.id.gw_day1,R.id.gw_day2,R.id.gw_day3,R.id.gw_day4,R.id.gw_day5,R.id.gw_day6)
    private val dayLabelIds = intArrayOf(R.id.gw_day_label0,R.id.gw_day_label1,R.id.gw_day_label2,R.id.gw_day_label3,R.id.gw_day_label4,R.id.gw_day_label5,R.id.gw_day_label6)
    private val dayValueIds = intArrayOf(R.id.gw_day_val0,R.id.gw_day_val1,R.id.gw_day_val2,R.id.gw_day_val3,R.id.gw_day_val4,R.id.gw_day_val5,R.id.gw_day_val6)
    val metrics = listOf("level","streak","gold","daily","focus","hp","mastery","reading")
    private val defaults = listOf("streak","focus","daily","gold")
    private fun prefs(context: Context) = context.getSharedPreferences(SystemStreakWidget.PREFS_NAME, Context.MODE_PRIVATE)
    private fun configs(context: Context) = context.getSharedPreferences("SystemRpgGrowthWidgetConfig", Context.MODE_PRIVATE)
    private fun dateFmt() = SimpleDateFormat("yyyy-MM-dd",Locale.US)
    private fun today() = dateFmt().format(Date())
    private fun weekStart():String { val c=Calendar.getInstance();c.add(Calendar.DAY_OF_YEAR,-((c.get(Calendar.DAY_OF_WEEK)+5)%7));return dateFmt().format(c.time) }
    fun snapshot(p: SharedPreferences): JSONObject = runCatching { JSONObject(p.getString("r369Stats", "{}") ?: "{}") }.getOrDefault(JSONObject())
    private fun number(j:JSONObject,k:String):Double? = j.optDouble(k,Double.NaN).takeIf { it.isFinite() && it>=0 && it<=1e15 }
    fun dailyCounts(j:JSONObject):String? { val n=number(j,"done")?.toInt()?:return null;val total=number(j,"total")?.toInt()?:return null;return if(total>0&&n<=total) "$n/$total" else null }
    @Synchronized fun avatar(context: Context, key:String):Bitmap? {
        if (!key.matches(Regex("(kaze|ryujin|alden|shirayuki|ayame|mizuki)-[0-6]"))) return null
        if (cachedKey==key && cachedAvatar!=null) return cachedAvatar
        val bitmap=runCatching {
            context.assets.open("images/hunter-evolution/$key.webp").use { stream -> BitmapFactory.decodeStream(stream,null,BitmapFactory.Options().apply { inSampleSize=2 }) }
        }.getOrNull() ?: return null
        // Bound IPC size; never read a personal photo or arbitrary file path.
        val scale = minOf(1.0, 96.0/maxOf(bitmap.width,bitmap.height))
        val result = if (scale<1) Bitmap.createScaledBitmap(bitmap,maxOf(1,(bitmap.width*scale).toInt()),maxOf(1,(bitmap.height*scale).toInt()),true) else bitmap
        cachedKey=key;cachedAvatar=result;return result
    }
    private var cachedKey=""
    private var cachedAvatar:Bitmap?=null
    fun tr(lang:String,id:String,en:String,ja:String):String=when(lang){"id"->id;"ja"->ja;else->en}
    fun label(lang:String,key:String)=when(key){
        "level"->tr(lang,"Level","Level","レベル")
        "streak"->tr(lang,"Streak","Streak","連続日数")
        "gold"->tr(lang,"Gold","Gold","ゴールド")
        "daily"->tr(lang,"Harian","Daily","デイリー")
        "focus"->tr(lang,"Focus","Focus","集中")
        "hp"->"HP"
        "mastery"->tr(lang,"Skill","Mastery","スキル")
        "reading"->tr(lang,"Buku","Reading","読書")
        else->"—"
    }
    private data class Stat(val value:String,val detail:String,val color:Int)
    private fun compact(v:Double?,lang:String):String {
        if(v==null)return "—"
        val loc=when(lang){"id"->Locale("id","ID");"ja"->Locale.JAPAN;else->Locale.US}
        return when {
            v>=1e12->String.format(loc,"%.1fT",v/1e12)
            v>=1e9->String.format(loc,"%.1fB",v/1e9)
            v>=1e6->String.format(loc,"%.1fM",v/1e6)
            v>=1e4->String.format(loc,"%.1fK",v/1e3)
            else->java.text.NumberFormat.getIntegerInstance(loc).format(v.toLong())
        }
    }
    private fun stat(context:Context,key:String,p:SharedPreferences,j:JSONObject,lang:String,palette:WidgetPalette?):Stat {
        val fresh=j.optString("date")==today();val current=p.getString("lastUpdatedDate","")==today()
        val light=p.getString("mode","dark")=="light"
        val accent=palette?.accent?:WidgetHistory.accent(p)
        val warm=Color.parseColor(if(light)"#94500A" else "#FB923C")
        val green=Color.parseColor(if(light)"#176244" else "#86EFAC")
        return when(key){
            "level"->Stat(compact(p.getInt("level",1).toDouble(),lang),if(number(j,"xp")!=null&&number(j,"xpGoal")!=null) "${compact(number(j,"xp"),lang)}/${compact(number(j,"xpGoal"),lang)} XP" else "XP",accent)
            "streak"->Stat(compact(p.getInt("streak",0).toDouble(),lang),tr(lang,"Hari","Days","日"),warm)
            "gold"->Stat(compact(number(j,"gold"),lang),tr(lang,"Saldo","Balance","残高"),Color.parseColor(if(light)"#8A630C" else "#FBBF24"))
            "daily"->Stat(if(current&&fresh&&number(j,"total")?.let{it>0}==true) "${p.getInt("dailyPct",0).coerceIn(0,100)}%" else "—",if(fresh)dailyCounts(j)?:tr(lang,"Tanpa data","No data","データなし") else tr(lang,"Hari ini","Today","今日"),accent)
            "focus"->Stat(compact(if(fresh)number(j,"focus")else null,lang),tr(lang,"Menit hari ini","Min today","今日の分"),palette?.accent?:Color.parseColor("#C4B5FD"))
            "hp"->Stat(compact(p.getInt("hp",100).toDouble(),lang),"/ ${p.getInt("maxHp",100).coerceAtLeast(1)} HP",Color.parseColor(if(light)"#9C354E" else "#FCA5A5"))
            "mastery"->Stat(compact(number(j,"mastery"),lang),tr(lang,"Skill tercatat","Tracked skills","記録スキル"),green)
            "reading"->Stat(compact(number(j,"reading"),lang),tr(lang,"Buku ditandai","Bookmarked","保存した本"),warm)
            else->Stat("—","",accent)
        }
    }
    fun choices(context:Context,id:Int,count:Int):List<String> = (0 until count).map { n -> configs(context).getString("$id:$n",defaults[n])?.takeIf{it in metrics}?:defaults[n] }
    fun saveChoices(context:Context,id:Int,keys:List<String>){ val e=configs(context).edit();keys.forEachIndexed{i,k->if(k in metrics)e.putString("$id:$i",k)};e.apply() }
    fun delete(context:Context,id:Int){val e=configs(context).edit();repeat(4){e.remove("$id:$it")};e.apply()}
    fun providerCount(context:Context,id:Int):Int=when(AppWidgetManager.getInstance(context).getAppWidgetInfo(id)?.provider?.className){SystemGrowthSingleWidget::class.java.name->1;SystemGrowthGridWidget::class.java.name->4;else->0}
    private fun finish(context:Context,manager:AppWidgetManager,id:Int,views:RemoteViews){
        val intent=Intent(context,MainActivity::class.java).apply{flags=Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP}
        val pending=PendingIntent.getActivity(context,id,intent,PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
        views.setOnClickPendingIntent(R.id.gw_root,pending);manager.updateAppWidget(id,views)
    }
    fun render(context:Context,manager:AppWidgetManager,id:Int,count:Int){
        val p=prefs(context);val j=snapshot(p);val palette=WidgetPalette.resolve(p);val lang=WidgetHistory.language(context)
        val views=RemoteViews(context.packageName,if(count==1)R.layout.widget_growth_single else R.layout.widget_growth_grid)
        WidgetPalette.paint(views,R.id.gw_root,R.drawable.widget_bg_cyber,palette?.panel)
        choices(context,id,count).forEachIndexed{i,key->
            val s=stat(context,key,p,j,lang,palette)
            WidgetPalette.paint(views,cellIds[i],R.drawable.widget_bg_cyber,palette?.raised)
            val glyph=when(key){"level"->"↑";"streak"->"◆";"gold"->"◉";"daily"->"✓";"focus"->"◷";"hp"->"♥";"mastery"->"◎";else->"▤"}
            views.setTextViewText(labelIds[i],if(count==1)label(lang,key) else "$glyph ${label(lang,key)}");views.setTextViewText(valueIds[i],s.value);views.setTextViewText(unitIds[i],s.detail)
            views.setTextColor(labelIds[i],palette?.ink?:Color.parseColor("#DCE7F4"));views.setTextColor(unitIds[i],palette?.muted?:Color.parseColor("#A6B5CA"));views.setTextColor(valueIds[i],s.color)
            if(count==1){val height=manager.getAppWidgetOptions(id).getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT,50);views.setViewVisibility(unitIds[i],if(height>=68)View.VISIBLE else View.GONE)}
        }
        finish(context,manager,id,views)
    }
    fun renderWeek(context:Context,manager:AppWidgetManager,id:Int){
        val p=prefs(context);val j=snapshot(p);val palette=WidgetPalette.resolve(p);val lang=WidgetHistory.language(context)
        val light=p.getString("mode","dark")=="light";val ink=palette?.ink?:Color.parseColor("#E2E8F0");val muted=palette?.muted?:Color.parseColor("#A6B5CA")
        val views=RemoteViews(context.packageName,R.layout.widget_growth_week)
        WidgetPalette.paint(views,R.id.gw_root,R.drawable.widget_bg_cyber,palette?.panel)
        views.setTextViewText(R.id.gw_week_title,tr(lang,"AKTIVITAS MINGGUAN","WEEKLY ACTIVITY","週間アクティビティ"));views.setTextColor(R.id.gw_week_title,ink)
        val days=when(lang){"id"->listOf("Sen","Sel","Rab","Kam","Jum","Sab","Min");"ja"->listOf("月","火","水","木","金","土","日");else->listOf("M","T","W","T","F","S","S")}
        val week=if(j.optString("weekStart")==weekStart())j.optJSONArray("week") else null
        val values=mutableListOf<Int>();var achieved=0;var knownTargets=0
        for(i in 0..6){
            val item=week?.optJSONObject(i);val pct=item?.optInt("pct",-1)?.takeIf{it in 0..100};val threshold=item?.optInt("target",-1)?.takeIf{it in 1..100}
            if(pct!=null){values.add(pct);if(threshold!=null){knownTargets++;if(pct>=threshold)achieved++}}
            views.setTextViewText(dayLabelIds[i],days[i]);views.setTextColor(dayLabelIds[i],muted)
            views.setTextViewText(dayValueIds[i],if(pct==null)"—" else "$pct%")
            val color=when {pct==null->palette?.raised?:Color.parseColor("#263244");pct>=90->Color.parseColor(if(light)"#BCE9CB" else "#166534");pct>=70->Color.parseColor(if(light)"#D3EDD9" else "#24563D");pct>=50->Color.parseColor(if(light)"#E5ECD4" else "#415643");else->Color.parseColor(if(light)"#EEE5D0" else "#4B4436")}
            views.setInt(dayIds[i],"setBackgroundColor",color);views.setTextColor(dayValueIds[i],if(pct==null)muted else ink)
        }
        val summary=if(values.isEmpty())tr(lang,"Belum ada data","No recorded data","記録なし")else tr(lang,"Target","Target","目標")+" ${if(knownTargets>0)"$achieved/$knownTargets" else "—"} · "+tr(lang,"Rata-rata","Average","平均")+" ${kotlin.math.round(values.average()).toInt()}%"
        views.setTextViewText(R.id.gw_week_summary,summary);views.setTextColor(R.id.gw_week_summary,muted)
        finish(context,manager,id,views)
    }
    fun updateAll(context:Context){
        val manager=AppWidgetManager.getInstance(context)
        for((cls,count) in listOf(SystemGrowthGridWidget::class.java to 4,SystemGrowthSingleWidget::class.java to 1,SystemGrowthWeekWidget::class.java to 0)){
            for(id in manager.getAppWidgetIds(ComponentName(context,cls)))runCatching{if(count==0)renderWeek(context,manager,id)else render(context,manager,id,count)}
        }
    }
}

abstract class GrowthStatsProvider(private val count:Int):AppWidgetProvider(){
    override fun onUpdate(context:Context,manager:AppWidgetManager,ids:IntArray){ids.forEach{id->if(count==0)GrowthStatsWidgets.renderWeek(context,manager,id)else GrowthStatsWidgets.render(context,manager,id,count)}}
    override fun onAppWidgetOptionsChanged(context:Context,manager:AppWidgetManager,id:Int,newOptions:Bundle){onUpdate(context,manager,intArrayOf(id))}
    override fun onDeleted(context:Context,ids:IntArray){ids.forEach{GrowthStatsWidgets.delete(context,it)}}
}
class SystemGrowthGridWidget:GrowthStatsProvider(4)
class SystemGrowthSingleWidget:GrowthStatsProvider(1)
class SystemGrowthWeekWidget:GrowthStatsProvider(0)

/** Launcher-driven, per-widget configuration. No access to player save or photos. */
class GrowthWidgetConfigActivity:Activity(){
    override fun onCreate(savedInstanceState:Bundle?){
        super.onCreate(savedInstanceState)
        val id=intent.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID,AppWidgetManager.INVALID_APPWIDGET_ID)
        setResult(RESULT_CANCELED,Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID,id))
        val count=GrowthStatsWidgets.providerCount(this,id)
        if(id==AppWidgetManager.INVALID_APPWIDGET_ID||count==0){finish();return}
        val lang=WidgetHistory.language(this);val p=getSharedPreferences(SystemStreakWidget.PREFS_NAME,Context.MODE_PRIVATE);val palette=WidgetPalette.resolve(p)
        val root=LinearLayout(this).apply{orientation=LinearLayout.VERTICAL;setPadding(24,24,24,24);setBackgroundColor(palette?.panel?:Color.parseColor("#172642"))}
        val ink=palette?.ink?:Color.WHITE
        fun text(s:String,size:Float)=TextView(this).apply{text=s;textSize=size;setTextColor(ink);setPadding(0,10,0,8)}
        root.addView(text(GrowthStatsWidgets.tr(lang,"Pilih statistik widget","Choose widget statistics","ウィジェット統計を選択"),20f))
        val keys=GrowthStatsWidgets.metrics;val selected=GrowthStatsWidgets.choices(this,id,count)
        val spinners=(0 until count).map{i->
            root.addView(text(GrowthStatsWidgets.tr(lang,"Kotak","Slot","枠")+" ${i+1}",14f))
            Spinner(this).apply{
                adapter=ArrayAdapter(this@GrowthWidgetConfigActivity,android.R.layout.simple_spinner_dropdown_item,keys.map{GrowthStatsWidgets.label(lang,it)})
                setSelection(keys.indexOf(selected[i]).coerceAtLeast(0));root.addView(this,LinearLayout.LayoutParams(-1,-2))
            }
        }
        root.addView(Button(this).apply{text=GrowthStatsWidgets.tr(lang,"Simpan widget","Save widget","保存");setOnClickListener{
            GrowthStatsWidgets.saveChoices(this@GrowthWidgetConfigActivity,id,spinners.map{keys[it.selectedItemPosition.coerceIn(0,keys.lastIndex)]})
            GrowthStatsWidgets.render(this@GrowthWidgetConfigActivity,AppWidgetManager.getInstance(this@GrowthWidgetConfigActivity),id,count)
            setResult(RESULT_OK,Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID,id));finish()
        }})
        root.addView(Button(this).apply{text=GrowthStatsWidgets.tr(lang,"Batal","Cancel","キャンセル");setOnClickListener{finish()}})
        setContentView(ScrollView(this).apply{addView(root)})
    }
}
