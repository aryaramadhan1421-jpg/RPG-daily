package com.systemrpg.productivity

import android.app.*
import android.content.*
import android.media.*
import android.media.session.MediaSession
import android.media.session.PlaybackState
import android.os.*
import org.json.JSONObject
import org.json.JSONArray
import java.io.File

/** Framework MediaSession + MediaPlayer: local tracks, no network or third-party dependencies. */
class HunterMusicService: Service() {
    companion object {
        private const val ID=88202
        private const val CHANNEL="rpg_alpha_music_v88"
        @Volatile var snapshot="{}"; private set
        @Volatile private var instance:HunterMusicService?=null
        fun dispatch(command:String,arg:String):Boolean { val s=instance?:return false; s.handler.post { s.command(command,arg) };return true }
    }
    data class Track(val id:String,val name:String,val file:String)
    private val handler=Handler(Looper.getMainLooper())
    private lateinit var session:MediaSession
    private lateinit var audio:AudioManager
    private var player:MediaPlayer?=null
    private var loadedId="";private var lastPositionSave=0L;private var requestedPosition:Long?=null
    private val positions by lazy { getSharedPreferences("rpg_music_positions_v1",Context.MODE_PRIVATE) }
    private fun rememberPosition(){if(!ready||!loadedId.startsWith("p-"))return;try{val p=player?:return;val pos=p.currentPosition;positions.edit().putInt(loadedId,if(pos>=p.duration-500)0 else pos).apply()}catch(_:Exception){}}
    private fun seek(pos:Long){if(!ready)return;try{val p=player?:return;p.seekTo(pos.coerceIn(0,p.duration.toLong()).toInt());publish()}catch(_:Exception){}}

    private var tracks=listOf<Track>();private var index=0;private var repeat="all";private var shuffle=false;private var volume=.45f
    private var fade=false;private var desired=false;private var ready=false;private var remaining=3600000L;private var startedAt=0L;private var error=false;private var lang="id";private var focusHeld=false;private var resumeAfterFocus=false;private var focusRequest:AudioFocusRequest?=null
    private val attrs=AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build()
    private val focusListener=AudioManager.OnAudioFocusChangeListener { event -> handler.post { when(event){AudioManager.AUDIOFOCUS_LOSS->{resumeAfterFocus=false;pause();abandonFocus()};AudioManager.AUDIOFOCUS_LOSS_TRANSIENT,AudioManager.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK->{resumeAfterFocus=desired;pause(false)};AudioManager.AUDIOFOCUS_GAIN->{if(resumeAfterFocus){resumeAfterFocus=false;play()}}} } }
    private val noisy=object:BroadcastReceiver(){override fun onReceive(c:Context,i:Intent){resumeAfterFocus=false;pause()}}
    private fun applyVolume(){val gain=if(fade&&left()!=Long.MAX_VALUE) (left()/15000f).coerceIn(0f,1f) else 1f;try{player?.setVolume(volume*gain,volume*gain)}catch(_:Exception){}}
    private val pulse=object:Runnable{override fun run(){if(left()<=0L&&desired){remaining=0;startedAt=0;shutdown()}else{applyVolume();publish(false);val now=SystemClock.elapsedRealtime();if(desired&&now-lastPositionSave>=5000){lastPositionSave=now;rememberPosition()};handler.postDelayed(this,500)}}}
    override fun onBind(i:Intent?)=null
    override fun onCreate(){super.onCreate();instance=this;audio=requireNotNull(getSystemService(AudioManager::class.java));session=MediaSession(this,"SYSTEM RPG · Music");session.setFlags(MediaSession.FLAG_HANDLES_MEDIA_BUTTONS or MediaSession.FLAG_HANDLES_TRANSPORT_CONTROLS);session.setCallback(object:MediaSession.Callback(){override fun onPlay(){play()};override fun onPause(){pause()};override fun onSkipToNext(){step(1)};override fun onSkipToPrevious(){step(-1)};override fun onStop(){shutdown()};override fun onSeekTo(pos:Long){if(ready)try{player?.seekTo(pos.coerceIn(0,(player?.duration?:0).toLong()).toInt());publish()}catch(_:Exception){}}},handler);session.isActive=true
        val filter=IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY);if(Build.VERSION.SDK_INT>=33)registerReceiver(noisy,filter,Context.RECEIVER_NOT_EXPORTED) else @Suppress("DEPRECATION") registerReceiver(noisy,filter)
        if(Build.VERSION.SDK_INT>=26)requireNotNull(getSystemService(NotificationManager::class.java)).createNotificationChannel(NotificationChannel(CHANNEL,"SYSTEM RPG · Music",NotificationManager.IMPORTANCE_LOW));handler.post(pulse)
    }
    override fun onStartCommand(intent:Intent?,flags:Int,startId:Int):Int {when(intent?.action){"start"->{try{startForeground(ID,notification());configure(JSONObject(intent.getStringExtra("payload")?:"{}"))}catch(_:Exception){error=true;shutdown()}};"play"->play();"pause"->pause();"next"->step(1);"previous"->step(-1);"stop"->shutdown()};return START_NOT_STICKY}
    private fun configure(o:JSONObject){pause();releasePlayer();val arr=o.getJSONArray("list");require(arr.length() in 1..2000);tracks=(0 until arr.length()).map{val t=arr.getJSONObject(it);val id=t.getString("id");val file=t.optString("file");require(if(file.isEmpty())id.matches(Regex("p-[A-Za-z0-9-]{1,100}")) else file.matches(Regex("[a-z0-9-]+\\.ogg")));Track(id,t.getString("name").take(250),file)};index=tracks.indexOfFirst{it.id==o.optString("id")}.coerceAtLeast(0);repeat=o.optString("repeat","all");shuffle=o.optBoolean("shuffle");fade=o.optBoolean("fade",false);volume=(o.optDouble("volume",45.0)/100).coerceIn(0.0,1.0).toFloat();remaining=o.optLong("remaining",3600000).let { if(it == -1L) Long.MAX_VALUE else it.coerceIn(1,86400000) };lang=o.optString("lang","id");requestedPosition=if(o.has("position"))o.optLong("position",0) else null;error=false;desired=true;load()}
    private fun left()=if(remaining==Long.MAX_VALUE) Long.MAX_VALUE else (remaining-if(startedAt>0)SystemClock.elapsedRealtime()-startedAt else 0).coerceAtLeast(0)
    private fun freeze(){remaining=left();startedAt=0}
    private fun releasePlayer(){rememberPosition();freeze();val p=player;player=null;ready=false;try{p?.reset();p?.release()}catch(_:Exception){}}
    private fun requestFocus():Boolean{if(focusHeld)return true;val result=if(Build.VERSION.SDK_INT>=26){val req=AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN).setAudioAttributes(attrs).setOnAudioFocusChangeListener(focusListener,handler).build();focusRequest=req;audio.requestAudioFocus(req)}else @Suppress("DEPRECATION") audio.requestAudioFocus(focusListener,AudioManager.STREAM_MUSIC,AudioManager.AUDIOFOCUS_GAIN);focusHeld=result==AudioManager.AUDIOFOCUS_REQUEST_GRANTED;return focusHeld}
    private fun abandonFocus(){if(!focusHeld)return;focusHeld=false;if(Build.VERSION.SDK_INT>=26)focusRequest?.let{audio.abandonAudioFocusRequest(it)} else @Suppress("DEPRECATION") audio.abandonAudioFocus(focusListener)}
    private fun load(){releasePlayer();val t=tracks.getOrNull(index)?:return;error=false;loadedId=t.id;val explicitPosition=requestedPosition;requestedPosition=null;val p=MediaPlayer();player=p;try{p.setAudioAttributes(attrs);p.setWakeMode(this,PowerManager.PARTIAL_WAKE_LOCK);if(t.file.isNotEmpty())assets.openFd("audio/lofi/${t.file}").use{p.setDataSource(it.fileDescriptor,it.startOffset,it.length)}else p.setDataSource(File(File(filesDir,"v88-music"),t.id).absolutePath);p.setVolume(volume,volume);p.isLooping=repeat=="one";p.setOnPreparedListener{if(player===p){ready=true;p.isLooping=repeat=="one";if(explicitPosition!=null){p.seekTo(explicitPosition.coerceIn(0,p.duration.toLong()).toInt())}else if(t.id.startsWith("p-")){val saved=positions.getInt(t.id,0);if(saved>0&&saved<p.duration-500)p.seekTo(saved)};if(desired)play();publish()}};p.setOnCompletionListener{if(player===p){freeze();if(repeat=="off"||left()==0L)pause()else if(repeat=="one"){p.seekTo(0);play()}else step(1)}};p.setOnErrorListener{_,_,_->if(player===p)fail();true};p.prepareAsync();publish()}catch(_:Exception){fail()}}
    private fun fail(){error=true;desired=false;releasePlayer();abandonFocus();publish()}
    private fun play(){if(tracks.isEmpty())return;if(left()<=0L)remaining=3600000;desired=true;if(player==null){load();return};if(!ready){publish();return};if(!requestFocus()){desired=false;error=true;publish();return};try{player?.start();if(startedAt==0L)startedAt=SystemClock.elapsedRealtime();publish()}catch(_:Exception){fail()}}
    private fun pause(releaseFocus:Boolean=true){if(releaseFocus)resumeAfterFocus=false;desired=false;freeze();if(ready)try{player?.pause()}catch(_:Exception){};if(releaseFocus)abandonFocus();rememberPosition();publish()}
    private fun step(dir:Int){if(tracks.isEmpty())return;index=if(shuffle&&tracks.size>1)tracks.indices.filter{it!=index}.random()else(index+dir+tracks.size)%tracks.size;load()}
    private fun updatePlaylist(raw:String) {
        try {
            require(raw.length<=300000)
            val current=tracks.getOrNull(index)?.id?:return
            val a=JSONArray(raw);require(a.length() in 1..2000)
            val updated=(0 until a.length()).map { i ->
                val t=a.getJSONObject(i);val id=t.getString("id");val file=t.optString("file")
                require(if(file.isEmpty())id.matches(Regex("p-[A-Za-z0-9-]{1,100}")) && File(File(filesDir,"v88-music"),id).isFile else file.matches(Regex("[a-z0-9-]+\\.ogg")))
                Track(id,t.getString("name").take(250),file)
            }
            require(updated.map{it.id}.distinct().size==updated.size)
            val at=updated.indexOfFirst{it.id==current};if(at<0)return
            tracks=updated;index=at // retain MediaPlayer, playback position, timer and audio focus
        } catch (_:Exception) { /* Existing playable queue is left intact. */ }
    }
    private fun command(cmd:String,arg:String){when(cmd){"play"->play();"pause"->pause();"stop"->shutdown();"next"->step(1);"previous"->step(-1);"select"->{val n=tracks.indexOfFirst{it.id==arg};if(n>=0){index=n;load()}};"seek"->{arg.toLongOrNull()?.let{seek(it)}};"volume"->{volume=((arg.toFloatOrNull()?:45f)/100f).coerceIn(0f,1f);applyVolume()};"fade"->{fade=arg=="true";applyVolume()};"repeat"->{if(arg in listOf("all","one","off")){repeat=arg;if(ready)player?.isLooping=arg=="one"}};"shuffle"->shuffle=arg=="true";"playlist"->updatePlaylist(arg);"timer"->{remaining=arg.toLongOrNull()?.let{if(it == -1L) Long.MAX_VALUE else it.coerceIn(1,86400000)}?:3600000;startedAt=if(desired&&ready)SystemClock.elapsedRealtime() else 0L;applyVolume()}};publish()}
    private fun action(cmd:String,icon:Int,label:String):Notification.Action{val pi=PendingIntent.getService(this,cmd.hashCode(),Intent(this,HunterMusicService::class.java).setAction(cmd),PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE);return Notification.Action.Builder(icon,label,pi).build()}
    private fun label(id:String,en:String,ja:String)=when(lang){"en"->en;"ja"->ja;else->id}
    @Suppress("DEPRECATION") private fun notification():Notification{val playing=desired;val content=PendingIntent.getActivity(this,ID,Intent(this,MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP),PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE);val b=if(Build.VERSION.SDK_INT>=26)Notification.Builder(this,CHANNEL)else Notification.Builder(this);return b.setSmallIcon(R.drawable.ic_r339_notification).setLargeIcon(android.graphics.BitmapFactory.decodeResource(resources,R.drawable.r337_launcher_foreground)).setContentTitle(tracks.getOrNull(index)?.name?:"SYSTEM RPG").setContentText(if(error)label("Audio gagal","Playback failed","再生失敗")else "Anime LoFi · SYSTEM RPG").setContentIntent(content).setVisibility(Notification.VISIBILITY_PUBLIC).setOngoing(playing).setOnlyAlertOnce(true).addAction(action("previous",android.R.drawable.ic_media_previous,label("Sebelumnya","Previous","前へ"))).addAction(action(if(playing)"pause" else "play",if(playing)android.R.drawable.ic_media_pause else android.R.drawable.ic_media_play,if(playing)label("Jeda","Pause","一時停止")else label("Putar","Play","再生"))).addAction(action("next",android.R.drawable.ic_media_next,label("Berikutnya","Next","次へ"))).setStyle(Notification.MediaStyle().setMediaSession(session.sessionToken).setShowActionsInCompactView(0,1,2)).build()}
    private fun publish(updateNotification:Boolean=true){if(!::session.isInitialized)return;val track=tracks.getOrNull(index);val playing=desired&&ready;val pos=if(ready)try{player?.currentPosition?.toLong()?:0L}catch(_:Exception){0L}else 0L;val duration=if(ready)try{player?.duration?.toLong()?:0L}catch(_:Exception){0L}else 0L;val state=if(error)PlaybackState.STATE_ERROR else if(playing)PlaybackState.STATE_PLAYING else if(desired)PlaybackState.STATE_BUFFERING else PlaybackState.STATE_PAUSED;session.setPlaybackState(PlaybackState.Builder().setActions(PlaybackState.ACTION_PLAY or PlaybackState.ACTION_PAUSE or PlaybackState.ACTION_PLAY_PAUSE or PlaybackState.ACTION_SKIP_TO_NEXT or PlaybackState.ACTION_SKIP_TO_PREVIOUS or PlaybackState.ACTION_STOP or PlaybackState.ACTION_SEEK_TO).setState(state,pos,if(playing)1f else 0f).build());session.setMetadata(MediaMetadata.Builder().putString(MediaMetadata.METADATA_KEY_TITLE,track?.name?:"SYSTEM RPG").putString(MediaMetadata.METADATA_KEY_ARTIST,"System RPG").putLong(MediaMetadata.METADATA_KEY_DURATION,duration).build());snapshot=JSONObject().put("active",track!=null).put("playing",playing).put("loading",desired&&!ready).put("id",track?.id?:"").put("ids",JSONArray(tracks.map{it.id})).put("position",pos).put("duration",duration).put("remaining",if(left()==Long.MAX_VALUE) -1L else left()).put("error",error).toString();if(updateNotification&&track!=null)try{requireNotNull(getSystemService(NotificationManager::class.java)).notify(ID,notification())}catch(_:Exception){}}
    private fun shutdown(){resumeAfterFocus=false;desired=false;releasePlayer();abandonFocus();tracks=emptyList();snapshot=JSONObject().put("active",false).put("remaining",if(remaining==Long.MAX_VALUE) -1L else remaining).put("error",error).toString();stopForeground(true);stopSelf()}
    override fun onDestroy(){handler.removeCallbacksAndMessages(null);releasePlayer();abandonFocus();try{unregisterReceiver(noisy)}catch(_:Exception){};session.isActive=false;session.release();if(instance===this){instance=null;snapshot="{}"};super.onDestroy()}
}
