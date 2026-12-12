package com.systemrpg.productivity.discipline;
public final class NativeAppearanceTest {
 static int n;
 static void check(Object actual,Object expected){if(!java.util.Objects.equals(actual,expected))throw new AssertionError("case "+(n+1)+": "+actual+" != "+expected);n++;}
 public static void main(String[] args){
  check(NativeAppearance.color("#fff"),"#ffffff");check(NativeAppearance.color(" #AbC "),"#AAbbCC");check(NativeAppearance.color("#123456"),"#123456");check(NativeAppearance.color("#1234"),"#44112233");check(NativeAppearance.color("#12345678"),"#78123456");check(NativeAppearance.color(""),null);check(NativeAppearance.color(null),null);check(NativeAppearance.color("#xyz"),null);check(NativeAppearance.color("var(--foo)"),null);
  String[] families={"clean","cyber","tactical","hunter","elegant","techno"};String[] body={"sans-serif","outfit","sans-serif","outfit","sans-serif","sans-serif"};String[] heading={"sans-serif","outfit","monospace","outfit","serif","monospace"};
  for(int i=0;i<families.length;i++){check(NativeAppearance.font(families[i],false),body[i]);check(NativeAppearance.font(families[i],true),heading[i]);}check(NativeAppearance.font("unknown",true),"sans-serif");
  System.out.println(n+"/"+n+" native appearance mapping tests passed");
 }
}
