package fit.pace.daily;
import android.content.*;
import org.json.*;
import java.time.*;

final class FilterRules {
    static JSONObject read(Context c){
        return PaceWidget.parse(AppGuard.prefs(c).getString("filters","{}"));
    }
    static boolean scheduled(JSONObject r){
        return r.optBoolean("schedule") && FilterPolicy.scheduled(LocalDateTime.now(),r.optString("from"),r.optString("to"),r.optBoolean("weekdays"));
    }
    static boolean enabled(Context c,JSONObject r){
        String mode=r.optString("when");
        if("always".equals(mode))return true;
        if(!"focus".equals(mode))return false;
        JSONObject focus=PaceWidget.parse(c.getSharedPreferences("focus",0).getString("rules","{}"));
        return focus.optLong("until")>System.currentTimeMillis()||AppGuard.strict(c);
    }
    static boolean blocked(JSONObject r,String url){
        JSONArray list=r.optJSONArray("sites");
        String[] hosts=new String[list==null?0:list.length()];
        for(int i=0;i<hosts.length;i++)hosts[i]=list.optString(i);
        return FilterPolicy.blocked(url,hosts,r.optBoolean("only")&&hosts.length>0,r.optBoolean("shorts"),r.optBoolean("reels"));
    }
    static boolean deny(Context c,String url){
        JSONObject rules=read(c);
        return enabled(c,rules)&&blocked(rules,url);
    }
}
