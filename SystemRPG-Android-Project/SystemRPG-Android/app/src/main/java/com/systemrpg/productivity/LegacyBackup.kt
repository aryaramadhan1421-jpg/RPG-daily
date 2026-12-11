package com.systemrpg.productivity

import android.content.Context
import android.net.Uri
import android.provider.DocumentsContract as DC
import org.json.JSONObject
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
    private val primaryName="SYSTEM-RPG-Backup.json"
    private val recoveryName="SYSTEM-RPG-Backup.previous.json"
    private val prefs=context.getSharedPreferences("v91_external_backup", Context.MODE_PRIVATE)
    private val worker=Executors.newSingleThreadScheduledExecutor()
    @Volatile private var pending: Triple<String,String,Boolean>?=null
    @Volatile private var scheduled=false
    @Volatile private var status=""
    @Volatile private var lastWrite=0L
    fun configured()=prefs.getString("tree",null)!=null
    fun enabled()=configured()&&prefs.getBoolean("autoEnabled",true)
    @Volatile private var restoreActive=false
    private var restoreTree:Uri?=null
    private var restoreReader:InputStream?=null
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
        return if(DC.getTreeDocumentId(tree).substringAfterLast('/').substringAfterLast(':')==alphaFolderName) parent else namedDirectory(tree,parent,alphaFolderName,create)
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
    @Synchronized fun pdfBegin(key:String,size:Long):Boolean {if(restoreActive||prefs.getBoolean("replacePending",false))return false;pdfAbort();val t=tree();checkAccess(t);prefix(key);require(size>0);pdfStage=File.createTempFile("pdf-backup-",".tmp",context.cacheDir);pdfStageTree=t;pdfStageKey=key;pdfStageSize=size;return true}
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
    @Synchronized fun pdfReadBegin(key:String,size:Long):Boolean {pdfReadClose();val t=restoreTree?:tree();val dir=pdfFolder(t,false)?:return false;val cr=context.contentResolver
        for((uri,name,n) in children(t,dir)){if((!name.startsWith(prefix(key)+"_")&&!key.matches(Regex("[a-f0-9]{64}")))||!name.endsWith(".pdf",true)||n!=size)continue;if(key.matches(Regex("[a-f0-9]{64}"))&&sha(cr.openInputStream(uri)?:continue)!=key)continue;pdfReader=cr.openInputStream(uri);if(pdfReader!=null)return true};return false}
    @Synchronized fun pauseForRestore(){endFolderRestore();pdfAbort();pdfReadClose();restoreActive=true;pending=null}
    @Synchronized fun beginFolderRestore(uri:Uri):Boolean {
        if(!restoreActive)return false
        val root=alphaRoot(uri,false)?:return false
        val files=children(uri,root)
        val chosen=files.firstOrNull{it.second==primaryName}?:files.firstOrNull{it.second==recoveryName}?:files.filter{it.second.startsWith(snapshotPrefix)&&it.second.endsWith(".json")}.maxByOrNull{it.second}?:return false
        require(chosen.third in 1L..(100L*1024*1024)){"Backup size unavailable or too large"}
        restoreReader=context.contentResolver.openInputStream(chosen.first)?:return false
        restoreTree=uri;return true
    }
    @Synchronized fun folderRestoreChunk():String {val r=restoreReader?:return "";val buf=ByteArray(256*1024);val n=r.read(buf);return if(n<0)"" else Base64.encodeToString(buf,0,n,Base64.NO_WRAP)}
    @Synchronized fun endFolderRestore(){try{restoreReader?.close()}catch(_:Exception){};restoreReader=null;restoreTree=null;restoreActive=false}
    @Synchronized fun pdfReadChunk():String {val r=pdfReader?:return "";val buf=ByteArray(256*1024);val n=r.read(buf);return if(n<0)"" else Base64.encodeToString(buf,0,n,Base64.NO_WRAP)}
    @Synchronized fun pdfReadClose(){try{pdfReader?.close()}catch(_:Exception){};pdfReader=null}

    fun status():String=if(!configured()) "" else if(!runCatching{checkAccess(tree());true}.getOrDefault(false)) "Auto backup · ERROR (Folder permission lost)" else status.ifBlank { "Auto backup · ${prefs.getString("last", "—")}" }
    fun details():String {
        val out=JSONObject();val selected=prefs.getString("tree",null)
        out.put("selected",selected!=null);out.put("enabled",enabled());out.put("replacePending",prefs.getBoolean("replacePending",false))
        if(selected!=null){val uri=Uri.parse(selected);val access=runCatching{checkAccess(uri);true}.getOrDefault(false);out.put("access",access)
            val folder=runCatching{DC.getTreeDocumentId(uri)}.getOrDefault("")
            out.put("folder",if(folder.substringAfterLast('/').substringAfterLast(':')==alphaFolderName)folder else if(folder.isBlank())alphaFolderName else "$folder/$alphaFolderName");out.put("last",prefs.getString("last", "")?:"");out.put("lastAt",prefs.getLong("lastAt",0L));out.put("lastMethod",prefs.getString("lastMethod","")?:"")
        };return out.toString()
    }
    @Synchronized fun select(uri:Uri){
        verifiedPdf.clear();pdfAbort();pdfReadClose();pending=null;lastWrite=0L
        val changed=prefs.getString("tree",null)!=uri.toString()
        val hasPrimary=alphaRoot(uri,false)?.let{root->children(uri,root).any{it.second==primaryName||it.second==recoveryName}}?:false
        val blocked=(changed&&hasPrimary)||(!changed&&prefs.getBoolean("replacePending",false))
        prefs.edit().apply{if(changed){remove("last");remove("lastAt");remove("lastMethod")};putString("tree",uri.toString());putBoolean("autoEnabled",!blocked);putBoolean("replacePending",blocked)}.apply()
        status=if(blocked)"Existing backup · confirmation required" else "Auto backup · …"
    }
    @Synchronized fun approveReplacement():Boolean {if(!configured()||!runCatching{checkAccess(tree());true}.getOrDefault(false))return false;return prefs.edit().putBoolean("replacePending",false).commit()}
    @Synchronized fun disable(){verifiedPdf.clear();pdfAbort();pdfReadClose();prefs.edit().putBoolean("autoEnabled",false).apply();pending=null}
    @Synchronized fun enable():Boolean {if(!configured()||prefs.getBoolean("replacePending",false)||!runCatching{checkAccess(tree());true}.getOrDefault(false))return false;prefs.edit().putBoolean("autoEnabled",true).apply();return true}
    @Synchronized fun enqueue(raw:String,force:Boolean):Boolean {
        if(restoreActive||prefs.getBoolean("replacePending",false)||(!force&&!enabled()))return false
        val tree=prefs.getString("tree",null)?:return false
        if(!runCatching{checkAccess(Uri.parse(tree));true}.getOrDefault(false))return false
        if(raw.length>100*1024*1024)return false
        pending=Triple(tree,raw,force||(pending?.third==true))
        if(force||!scheduled){scheduled=true;worker.schedule({drain()},if(force)0L else (60_000L-(System.currentTimeMillis()-lastWrite)).coerceAtLeast(0L),TimeUnit.MILLISECONDS)}
        return true
    }
    private fun drain(){
        val item=synchronized(this){val p=pending;pending=null;scheduled=false;p}?:return
        if(restoreActive||prefs.getString("tree",null)!=item.first||(!item.third&&!enabled()))return
        try { write(Uri.parse(item.first),item.second,item.third);lastWrite=System.currentTimeMillis() } catch(e:Exception){status="Auto backup · ERROR (${e.javaClass.simpleName})"}
    }
    @Synchronized private fun write(tree:Uri,raw:String,manual:Boolean){
        require(!restoreActive&&prefs.getString("tree",null)==tree.toString()){"Backup folder changed"}
        val payload=JSONObject(raw);require(payload.getString("format")=="system-rpg-v6-backup"&&payload.getInt("version")==1)
        val game=JSONObject(payload.getJSONObject("storage").getString("system_rpg_productivity_offline_v2"));game.getJSONObject("player");game.getJSONArray("quests")
        val cr=context.contentResolver;val root=alphaRoot(tree,true)?:error("Alpha backup directory unavailable")
        fun find(name:String):Uri? {val m=children(tree,root).filter{it.second==name};require(m.size<=1){"Ambiguous backup file"};return m.firstOrNull()?.first}
        fun rename(uri:Uri,name:String):Uri=DC.renameDocument(cr,uri,name)?:error("Backup rename unavailable")
        fun digest(uri:Uri)=sha(cr.openInputStream(uri)?:error("Backup read unavailable"))
        val bytes=raw.toByteArray(Charsets.UTF_8);val expected=hex(MessageDigest.getInstance("SHA-256").digest(bytes))
        // Recover an interrupted prior replacement before starting a new transaction.
        val oldRecovery=find(recoveryName)
        if(oldRecovery!=null&&find(primaryName)==null)rename(oldRecovery,primaryName)
        else if(oldRecovery!=null){error("Previous backup recovery file retained; inspect folder before retrying")}
        val stageName="SYSTEM-RPG-Backup.pending-"+System.currentTimeMillis()+".json"
        val staged=DC.createDocument(cr,root,"application/json",stageName)?:error("Backup create unavailable")
        var stage:Uri?=staged;var recovery:Uri?=null;var promoted:Uri?=null
        try {
            (cr.openOutputStream(staged,"w")?:error("output")).use{it.write(bytes)}
            require(digest(staged)==expected){"Backup verification failed"}
            find(primaryName)?.let{recovery=rename(it,recoveryName)}
            promoted=rename(staged,primaryName);stage=null
            require(find(primaryName)!=null&&digest(promoted!!)==expected){"Promoted backup verification failed"}
            // Delete only our own previous version, and only after the replacement verifies.
            recovery?.let{require(DC.deleteDocument(cr,it)){"Previous backup retained"}};recovery=null
        }catch(e:Exception){
            // Keep the previous good version if rename or validation failed. Never prune legacy backups.
            if(recovery!=null&&promoted==null&&find(primaryName)==null)runCatching{rename(recovery!!,primaryName)}
            stage?.let{runCatching{DC.deleteDocument(cr,it)}}
            throw e
        }
        status="Auto backup · $primaryName";prefs.edit().putString("last",primaryName).putLong("lastAt",System.currentTimeMillis()).putString("lastMethod",if(manual)"manual" else "auto").apply()
    }
}
