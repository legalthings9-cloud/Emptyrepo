package fit.pace.daily;
import android.accessibilityservice.AccessibilityService;
import android.os.*;
import android.view.accessibility.*;
import android.widget.Toast;
import org.json.JSONObject;

public final class FocusFilter extends AccessibilityService {
    static volatile boolean running;
    static final boolean AVAILABLE=true;
    private static final String YT="com.google.android.youtube", IG="com.instagram.android";
    private final Handler handler=new Handler(Looper.getMainLooper());
    private long last;
    private boolean queued;
    private String lastPackage="";
    private final Runnable scan=()->{
        queued=false;try{inspect();}catch(RuntimeException ignored){}
    };
    protected void onServiceConnected(){running=true;}
    public void onDestroy(){running=false;handler.removeCallbacks(scan);super.onDestroy();}
    public void onInterrupt(){queued=false;handler.removeCallbacks(scan);}
    public void onAccessibilityEvent(AccessibilityEvent e){
        if(!queued){queued=true;handler.postDelayed(scan,150);}
    }
    private AccessibilityNodeInfo find(AccessibilityNodeInfo root,String pkg,String... ids){
        for(String id:ids)
            for(AccessibilityNodeInfo node:root.findAccessibilityNodeInfosByViewId(pkg+":id/"+id))
                if(node.isVisibleToUser())return node;
        return null;
    }
    private void inspect(){
        JSONObject r=FilterRules.read(this);
        if(!r.optBoolean("lectures")&&!r.optBoolean("shorts")&&!r.optBoolean("reels")
                && (r.optJSONArray("sites")==null || r.optJSONArray("sites").length()==0))return;
        if(!FilterRules.enabled(this,r))return;
        AccessibilityNodeInfo root=getRootInActiveWindow();
        if(root==null)return;
        String pkg=String.valueOf(root.getPackageName());
        String reason;
        if(pkg.equals(YT)){
            if(r.optBoolean("lectures"))reason="Open saved lectures in Pace";
            else if(r.optBoolean("shorts")&&find(root,pkg,"reel_watch_fragment_root","reel_player_page_container","reel_watch_player","reel_watch_fragment","reel_pager")!=null)
                reason="Shorts paused";
            else return;
        }else if(pkg.equals(IG)){
            if(!r.optBoolean("reels")||find(root,pkg,"clips_viewer_view_pager","clips_viewer_root","clips_viewer_viewpager","clips_viewer_container") == null)return;
            reason="Reels paused";
        }else{
            if( (r.optJSONArray("sites")==null||r.optJSONArray("sites").length()==0)
                && !r.optBoolean("shorts")&&!r.optBoolean("reels"))return;
            AccessibilityNodeInfo field;
            switch(pkg){
                case "com.android.chrome":case "com.brave.browser":case "com.microsoft.emmx":
                    field=find(root,pkg,"url_bar");break;
                case "org.mozilla.firefox":field=find(root,pkg,"mozac_browser_toolbar_url_view","url_bar_title");break;
                case "com.sec.android.app.sbrowser":field=find(root,pkg,"location_bar_edit_text","url_bar");break;
                default:return;
            }
            if(field==null||field.isPassword()||field.isFocused()||field.getText()==null)return;
            if(!FilterRules.blocked(r,field.getText().toString()))return;
            reason="Site paused";
        }
        AccessibilityNodeInfo check=getRootInActiveWindow();
        if(check==null||!pkg.equals(String.valueOf(check.getPackageName())))return;
        long now=SystemClock.elapsedRealtime();
        if(now-last<800)return;
        boolean home=r.optBoolean("lectures")&&pkg.equals(YT)||pkg.equals(lastPackage)&&now-last<3000;
        last=now;lastPackage=pkg;
        performGlobalAction(home?GLOBAL_ACTION_HOME:GLOBAL_ACTION_BACK);
        Toast.makeText(this,"Pace · "+reason,Toast.LENGTH_SHORT).show();
        handler.removeCallbacks(scan);
        handler.postDelayed(scan,1050);
    }
}
