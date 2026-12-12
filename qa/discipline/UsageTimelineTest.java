package com.systemrpg.productivity.discipline;
public final class UsageTimelineTest {
  static int n;static void check(boolean b){if(!b)throw new AssertionError("case "+n);n++;}
  public static void main(String[] args){UsageTimeline t=new UsageTimeline();check(t.visiblePackage()==null);t.event(1,"a","one");check("a".equals(t.visiblePackage()));t.event(1,"a","two");t.event(2,"a","one");check("a".equals(t.visiblePackage()));t.event(16,null,null);check(t.visiblePackage()==null);t.event(17,null,null);t.event(15,null,null);check(t.visiblePackage()==null);t.event(18,null,null);check("a".equals(t.visiblePackage()));t.event(2,"a","two");check(t.visiblePackage()==null);t.event(1,"b","one");t.event(26,null,null);check(t.visiblePackage()==null);t.event(27,null,null);t.event(15,null,null);t.event(18,null,null);check(t.visiblePackage()==null);t.event(1,"c","one");check("c".equals(t.visiblePackage()));System.out.println(n+"/"+n+" usage timeline tests passed");}
}
