package com.systemrpg.productivity.discipline;
import java.time.*;
public class RulesTest {
 static int n;static void check(boolean b){if(!b)throw new AssertionError("case "+(n+1));n++;}static ZonedDateTime at(String date){return LocalDateTime.parse(date).atZone(ZoneId.of("Asia/Jakarta"));}
 public static void main(String[] args){
 check(RuleMath.scheduled(1,1260,360,at("2026-12-07T21:00")));check(RuleMath.scheduled(1,1260,360,at("2026-12-08T05:59")));check(!RuleMath.scheduled(1,1260,360,at("2026-12-08T06:00")));check(!RuleMath.scheduled(1,1260,360,at("2026-12-08T21:00")));check(!RuleMath.scheduled(1,1260,360,at("2026-12-07T05:00")));check(RuleMath.scheduled(64,1260,360,at("2026-12-07T03:00")));check(!RuleMath.scheduled(0,1260,360,at("2026-12-07T22:00")));check(!RuleMath.scheduled(127,360,360,at("2026-12-07T06:00")));check(RuleMath.scheduled(1,540,600,at("2026-12-07T09:00")));check(!RuleMath.scheduled(1,540,600,at("2026-12-07T10:00")));check(!RuleMath.scheduled(1,540,600,at("2026-12-08T09:30")));
 check(RuleMath.limit(1800000,30));check(!RuleMath.limit(1799999,30));check(!RuleMath.limit(0,0));check(RuleMath.limit(900000+900000,30));check(!RuleMath.limit(900000,30));check(RuleMath.instant(100,99));check(!RuleMath.instant(100,100));check(!RuleMath.instant(100,101));check(RuleMath.canEnd(0,null,null));check(RuleMath.canEnd(1,"test","test"));check(!RuleMath.canEnd(1,"wrong","test"));check(RuleMath.canEnd(2,"test","test"));check(!RuleMath.canEnd(2,null,"test"));check(RuleMath.canEnd(2,"TEST","test"));check(RuleMath.canEnd(2,"I choose to stp.","I choose to stop"));check(RuleMath.canEnd(2," aku memilih berhenti! ","Aku memilih berhenti"));check(!RuleMath.canEnd(2,"","I choose to stop"));check(!RuleMath.canEnd(2,"stop","I choose to stop"));check(RuleMath.cycle(1,1260,360,at("2026-12-08T05:00")).equals("2026-12-07"));check(RuleMath.cycle(1,1260,360,at("2026-12-08T21:00")).equals("2026-12-08"));
 // Regression for duplicate rules, shared allowances and overlapping schedules.
 check(RuleMath.conflict(0,true,true,0,0,0,0,0,0));
 check(RuleMath.conflict(0,false,true,0,0,0,0,0,0));
 check(!RuleMath.conflict(0,true,false,0,0,0,0,0,0));
 check(RuleMath.conflict(2,true,true,0,0,0,0,0,0));
 check(!RuleMath.conflict(2,false,true,0,0,0,0,0,0));
 check(!RuleMath.conflict(2,true,false,0,0,0,0,0,0));
 check(RuleMath.overlaps(1,540,600,1,570,630));
 check(!RuleMath.overlaps(1,540,600,1,600,660));
 check(!RuleMath.overlaps(1,540,600,2,540,600));
 check(RuleMath.overlaps(1,1260,360,2,0,120));
 check(!RuleMath.overlaps(1,1260,360,2,360,420));
 check(RuleMath.overlaps(64,1260,360,1,0,120));
 check(RuleMath.overlaps(1,0,120,64,1260,360));
 check(!RuleMath.overlaps(1,0,120,1,120,180));
 check(!RuleMath.conflict(1,true,false,1,540,600,1,540,600));
 check(RuleMath.conflict(1,false,true,1,540,600,1,540,600));
 check(!RuleMath.conflict(1,true,true,1,540,600,2,540,600));
 check(!RuleMath.canEnd(2,"", "Aku memilih berhenti"));
 check(RuleMath.canEnd(2,"ここで終了する。", "ここで終了する"));
 check(RuleMath.nextScheduleDelay(1,1260,at("2026-12-07T20:59:55"))==5000);
 check(RuleMath.nextScheduleDelay(1,1260,at("2026-12-07T21:00"))==7*86400000L);
 System.out.println(n+"/"+n+" rule tests passed");}
}
