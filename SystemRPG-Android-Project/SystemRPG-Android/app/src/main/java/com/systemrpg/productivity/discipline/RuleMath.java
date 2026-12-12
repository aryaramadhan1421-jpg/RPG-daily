package com.systemrpg.productivity.discipline;
import java.time.*;
public final class RuleMath {
 private RuleMath(){}
 public static boolean scheduled(int mask,int from,int to,ZonedDateTime now){int m=now.getHour()*60+now.getMinute(),d=now.getDayOfWeek().getValue()-1; if(from==to)return false; if(from<to)return (mask&(1<<d))!=0&&m>=from&&m<to;return m>=from?(mask&(1<<d))!=0:m<to&&(mask&(1<<((d+6)%7)))!=0;}
 public static boolean limit(long used,int minutes){return minutes>0&&used>=minutes*60000L;}
 public static boolean canEnd(int level,String phrase,String expected){return level==0||(expected!=null&&near(normalize(phrase),normalize(expected)));}
 static String normalize(String s){return s==null?"":java.text.Normalizer.normalize(s,java.text.Normalizer.Form.NFKC).toLowerCase(java.util.Locale.ROOT).replaceAll("[\\p{P}\\p{Z}\\s]+", "");}
 static boolean near(String a,String b){if(a.isEmpty()||b.isEmpty()||Math.abs(a.length()-b.length())>1)return false;int i=0,j=0,e=0;while(i<a.length()&&j<b.length()){if(a.charAt(i)==b.charAt(j)){i++;j++;}else{if(++e>1)return false;if(a.length()>=b.length())i++;if(b.length()>=a.length())j++;}}return e+a.length()-i+b.length()-j<=1;}
 public static String cycle(int type,int from,int to,ZonedDateTime z){return (type==1&&from>to&&z.getHour()*60+z.getMinute()<to?z.toLocalDate().minusDays(1):z.toLocalDate()).toString();}
 // Half-open weekly intervals; overnight and Sunday-to-Monday are supported.
 public static boolean overlaps(int am,int af,int at,int bm,int bf,int bt){
  if(af==at||bf==bt)return false;
  for(int a=0;a<7;a++)if((am&(1<<a))!=0)for(int b=0;b<7;b++)if((bm&(1<<b))!=0){
   int as=a*1440+af,ae=as+(at-af+1440)%1440,bs=b*1440+bf,be=bs+(bt-bf+1440)%1440;
   for(int shift=-10080;shift<=10080;shift+=10080)if(as<be+shift&&bs+shift<ae)return true;
  }return false;
 }
 public static boolean conflict(int type,boolean otherLive,boolean sameApp,int am,int af,int at,int bm,int bf,int bt){return sameApp&&(type==0||(type==2&&otherLive)||(type==1&&overlaps(am,af,at,bm,bf,bt)));}
 public static long nextScheduleDelay(int mask,int from,ZonedDateTime now){
  long next=Long.MAX_VALUE;
  for(int d=0;d<=7;d++){LocalDate date=now.toLocalDate().plusDays(d);if((mask&(1<<(date.getDayOfWeek().getValue()-1)))==0)continue;
   long delta=Duration.between(now,date.atStartOfDay(now.getZone()).withHour(from/60).withMinute(from%60)).toMillis();if(delta>0)next=Math.min(next,delta);}
  return next;
 }
 public static boolean instant(long end,long now){return end>now;}
}
