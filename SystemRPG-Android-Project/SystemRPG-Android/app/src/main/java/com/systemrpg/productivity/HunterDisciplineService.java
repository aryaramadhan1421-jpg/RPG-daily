package com.systemrpg.productivity;

import android.accessibilityservice.AccessibilityService;
import android.content.*;
import android.graphics.Color;
import android.os.*;
import android.view.*;
import android.view.accessibility.AccessibilityEvent;
import android.widget.*;
import java.util.*;
import org.json.JSONObject;

/** Opt-in, package-only reminder gate. No view tree access, gestures or network. */
public final class HunterDisciplineService extends AccessibilityService {
    private static volatile boolean connected=false;
    static boolean isConnected(){return connected;}
    private final Handler handler=new Handler(Looper.getMainLooper());
    private final Map<String,Long> bypass=new HashMap<>();
    private String current=null, gatePackage=null;
    private long usage=-1,lastQuery=0,waitUntil=0;
    private String queryDay="";
    private int generation=0;
    private boolean queryRunning=false;
    private final java.util.concurrent.ExecutorService worker=java.util.concurrent.Executors.newSingleThreadExecutor();
    private int gateReasons=0;
    private boolean strictGate=false;
    private View gate;
    private Button breakButton;
    private WindowManager wm;
    private SharedPreferences prefs;
    private final Runnable tick=()->evaluate();
    private final BroadcastReceiver screenOff=new BroadcastReceiver(){
        @Override public void onReceive(Context c,Intent i){releaseCurrent();}
    };
    private final SharedPreferences.OnSharedPreferenceChangeListener settingsChanged=(p,k)->{
        if(!p.getBoolean("enabled",false)){bypass.clear();releaseCurrent();}
        else {lastQuery=0;if(current!=null)evaluate();}
    };
    @Override protected void onServiceConnected(){
        super.onServiceConnected();
        connected=true;wm=(WindowManager)getSystemService(WINDOW_SERVICE);
        prefs=DisciplineData.prefs(this);prefs.registerOnSharedPreferenceChangeListener(settingsChanged);
        try {IntentFilter f=new IntentFilter(Intent.ACTION_SCREEN_OFF);
            if(Build.VERSION.SDK_INT>=33)registerReceiver(screenOff,f,Context.RECEIVER_NOT_EXPORTED);else registerReceiver(screenOff,f);
        }catch(Exception ignored){}
    }
    @Override public void onAccessibilityEvent(AccessibilityEvent event){
        if(event==null||event.getEventType()!=AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED)return;
        CharSequence pkg=event.getPackageName();
        String next=pkg==null?null:pkg.toString();
        // Own overlay events may carry our package and a widget class, not an Activity.
        // Never ignore entry to an actual SYSTEM RPG activity or system Settings.
        if(gate!=null&&getPackageName().equals(next)){
            CharSequence cls=event.getClassName();
            if(cls!=null&&cls.toString().startsWith("android.widget."))return;
        }
        if(!Objects.equals(next,current)){releaseCurrent();current=next;lastQuery=0;usage=-1;}
        evaluate();
    }
    private void releaseCurrent(){handler.removeCallbacks(tick);current=null;lastQuery=0;usage=-1;generation++;removeGate();}
    private String t(String id,String en,String ja){return DisciplineData.tr(this,id,en,ja);}
    private void evaluate(){
        handler.removeCallbacks(tick);
        try{
            if(!connected||prefs==null||!prefs.getBoolean("enabled",false)||!prefs.getBoolean("consent",false)||current==null){releaseCurrent();return;}
            PowerManager power=(PowerManager)getSystemService(POWER_SERVICE);
            android.app.KeyguardManager key=(android.app.KeyguardManager)getSystemService(KEYGUARD_SERVICE);
            if(power==null||!power.isInteractive()||key==null||key.isKeyguardLocked()){releaseCurrent();return;}
            JSONObject selected=DisciplineData.apps(this);int limit=selected.optInt(current,-1);
            if(limit<0||!DisciplineData.eligible(this,current)){releaseCurrent();return;}
            long now=System.currentTimeMillis(), elapsed=SystemClock.elapsedRealtime();
            Calendar cal=Calendar.getInstance();int minute=cal.get(Calendar.HOUR_OF_DAY)*60+cal.get(Calendar.MINUTE);
            String day=cal.get(Calendar.YEAR)+":"+cal.get(Calendar.DAY_OF_YEAR)+":"+cal.getTimeZone().getID();
            if(!day.equals(queryDay)){queryDay=day;usage=-1;lastQuery=0;generation++;}
            if(!DisciplineData.usageAccess(this)){usage=-1;lastQuery=0;}
            else if(prefs.getBoolean("daily",true)&&!queryRunning&&!worker.isShutdown()&&(lastQuery==0||elapsed-lastQuery>=15000L)){
                final String pkg=current;final int version=generation;queryRunning=true;lastQuery=elapsed;
                worker.execute(()->{long value=DisciplineData.usage(this,pkg,now);handler.post(()->{
                    queryRunning=false;
                    if(connected&&version==generation&&pkg.equals(current)&&DisciplineData.usageAccess(this)){usage=value;evaluate();}
                });});
            }
            boolean paused=bypass.containsKey(current)&&bypass.get(current)>elapsed;
            int reasons=DisciplineRules.reasons(true,true,true,true,paused,
                prefs.getBoolean("daily",true),usage,limit*60000L,prefs.getBoolean("scheduled",false),
                minute,prefs.getInt("start",480),prefs.getInt("end",720),prefs.getBoolean("dungeon",true),
                DisciplineData.deadline(this),now);
            boolean strict=prefs.getBoolean("strict",false);
            if(reasons==0)removeGate();
            else if(gate==null||!current.equals(gatePackage)||reasons!=gateReasons||strict!=strictGate){removeGate();showGate(current,reasons,strict);}
            updateWait();
            handler.postDelayed(tick,1000L);
        }catch(Exception e){releaseCurrent();} // fail open
    }
    private int dp(float n){return (int)(n*getResources().getDisplayMetrics().density+.5f);}
    private TextView text(String value,float size,int color){TextView v=new TextView(this);v.setText(value);v.setTextSize(size);v.setTextColor(color);v.setGravity(Gravity.CENTER);v.setPadding(dp(12),dp(8),dp(12),dp(8));return v;}
    private Button action(LinearLayout box,String title,Runnable fn){Button b=new Button(this);b.setAllCaps(false);b.setText(title);b.setOnClickListener(v->fn.run());box.addView(b,new LinearLayout.LayoutParams(-1,-2));return b;}
    private String appName(String p){try{return getPackageManager().getApplicationLabel(getPackageManager().getApplicationInfo(p,0)).toString();}catch(Exception e){return p;}}
    private void allow(String p){if(p==null)return;bypass.put(p,SystemClock.elapsedRealtime()+300000L);removeGate();evaluate();}
    private void showGate(String pkg,int reasons,boolean strict){
        if(wm==null)return;
        ScrollView scroll=new ScrollView(this);scroll.setFillViewport(true);scroll.setBackgroundColor(Color.rgb(13,22,34));
        LinearLayout box=new LinearLayout(this);box.setOrientation(LinearLayout.VERTICAL);box.setGravity(Gravity.CENTER);box.setPadding(dp(22),dp(24),dp(22),dp(24));scroll.addView(box);
        box.addView(text("SYSTEM RPG · HUNTER DISCIPLINE",14,0xff93b9e4));
        box.addView(text("◇",54,0xff93b9e4));
        box.addView(text(t("Tetap pada misimu","Stay on your mission","任務に集中しよう"),25,Color.WHITE));
        box.addView(text(appName(pkg),19,Color.WHITE));
        ArrayList<String> why=new ArrayList<>();
        if((reasons&DisciplineRules.DAILY)!=0)why.add(t("Batas harian tercapai","Daily limit reached","利用時間の上限"));
        if((reasons&DisciplineRules.SCHEDULE)!=0)why.add(t("Jadwal fokus aktif","Focus schedule active","集中時間中"));
        if((reasons&DisciplineRules.DUNGEON)!=0)why.add("Dungeon Lock");
        box.addView(text(android.text.TextUtils.join(" · ",why),15,0xffb5c5d9));
        action(box,t("Kembali ke fokus","Return to focus","集中に戻る"),()->{
            releaseCurrent();try{Intent i=new Intent(this,MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_SINGLE_TOP|Intent.FLAG_ACTIVITY_CLEAR_TOP);startActivity(i);}
            catch(Exception e){performGlobalAction(GLOBAL_ACTION_HOME);}
        });
        breakButton=action(box,strict?t("Minta jeda","Request a break","休憩をリクエスト"):t("Jeda 5 menit","Take a 5-minute break","5分休憩"),()->{
            if(!strict){allow(pkg);return;}
            if(waitUntil==0){waitUntil=SystemClock.elapsedRealtime()+60000L;updateWait();}
            else if(SystemClock.elapsedRealtime()>=waitUntil)allow(pkg);
        });
        action(box,t("Akses darurat · 5 menit","Emergency access · 5 min","緊急アクセス・5分"),()->allow(pkg));
        action(box,t("Nonaktifkan Hunter Discipline","Disable Hunter Discipline","Hunter Disciplineを無効にする"),()->{
            prefs.edit().putBoolean("enabled",false).apply();bypass.clear();releaseCurrent();
        });
        box.addView(text(t("Akses darurat selalu tersedia. Tidak ada penalti RPG.","Emergency access is always available. No RPG penalty.","緊急アクセスは常に可能。RPGペナルティなし。"),13,0xffaebfd1));
        WindowManager.LayoutParams lp=new WindowManager.LayoutParams(-1,-1,WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,android.graphics.PixelFormat.OPAQUE);
        lp.gravity=Gravity.TOP;
        try {wm.addView(scroll,lp);gate=scroll;gatePackage=pkg;gateReasons=reasons;strictGate=strict;}
        catch(Exception e){breakButton=null;gate=null;}
    }
    private void updateWait(){
        if(gate==null||!strictGate||breakButton==null||waitUntil==0)return;
        long remaining=Math.max(0,waitUntil-SystemClock.elapsedRealtime());
        breakButton.setEnabled(remaining==0);
        breakButton.setText(remaining==0?t("Konfirmasi jeda 5 menit","Confirm 5-minute break","5分休憩を確認"):t("Tunggu ","Wait ","待機 ")+((remaining+999)/1000)+" s");
    }
    private void removeGate(){
        if(gate!=null&&wm!=null)try{wm.removeViewImmediate(gate);}catch(Exception ignored){}
        gate=null;gatePackage=null;gateReasons=0;waitUntil=0;breakButton=null;
    }
    @Override public void onInterrupt(){releaseCurrent();}
    @Override public boolean onUnbind(Intent intent){if(prefs!=null)prefs.edit().putBoolean("enabled",false).apply();shutdown();return super.onUnbind(intent);}
    @Override public void onDestroy(){shutdown();worker.shutdownNow();super.onDestroy();}
    private void shutdown(){
        connected=false;releaseCurrent();bypass.clear();
        if(prefs!=null)prefs.unregisterOnSharedPreferenceChangeListener(settingsChanged);
        try{unregisterReceiver(screenOff);}catch(Exception ignored){}
    }
}
