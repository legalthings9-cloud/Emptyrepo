package fit.pace.daily;

import android.app.usage.*;
import android.content.Context;
import android.content.pm.PackageManager;
import java.time.*;
import java.util.Map;
import org.json.*;

final class UsageReport {
    static DailyUsage read(Context c,long start){
        long now=System.currentTimeMillis();
        UsageEvents events=c.getSystemService(UsageStatsManager.class).queryEvents(start-86400000L,now);
        if(events==null)throw new IllegalStateException("Usage events unavailable");
        DailyUsage day=new DailyUsage(start);
        UsageEvents.Event e=new UsageEvents.Event();
        while(events.hasNextEvent()){
            events.getNextEvent(e);
            long t=e.getTimeStamp();
            switch(e.getEventType()){
                case UsageEvents.Event.MOVE_TO_FOREGROUND:day.resume(e.getPackageName(),t);break;
                case UsageEvents.Event.MOVE_TO_BACKGROUND:day.pause(e.getPackageName(),t);break;
                case UsageEvents.Event.KEYGUARD_SHOWN:
                case UsageEvents.Event.SCREEN_NON_INTERACTIVE:day.lock(t);break;
                case UsageEvents.Event.KEYGUARD_HIDDEN:day.wake(t,true);break;
                case UsageEvents.Event.SCREEN_INTERACTIVE:day.wake(t,false);break;
            }
        }
        day.finish(now);
        return day;
    }
    static long usedToday(Context c,String id,long start){return read(c,start).used(id);}
    static String today(Context c) {
        try {
            if(!AppGuard.usage(c))return "{\"denied\":true}";
            DailyUsage day=read(c,LocalDate.now().atStartOfDay(ZoneId.systemDefault()).toInstant().toEpochMilli());
            JSONObject apps=new JSONObject();
            PackageManager pm=c.getPackageManager();
            for(Map.Entry<String,Long> entry:day.times.entrySet()){
                String id=entry.getKey(),name=id;
                if(id.equals("com.android.systemui")||id.equals("android"))continue;
                try{name=pm.getApplicationLabel(pm.getApplicationInfo(id,0)).toString();}
                catch(PackageManager.NameNotFoundException ignored){}
                apps.put(id,new JSONObject().put("name",name).put("ms",entry.getValue()).put("visits",day.visits.get(id)));
            }
            return new JSONObject().put("apps",apps).put("unlocks",day.unlocks).toString();
        }catch(Exception error){return "{}";}
    }
}
