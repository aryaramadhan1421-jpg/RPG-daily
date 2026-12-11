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
import java.io.File
import java.io.InputStream
import android.util.Base64
import java.security.MessageDigest

/** User-selected shared folder; internal atomic save remains authoritative. */
class LegacyBackup(private val context: Context) {
    private val alphaFolderName="SYSTEM RPG Alpha Backup"
    private val snapshotPrefix="SYSTEM-RPG-Alpha-auto-"
    private val prefs=context.getSharedPreferences("v91_external_backup", Context.MODE_PRIVATE)
    private val worker=Executors.newSingleThreadScheduledExecutor()
    @Volatile private var pending: Pair<String,String>?=null
    @Volatile private var scheduled=false
    @Volatile private var status=""
    @Volatile private var lastWrite=0L
    fun enabled()=prefs.getString("tree",null)!=null
    private fun tree():Uri=Uri.parse(prefs.getString("tree",null)?:error("No backup folder"))
    private fun checkAccess(tree:Uri){require(context.contentResolver.persistedUriPermissions.any{it.uri==tree&&it.isReadPermission&&it.isWritePermission}){"Folder permission lost"}}
    private fun children(tree:Uri,parent:Uri):List<Triple<Uri,String,Long>> {
        val cr=context.contentResolver;val result=mutableListOf<Triple<Uri,String,Long>>()
        val uri=DC.buildChildDocumentsUriUsingTree(tree,DC.getDocumentId(parent))
        cr.query(uri,arrayOf(DC.Document.COLUMN_DOCUMENT_ID,DC.Document.COLUMN_DISPLAY_NAME,DC.Document.COLUMN_SIZE),null,null,null)?.use{c->while(c.moveToNext()){result.add(Triple(DC.buildDocumentUriUsingTree(tree,c.getString(0)),c.getString(1)?:"",if(c.isNull(2)) -1L else c.getLong(2)))}}?:error("Folder unavailable")
        return result
    }
    // Never write or prune snapshots in the user-selected parent folder.
    @Synchronized private fun alphaRoot(tree:Uri,create:Boolean):Uri? {
        checkAccess(tree)
        val parent=DC.buildDocumentUriUsingTree(tree,DC.getTreeDocumentId(tree))
        return namedDirectory(tree,parent,alphaFolderName,create)
    }
    private fun namedDirectory(tree:Uri,parent:Uri,name:String,create:Boolean):Uri? {
        val cr=context.contentResolver
        val matches=children(tree,parent).filter{it.second==name}
        require(matches.size<=1){"Ambiguous backup directory"}
        if(matches.isNotEmpty()) {
            val uri=matches.single().first
            require(cr.getType(uri)==DC.Document.MIME_TYPE_DIR){"Backup path is not a directory"}
            return uri
        }
        if(!create)return null
        val uri=DC.createDocument(cr,parent,DC.Document.MIME_TYPE_DIR,name)?:error("Backup directory unavailable")
        require(cr.getType(uri)==DC.Document.MIME_TYPE_DIR){"Backup directory unavailable"}
        return uri
    }
    private fun pdfFolder(tree:Uri,create:Boolean):Uri? {
        val root=alphaRoot(tree,create)?:return null
        return namedDirectory(tree,root,"PDF Library Alpha",create)
    }
    private fun hex(bytes:ByteArray)=bytes.joinToString(""){"%02x".format(it.toInt() and 255)}
    private fun prefix(key:String):String {require(key.isNotBlank()&&key.length<=256);return hex(MessageDigest.getInstance("SHA-256").digest(key.toByteArray(Charsets.UTF_8)))}
    private fun sha(input:InputStream):String {val d=MessageDigest.getInstance("SHA-256");input.use{val buf=ByteArray(65536);while(true){val n=it.read(buf);if(n<0)break;d.update(buf,0,n)}};return hex(d.digest())}
    private fun pdfName(key:String,name:String):String {val clean=name.removeSuffix(".pdf").replace(Regex("[^\\p{L}\\p{N} ._-]"),"_").trim().take(70).ifBlank{"Book"};return if(key.matches(Regex("[a-f0-9]{64}"))) clean+".pdf" else prefix(key)+"_"+clean+".pdf"}
    private val verifiedPdf=mutableSetOf<String>()
    private var pdfStage:File?=null
    private var pdfStageTree:Uri?=null
    private var pdfStageKey=""
    private var pdfStageSize=0L
    private var pdfReader:InputStream?=null
    @Synchronized fun pdfInventory():String {val t=tree();val dir=pdfFolder(t,true)?:error("PDF folder unavailable");val out=JSONObject();for((_,name,size) in children(t,dir)){if(name.matches(Regex("[a-f0-9]{64}_.*\\.pdf"))&&size>=0)out.put(name.take(64),size)};return out.toString()}
    @Synchronized fun pdfHas(key:String,size:Long):Boolean {val t=tree();val cache=t.toString()+"|"+key+"|"+size;if(cache in verifiedPdf)return true;val dir=pdfFolder(t,false)?:return false;val cr=context.contentResolver;for((uri,name,n) in children(t,dir)){if((!name.startsWith(prefix(key)+"_")&&!key.matches(Regex("[a-f0-9]{64}")))||!name.endsWith(".pdf",true)||n!=size)continue;if(key.matches(Regex("[a-f0-9]{64}"))&&sha(cr.openInputStream(uri)?:continue)!=key)continue;verifiedPdf.add(cache);return true};return false}
    @Synchronized fun pdfBegin(key:String,size:Long):Boolean {pdfAbort();val t=tree();checkAccess(t);prefix(key);require(size>0);pdfStage=File.createTempFile("pdf-backup-",".tmp",context.cacheDir);pdfStageTree=t;pdfStageKey=key;pdfStageSize=size;return true}
    @Synchronized fun pdfAppend(data:String):Boolean {val f=pdfStage?:return false;require(data.length<=400000);val bytes=Base64.decode(data,Base64.DEFAULT);require(f.length()+bytes.size<=pdfStageSize);f.appendBytes(bytes);return true}
    @Synchronized fun pdfAbort(){pdfStage?.delete();pdfStage=null;pdfStageTree=null;pdfStageKey="";pdfStageSize=0L}
    @Synchronized fun pdfFinish(name:String):Boolean {
        val f=pdfStage?:return false;val t=pdfStageTree?:return false;val key=pdfStageKey;val size=pdfStageSize
        try {require(tree()==t&&f.length()==size);val hash=sha(f.inputStream());if(key.matches(Regex("[a-f0-9]{64}")))require(hash==key){"PDF checksum mismatch"}
            val dir=pdfFolder(t,true)?:error("PDF folder unavailable");val cr=context.contentResolver
            val existing=children(t,dir).filter{(it.second.startsWith(prefix(key)+"_")||key.matches(Regex("[a-f0-9]{64}")))&&it.second.endsWith(".pdf",true)&&it.third==size}
            for((uri,_,_) in existing){if(sha(cr.openInputStream(uri)?:continue)==hash){verifiedPdf.add(t.toString()+"|"+key+"|"+size);return true}}
            val dest=DC.createDocument(cr,dir,"application/pdf",pdfName(key,name))?:error("PDF create failed")
            try{(cr.openOutputStream(dest,"w")?:error("PDF output failed")).use{out->f.inputStream().use{it.copyTo(out)}};require(sha(cr.openInputStream(dest)?:error("PDF read failed"))==hash){"PDF checksum mismatch"}}
            catch(e:Exception){try{DC.deleteDocument(cr,dest)}catch(_:Exception){};throw e};verifiedPdf.add(t.toString()+"|"+key+"|"+size);return true
        }finally{pdfAbort()}
    }
    @Synchronized fun pdfReadBegin(key:String,size:Long):Boolean {pdfReadClose();val t=tree();val dir=pdfFolder(t,false)?:return false;val cr=context.contentResolver
        for((uri,name,n) in children(t,dir)){if((!name.startsWith(prefix(key)+"_")&&!key.matches(Regex("[a-f0-9]{64}")))||!name.endsWith(".pdf",true)||n!=size)continue;if(key.matches(Regex("[a-f0-9]{64}"))&&sha(cr.openInputStream(uri)?:continue)!=key)continue;pdfReader=cr.openInputStream(uri);if(pdfReader!=null)return true};return false}
    @Synchronized fun pdfReadChunk():String {val r=pdfReader?:return "";val buf=ByteArray(256*1024);val n=r.read(buf);return if(n<0)"" else Base64.encodeToString(buf,0,n,Base64.NO_WRAP)}
    @Synchronized fun pdfReadClose(){try{pdfReader?.close()}catch(_:Exception){};pdfReader=null}

    fun status():String=if(!enabled()) "" else if(!runCatching{checkAccess(tree());true}.getOrDefault(false)) "Auto backup · ERROR (Folder permission lost)" else status.ifBlank { "Auto backup · ${prefs.getString("last", "—")}" }
    fun details():String {
        val out=JSONObject();val selected=prefs.getString("tree",null)
        out.put("selected",selected!=null)
        if(selected!=null){val uri=Uri.parse(selected);val access=runCatching{checkAccess(uri);true}.getOrDefault(false);out.put("access",access)
            val folder=runCatching{DC.getTreeDocumentId(uri)}.getOrDefault("")
            out.put("folder",if(folder.isBlank())alphaFolderName else "$folder/$alphaFolderName");out.put("last",prefs.getString("last", "")?:"")
        };return out.toString()
    }
    @Synchronized fun select(uri:Uri){verifiedPdf.clear();pdfAbort();pdfReadClose();prefs.edit().apply { if(prefs.getString("tree",null)!=uri.toString()) remove("last");putString("tree",uri.toString()) }.apply();pending=null;lastWrite=0L;status="Auto backup · …"}
    @Synchronized fun disable(){verifiedPdf.clear();pdfAbort();pdfReadClose();prefs.edit().remove("tree").apply();pending=null;status=""}
    @Synchronized fun enqueue(raw:String,force:Boolean):Boolean {
        val tree=prefs.getString("tree",null)?:return false
        if(!runCatching{checkAccess(Uri.parse(tree));true}.getOrDefault(false))return false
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
        val cr=context.contentResolver;val root=alphaRoot(tree,true)?:error("Alpha backup directory unavailable")
        val name=snapshotPrefix+SimpleDateFormat("yyyy-MM-dd_HHmmss_SSS",Locale.US).format(Date())+".json"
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
        val children=DC.buildChildDocumentsUriUsingTree(tree,DC.getDocumentId(root))
        val entries=mutableListOf<Pair<String,String>>()
        cr.query(children,arrayOf(DC.Document.COLUMN_DOCUMENT_ID,DC.Document.COLUMN_DISPLAY_NAME),null,null,null)?.use { c -> while(c.moveToNext()){val n=c.getString(1)?:continue;if(n.matches(Regex(Regex.escape(snapshotPrefix)+"[0-9]{4}-[0-9]{2}-[0-9]{2}_[0-9]{6}_[0-9]{3}\\.json")))entries.add(n to c.getString(0))} }
        val sorted=entries.sortedByDescending{it.first};val keep=sorted.take(2).map{it.second}.toMutableSet();keep.addAll(sorted.distinctBy{it.first.take(snapshotPrefix.length+10)}.take(7).map{it.second})
        sorted.filter{it.second !in keep}.forEach{try{DC.deleteDocument(cr,DC.buildDocumentUriUsingTree(tree,it.second))}catch(_:Exception){}}
    }
}
