package com.systemrpg.productivity

import android.content.Context
import android.net.Uri
import android.provider.DocumentsContract as DC
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit

/** User-selected shared folder; internal atomic save remains authoritative. */
class LegacyBackup(private val context: Context) {
    private val prefs=context.getSharedPreferences("v91_external_backup", Context.MODE_PRIVATE)
    private val worker=Executors.newSingleThreadScheduledExecutor()
    @Volatile private var pending: Pair<String,String>?=null
    @Volatile private var scheduled=false
    @Volatile private var status=""
    @Volatile private var lastWrite=0L
    fun enabled()=prefs.getString("tree",null)!=null
    fun status():String=if(!enabled()) "" else status.ifBlank { "Auto backup · ${prefs.getString("last", "—")}" }
    @Synchronized fun select(uri:Uri){prefs.edit().putString("tree",uri.toString()).apply();pending=null;lastWrite=0L;status="Auto backup · …"}
    @Synchronized fun disable(){prefs.edit().remove("tree").apply();pending=null;status=""}
    @Synchronized fun enqueue(raw:String,force:Boolean):Boolean {
        val tree=prefs.getString("tree",null)?:return false
        if(raw.length>100*1024*1024)return false
        pending=tree to raw
        if(!scheduled){scheduled=true;worker.schedule({drain()},if(force)0L else (60_000L-(System.currentTimeMillis()-lastWrite)).coerceAtLeast(0L),TimeUnit.MILLISECONDS)}
        return true
    }
    private fun drain(){
        val item=synchronized(this){val p=pending;pending=null;scheduled=false;p}?:return
        if(prefs.getString("tree",null)!=item.first)return
        try { write(Uri.parse(item.first),item.second);lastWrite=System.currentTimeMillis() } catch(e:Exception){status="Auto backup · ERROR (${e.javaClass.simpleName})"}
    }
    private fun write(tree:Uri,raw:String){
        val payload=JSONObject(raw);require(payload.getString("format")=="system-rpg-v6-backup"&&payload.getInt("version")==1)
        val game=JSONObject(payload.getJSONObject("storage").getString("system_rpg_productivity_offline_v2"));game.getJSONObject("player");game.getJSONArray("quests")
        val cr=context.contentResolver;val root=DC.buildDocumentUriUsingTree(tree,DC.getTreeDocumentId(tree))
        val name="SYSTEM-RPG-auto-"+SimpleDateFormat("yyyy-MM-dd_HHmmss_SSS",Locale.US).format(Date())+".json"
        val dest=DC.createDocument(cr,root,"application/json",name)?:error("create")
        val bytes=raw.toByteArray(Charsets.UTF_8)
        try {
            (cr.openOutputStream(dest,"w")?:error("output")).use { it.write(bytes) }
            val digest=java.security.MessageDigest.getInstance("SHA-256")
            (cr.openInputStream(dest)?:error("input")).use { stream -> val buf=ByteArray(65536);while(true){val n=stream.read(buf);if(n<0)break;digest.update(buf,0,n)} }
            require(digest.digest().contentEquals(java.security.MessageDigest.getInstance("SHA-256").digest(bytes)))
        } catch(e:Exception){try{DC.deleteDocument(cr,dest)}catch(_:Exception){};throw e}
        status="Auto backup · $name";prefs.edit().putString("last",name).apply()
        // Keep latest two overall and one snapshot per day for seven distinct days.
        val children=DC.buildChildDocumentsUriUsingTree(tree,DC.getTreeDocumentId(tree))
        val entries=mutableListOf<Pair<String,String>>()
        cr.query(children,arrayOf(DC.Document.COLUMN_DOCUMENT_ID,DC.Document.COLUMN_DISPLAY_NAME),null,null,null)?.use { c -> while(c.moveToNext()){val n=c.getString(1)?:continue;if(n.matches(Regex("SYSTEM-RPG-auto-[0-9]{4}-[0-9]{2}-[0-9]{2}_[0-9]{6}_[0-9]{3}\\.json")))entries.add(n to c.getString(0))} }
        val sorted=entries.sortedByDescending{it.first};val keep=sorted.take(2).map{it.second}.toMutableSet();keep.addAll(sorted.distinctBy{it.first.take(26)}.take(7).map{it.second})
        sorted.filter{it.second !in keep}.forEach{try{DC.deleteDocument(cr,DC.buildDocumentUriUsingTree(tree,it.second))}catch(_:Exception){}}
    }
}
