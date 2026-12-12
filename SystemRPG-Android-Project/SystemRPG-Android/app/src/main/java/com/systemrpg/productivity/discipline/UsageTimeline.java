package com.systemrpg.productivity.discipline;
import java.util.Objects;
/** Pure state machine for a single foreground activity; independent screen/keyguard state. */
final class UsageTimeline {
    private String pkg,cls;private boolean screen=true,locked=false;
    static boolean relevant(int t){return t==1||t==2||t==23||t==15||t==16||t==17||t==18||t==26||t==27;}
    String visiblePackage(){return screen&&!locked?pkg:null;}
    void event(int t,String p,String c){switch(t){
        case 1:pkg=p;cls=c;break;
        case 2:case 23:if(Objects.equals(pkg,p)&&Objects.equals(cls,c)){pkg=null;cls=null;}break;
        case 15:screen=true;break;
        case 16:screen=false;break;
        case 17:locked=true;break;
        case 18:locked=false;break;
        case 26:case 27:pkg=null;cls=null;screen=false;locked=true;break;
        default:break;
    }}
}
