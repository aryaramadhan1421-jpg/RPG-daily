package com.systemrpg.productivity;
final class DisciplineRules {
    static final int DAILY=1, SCHEDULE=2, DUNGEON=4;
    static boolean inSchedule(int now,int start,int end) {
        return start>=0 && start<1440 && end>=0 && end<1440 && start!=end &&
            (start<end ? now>=start && now<end : now>=start || now<end);
    }
    static int reasons(boolean enabled,boolean connected,boolean eligible,boolean selected,
            boolean bypass,boolean daily,long usage,long limit,
            boolean scheduled,int minute,int start,int end,boolean dungeon,long deadline,long now) {
        if(!enabled||!connected||!eligible||!selected||bypass)return 0;
        return (daily && usage>=0 && limit>0 && usage>=limit ? DAILY:0)
            | (scheduled && inSchedule(minute,start,end)?SCHEDULE:0)
            | (dungeon && deadline>now && deadline-now<=10800000L?DUNGEON:0);
    }
}
