package fit.pace.daily;

import java.util.HashMap;
import java.util.Map;

// Only one foreground app accrues time. Events just before midnight establish
// the app already open at midnight without charging the previous day.
final class DailyUsage {
    final Map<String,Long> times=new HashMap<>();
    final Map<String,Integer> visits=new HashMap<>();
    private final long start;
    private String active;
    private long since;
    private boolean locked;
    int unlocks;
    DailyUsage(long start){this.start=start;since=start;}

    private void close(long when){
        long duration=when-since;
        if(active!=null && duration>0){
            times.put(active,used(active)+duration);
            visits.put(active,visits.getOrDefault(active,0)+1);
        }
        active=null;
        since=Math.max(start,when);
    }
    void resume(String id,long when){close(when);if(!locked)active=id;}
    void pause(String id,long when){if(id!=null&&id.equals(active))close(when);}
    void lock(long when){close(when);locked=true;}
    void wake(long when,boolean unlocked){locked=false;if(unlocked&&when>=start)unlocks++;}
    void finish(long now){close(now);}
    long used(String id){return times.getOrDefault(id,0L);}
}
