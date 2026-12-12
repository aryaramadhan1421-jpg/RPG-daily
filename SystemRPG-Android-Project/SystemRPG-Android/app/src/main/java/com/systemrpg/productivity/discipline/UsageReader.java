package com.systemrpg.productivity.discipline;

import android.app.usage.*;
import android.content.*;
import java.time.*;
import java.util.*;
import org.json.*;

/** Foreground estimates, not system screen-on time. No event log is persisted. */
final class UsageReader {
    static final class Result {
        final Map<String,Long> ms=new HashMap<>();
        final Map<String,long[]> hourly=new HashMap<>(),daily=new HashMap<>();
        final int[] coverage; // 0 unknown, 1 partial, 2 event history spans day start (not a completeness guarantee)
        boolean available;
        Result(int days){coverage=new int[days];}
    }
    static long midnight(int days){return LocalDate.now().minusDays(days).atStartOfDay(ZoneId.systemDefault()).toInstant().toEpochMilli();}
    static Result read(Context c,int days){
        Result out=new Result(days);
        if(!DeviceAccess.usage(c))return out;
        long start=midnight(days-1),end=System.currentTimeMillis(),begin=midnight(days);
        UsageStatsManager u=c.getSystemService(UsageStatsManager.class);if(u==null)return out;
        try{
            UsageEvents ev=u.queryEvents(begin,end+1);if(ev==null)return out;
            UsageEvents.Event e=new UsageEvents.Event();
            UsageTimeline timeline=new UsageTimeline();long last=begin,first=Long.MAX_VALUE,latest=0;
            Set<String> include=DeviceAccess.visibleApps(c).keySet();
            while(ev.hasNextEvent()){
                ev.getNextEvent(e);long t=Math.min(end,e.getTimeStamp());if(t<last)continue;
                first=Math.min(first,t);latest=Math.max(latest,t);
                int type=e.getEventType();
                if(!UsageTimeline.relevant(type))continue;
                String pkg=timeline.visiblePackage();
                if(pkg!=null&&include.contains(pkg))add(out,pkg,Math.max(start,last),t,start,days);
                timeline.event(type,e.getPackageName(),e.getClassName());last=t;
            }
            String pkg=timeline.visiblePackage();
            if(pkg!=null&&include.contains(pkg))add(out,pkg,Math.max(start,last),end,start,days);
            if(first!=Long.MAX_VALUE){
                for(int i=0;i<days;i++){
                    long a=midnight(days-1-i),b=i==days-1?end:midnight(days-2-i);
                    // Old days before earliest retained event must not become zero-use days.
                    if(first<=a&&(latest>=a||i==days-1))out.coverage[i]=2;
                    else if(first<b&&latest>=a)out.coverage[i]=1;
                }
                out.available=Arrays.stream(out.coverage).anyMatch(v->v>0);
            }
        }catch(RuntimeException ignored){return new Result(days);}
        return out;
    }
    static void add(Result r,String pkg,long a,long b,long start,int days){
        if(b<=a)return;
        long[] h=r.hourly.computeIfAbsent(pkg,k->new long[24]),d=r.daily.computeIfAbsent(pkg,k->new long[days]);
        ZoneId zone=ZoneId.systemDefault();LocalDate first=Instant.ofEpochMilli(start).atZone(zone).toLocalDate();
        while(a<b){ZonedDateTime z=Instant.ofEpochMilli(a).atZone(zone);
            long next=Math.min(b,z.plusHours(1).withMinute(0).withSecond(0).withNano(0).toInstant().toEpochMilli());if(next<=a)next=b;
            int day=(int)java.time.temporal.ChronoUnit.DAYS.between(first,z.toLocalDate());
            if(day>=0&&day<days){d[day]+=next-a;r.ms.merge(pkg,next-a,Long::sum);if(day==days-1)h[z.getHour()]+=next-a;}
            a=next;
        }
    }
    /** UI only: cache completed observed days, never write on each service poll. 30-day retention. */
    static Result analytics(Context c,int days){
        if(!DeviceAccess.usage(c))return new Result(days);
        SharedPreferences history=c.getSharedPreferences("discipline_daily_v31",0);
        boolean consent=DeviceAccess.usage(c); // Only called after entering the module with explicit Usage Access.
        int scan=consent&&!DisciplineStore.dayKey().equals(history.getString("lastScan",""))?Math.max(days,7):days;
        Result live=read(c,scan);
        if(!DeviceAccess.usage(c))return new Result(days);
        SharedPreferences.Editor edit=history.edit();LocalDate now=LocalDate.now();
        if(consent){
            for(int i=0;i<scan-1;i++)if(live.coverage[i]==2){
                JSONObject day=new JSONObject();for(String pkg:live.daily.keySet()){long v=live.daily.get(pkg)[i];if(v>0)DisciplineStore.put(day,pkg,v);}
                edit.putString("d_"+now.minusDays(scan-1-i),day.toString());
            }
            for(String key:history.getAll().keySet())if(key.startsWith("d_"))try{if(LocalDate.parse(key.substring(2)).isBefore(now.minusDays(29)))edit.remove(key);}catch(Exception ignored){edit.remove(key);}
            if(live.available)edit.putString("lastScan",DisciplineStore.dayKey());edit.apply();
        }
        Result out=new Result(days);Set<String> include=DeviceAccess.visibleApps(c).keySet();
        for(int i=0;i<days;i++){
            int src=scan-days+i;out.coverage[i]=live.coverage[src];
            String cached=consent&&i<days-1&&out.coverage[i]<2?history.getString("d_"+now.minusDays(days-1-i),null):null;
            if(cached!=null)try{JSONObject d=new JSONObject(cached);out.coverage[i]=2;Iterator<String> keys=d.keys();while(keys.hasNext()){String pkg=keys.next();copyDay(out,pkg,i,d.optLong(pkg),days);}continue;}catch(JSONException ignored){}
            for(String pkg:live.daily.keySet())copyDay(out,pkg,i,live.daily.get(pkg)[src],days);
        }
        for(String pkg:out.ms.keySet())out.hourly.put(pkg,live.hourly.getOrDefault(pkg,new long[24]));
        out.available=Arrays.stream(out.coverage).anyMatch(v->v>0);return out;
    }
    private static void copyDay(Result r,String pkg,int day,long v,int days){if(v<=0)return;r.daily.computeIfAbsent(pkg,k->new long[days])[day]=v;r.ms.merge(pkg,v,Long::sum);}
    static void clear(Context c){c.getSharedPreferences("discipline_daily_v31",0).edit().clear().apply();}
}
