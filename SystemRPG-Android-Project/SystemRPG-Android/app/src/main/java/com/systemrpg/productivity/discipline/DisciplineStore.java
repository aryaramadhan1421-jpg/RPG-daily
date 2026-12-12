package com.systemrpg.productivity.discipline;
import android.content.*;import org.json.*;import java.time.*;import java.util.*;
final class DisciplineStore {
 static android.content.SharedPreferences prefs(Context c){return c.getSharedPreferences("discipline_v3",0);}
 static JSONArray rules(Context c){try{JSONArray a=new JSONArray(prefs(c).getString("rules","[]"));for(int i=0;i<a.length();i++){JSONObject r=a.optJSONObject(i);if(r!=null&&r.optInt("mode")==1)put(r,"mode",2);}return a;}catch(JSONException e){return new JSONArray();}}
 static void prune(Context c){JSONArray a=rules(c),next=new JSONArray();long now=System.currentTimeMillis();for(int i=0;i<a.length();i++){JSONObject r=a.optJSONObject(i);if(r!=null&&(r.optInt("type")!=2||enabled(r,now)))next.put(r);}if(next.length()!=a.length())save(c,next);}
 static void save(Context c,JSONArray a){prefs(c).edit().putString("rules",a.toString()).apply();}
 static JSONObject find(JSONArray a,String id){for(int i=0;i<a.length();i++){JSONObject r=a.optJSONObject(i);if(r!=null&&id.equals(r.optString("id")))return r;}return null;}
 static void put(JSONObject r,String k,Object v){try{r.put(k,v);}catch(JSONException ignored){}}
 static boolean enabled(JSONObject r,long now){return r.optBoolean("enabled")&&(r.optInt("type")!=2||RuleMath.instant(r.optLong("until"),now));}
 static boolean any(Context c){JSONArray a=rules(c);for(int i=0;i<a.length();i++)if(enabled(a.optJSONObject(i),System.currentTimeMillis()))return true;return false;}
 static Set<String> packages(JSONObject r){Set<String>s=new HashSet<>();JSONArray a=r.optJSONArray("apps");if(a!=null)for(int i=0;i<a.length();i++)s.add(a.optString(i));return s;}
 static String phrase(Context c,int mode){return Lang.t(c,"I choose to stop","Aku memilih berhenti","ここで終了する");}
 static int minute(String s){try{String[] p=s.split(":");int h=Integer.parseInt(p[0]),m=Integer.parseInt(p[1]);return h>=0&&h<24&&m>=0&&m<60?h*60+m:-1;}catch(Exception e){return -1;}}
 static String dayKey(){return LocalDate.now().toString();}
 static String cycle(JSONObject r){return r.optInt("type")==2?"instant":RuleMath.cycle(r.optInt("type"),r.optInt("from"),r.optInt("to"),ZonedDateTime.now());}
 static boolean ended(JSONObject r){return cycle(r).equals(r.optString("endedCycle"));}
 static void endCurrent(JSONObject r){if(r.optInt("type")==2)put(r,"enabled",false);else put(r,"endedCycle",cycle(r));}
 static boolean pauseAll(Context c){JSONArray a=rules(c);for(int i=0;i<a.length();i++)put(a.optJSONObject(i),"enabled",false);save(c,a);return true;}
 static JSONArray regularRules(Context c){JSONArray a=rules(c),n=new JSONArray();for(int i=0;i<a.length();i++){JSONObject r=a.optJSONObject(i);if(r!=null&&!r.optBoolean("focus"))n.put(r);}return n;}
}
