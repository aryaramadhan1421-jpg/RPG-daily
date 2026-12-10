package com.systemrpg.productivity;

import android.app.AppOpsManager;
import android.app.usage.UsageEvents;
import android.app.usage.UsageStatsManager;
import android.content.*;
import android.content.pm.*;
import android.os.Process;
import android.provider.Settings;
import android.telecom.TelecomManager;
import java.util.*;
import org.json.*;

final class DisciplineData {
    static SharedPreferences prefs(Context c){return c.getSharedPreferences("r355_discipline_local",Context.MODE_PRIVATE);}
    static String tr(Context c,String id,String en,String ja){String l=prefs(c).getString("lang","en");return "id".equals(l)?id:"ja".equals(l)?ja:en;}
    static boolean usageAccess(Context c){
        try {AppOpsManager a=(AppOpsManager)c.getSystemService(Context.APP_OPS_SERVICE);
            return a.checkOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS,Process.myUid(),c.getPackageName())==AppOpsManager.MODE_ALLOWED;
        }catch(Exception e){return false;}
    }
    static JSONObject apps(Context c){try{return new JSONObject(prefs(c).getString("apps","{}"));}catch(Exception e){return new JSONObject();}}
    static boolean eligible(Context c,String p){
        if(p==null||p.equals(c.getPackageName())||p.equals("android")||p.startsWith("com.android.")||p.startsWith("com.google.android.permissioncontroller"))return false;
        try {
            PackageManager pm=c.getPackageManager();
            ApplicationInfo info=pm.getApplicationInfo(p,0);
            // Conservative candidate: system/preinstalled apps exempt except explicitly known optional YouTube.
            if((info.flags & (ApplicationInfo.FLAG_SYSTEM|ApplicationInfo.FLAG_UPDATED_SYSTEM_APP))!=0 && !p.equals("com.google.android.youtube"))return false;
            Intent home=new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME);
            for(ResolveInfo x:pm.queryIntentActivities(home,0))if(p.equals(x.activityInfo.packageName))return false;
            TelecomManager tm=(TelecomManager)c.getSystemService(Context.TELECOM_SERVICE);
            if(tm!=null && p.equals(tm.getDefaultDialerPackage()))return false;
            if(p.equals(android.provider.Telephony.Sms.getDefaultSmsPackage(c)))return false;
            String ime=Settings.Secure.getString(c.getContentResolver(),Settings.Secure.DEFAULT_INPUT_METHOD);
            if(ime!=null&&ime.startsWith(p+"/"))return false;
            return pm.getLaunchIntentForPackage(p)!=null;
        }catch(Exception e){return false;}
    }
    static long deadline(Context c){
        SharedPreferences p=c.getSharedPreferences("rpg_focus_v88",Context.MODE_PRIVATE);
        String id=p.getString("id","");
        return id!=null&&id.startsWith("focus-")&&!id.equals(p.getString("completed",""))?p.getLong("end",0):0;
    }
    // Approximate foreground time since local midnight, including a session spanning midnight.
    // No persistent history; only query the selected package while computing its limit.
    static long usage(Context c,String pkg,long now){
        if(!usageAccess(c))return -1;
        try {
            Calendar cal=Calendar.getInstance();cal.setTimeInMillis(now);cal.set(Calendar.HOUR_OF_DAY,0);cal.set(Calendar.MINUTE,0);cal.set(Calendar.SECOND,0);cal.set(Calendar.MILLISECOND,0);
            long midnight=cal.getTimeInMillis(), from=midnight-86400000L, active=-1,total=0;
            UsageStatsManager m=(UsageStatsManager)c.getSystemService(Context.USAGE_STATS_SERVICE);
            UsageEvents events=m.queryEvents(from,now);if(events==null)return -1;
            UsageEvents.Event e=new UsageEvents.Event();
            while(events.hasNextEvent()){
                events.getNextEvent(e);int type=e.getEventType();long stamp=e.getTimeStamp();
                if(type==UsageEvents.Event.SCREEN_NON_INTERACTIVE || type==UsageEvents.Event.DEVICE_SHUTDOWN){
                    if(active>=0)total+=Math.max(0,stamp-Math.max(active,midnight));active=-1;continue;
                }
                if(!pkg.equals(e.getPackageName()))continue;
                if(type==UsageEvents.Event.MOVE_TO_FOREGROUND){if(active<0)active=stamp;}
                else if(type==UsageEvents.Event.MOVE_TO_BACKGROUND){if(active>=0)total+=Math.max(0,stamp-Math.max(active,midnight));active=-1;}
            }
            if(active>=0)total+=Math.max(0,now-Math.max(active,midnight));
            return Math.min(Math.max(0,now-midnight),total);
        }catch(Exception e){return -1;}
    }
}
