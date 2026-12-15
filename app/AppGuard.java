package fit.pace.daily;

import android.app.*;
import android.app.usage.*;
import android.content.*;
import android.content.pm.*;
import android.graphics.PixelFormat;
import android.os.*;
import android.provider.Settings;
import android.view.*;
import android.webkit.*;
import android.widget.Toast;
import java.time.LocalDate;
import java.util.*;
import org.json.*;

public final class AppGuard extends Service {
    static volatile boolean running;
    static SharedPreferences prefs(Context c){return c.getSharedPreferences("guard",0);}
    static boolean usage(Context c){
        return c.getSystemService(AppOpsManager.class).checkOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS,
            android.os.Process.myUid(),c.getPackageName())==AppOpsManager.MODE_ALLOWED;
    }
    static long strictUntil(Context c){
        if(FilterRules.scheduled(FilterRules.read(c)))return Long.MAX_VALUE;
        JSONObject focus=PaceWidget.parse(c.getSharedPreferences("focus",0).getString("rules","{}"));
        return Math.max(prefs(c).getLong("strict",0),focus.optBoolean("strict")?focus.optLong("until"):0);
    }
    static boolean strict(Context c){return strictUntil(c)>System.currentTimeMillis();}
    static int left(Context c){
        SharedPreferences p=prefs(c);
        return GuardPolicy.remaining(LocalDate.now().toString(),p.getString("date",""),p.getInt("used",0));
    }
    static Map<String,String> choices(Context c){
        Map<String,String> apps=new TreeMap<>();
        PackageManager pm=c.getPackageManager();
        for(ResolveInfo info:pm.queryIntentActivities(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER),0)){
            String id=info.activityInfo.packageName;
            apps.put(id,info.loadLabel(pm).toString());
        }
        for(ResolveInfo info:pm.queryIntentActivities(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME),0))
            apps.remove(info.activityInfo.packageName);
        apps.remove(c.getPackageName());
        apps.remove("com.android.settings");
        apps.remove("com.android.systemui");
        apps.remove("com.android.phone");
        apps.remove("com.android.emergency");
        android.telecom.TelecomManager tel=c.getSystemService(android.telecom.TelecomManager.class);
        if(tel!=null && tel.getDefaultDialerPackage()!=null)apps.remove(tel.getDefaultDialerPackage());
        return apps;
    }
    static Set<String> selected(Context c){
        return prefs(c).getStringSet("selected",Collections.emptySet());
    }
    static JSONObject limits(Context c){
        return PaceWidget.parse(prefs(c).getString("limits","{}"));
    }
    static String state(Context c,boolean list){
        try{
            JSONObject out=new JSONObject().put("usage",usage(c)).put("overlay",Settings.canDrawOverlays(c))
                .put("enabled",running).put("left",left(c)).put("until",strictUntil(c))
                .put("selected",new JSONArray(selected(c))).put("limits",limits(c));
            if(list)out.put("apps",new JSONObject(choices(c)));
            return out.toString();
        }catch(Exception e){return "{}";}
    }
    static void configure(Main c,String raw){
        if(strict(c)&&running)return;
        try{
            JSONObject config=new JSONObject(raw);
            JSONArray a=config.getJSONArray("selected");
            JSONObject requested=config.getJSONObject("limits"), saved=new JSONObject();
            Set<String> set=new HashSet<>();
            Map<String,String> available=choices(c);
            for(int i=0;i<a.length();i++)if(available.containsKey(a.optString(i)))set.add(a.optString(i));
            for(String id:set){
                int cap=requested.optInt(id,0);
                if(cap>0 && cap<=1440)saved.put(id,cap);
            }
            prefs(c).edit().putStringSet("selected",set).putString("limits",saved.toString()).apply();
            if(set.isEmpty())c.stopService(new Intent(c,AppGuard.class));
        }catch(Exception ignored){}
    }

    final Handler loop=new Handler(Looper.getMainLooper());
    String current="",passApp="";
    final Map<String,Long> emergencyPasses=new HashMap<>();
    long expires,cursor;
    String limitApp="";
    long dayStart,limitDeadline;
    int cap,limitGeneration;
    boolean loading;
    final java.util.concurrent.ExecutorService reader=java.util.concurrent.Executors.newSingleThreadExecutor();
    long balanceNow(){
        return cap>0?Math.max(0,limitDeadline-SystemClock.elapsedRealtime()):-1;
    }
    // Reconstruct today's usage on entry and date changes, not on every poll.
    void refreshLimit(){
        int next=limits(this).optInt(current,0);
        long start=LocalDate.now().atStartOfDay(java.time.ZoneId.systemDefault()).toInstant().toEpochMilli();
        if(limitApp.equals(current)&&dayStart==start&&next==cap)return;
        hide();
        limitApp=current;dayStart=start;cap=next;
        int generation=++limitGeneration;
        loading=cap>0;
        if(!loading)return;
        String id=current;
        reader.execute(()->{
            try{
                long sampled=SystemClock.elapsedRealtime();
                long used=UsageReport.usedToday(this,id,start);
                loop.post(()->{
                    if(generation!=limitGeneration || !id.equals(limitApp))return;
                    limitDeadline=sampled+GuardPolicy.balance(next,used);
                    loading=false;
                    loop.removeCallbacks(poll);
                    loop.post(poll);
                });
            }catch(Exception e){
                loop.post(()->{if(generation==limitGeneration && id.equals(limitApp))limitApp="";});
            }
        });
    }
    WebView popup;
    boolean shownStrict;
    int shownLeft;
    WindowManager windows;
    Map<String,String> labels;
    String template;
    public IBinder onBind(Intent i){return null;}
    public int onStartCommand(Intent i,int flags,int id){
        if(i!=null && "stop".equals(i.getAction())){
            stopSelf();return START_NOT_STICKY;
        }
        try{
            NotificationManager nm=getSystemService(NotificationManager.class);
            nm.createNotificationChannel(new NotificationChannel("guard","Distraction reminders",NotificationManager.IMPORTANCE_LOW));
            PendingIntent stop=PendingIntent.getService(this,70,new Intent(this,AppGuard.class).setAction("stop"),
                PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
            startForeground(624,new Notification.Builder(this,"guard").setSmallIcon(R.drawable.notification)
                .setContentTitle("Pace · Distraction reminders on")
                .setContentText("Tap to manage selected apps").setOngoing(true)
                .setContentIntent(PaceWidget.open(this,-4,6))
                .addAction(new Notification.Action.Builder(android.R.drawable.ic_media_pause,"Stop",stop).build()).build());
            windows=getSystemService(WindowManager.class);
            labels=choices(this);
            try(java.util.Scanner s=new java.util.Scanner(getAssets().open("pause.html"),"UTF-8")){
                template=s.useDelimiter("\\A").next();
            }
            running=true;
            cursor=System.currentTimeMillis()-120000;
            loop.removeCallbacks(poll);
            loop.post(poll);
        }catch(Exception e){fail();return START_NOT_STICKY;}
        return START_STICKY;
    }
    void fail(){
        hide();
        Toast.makeText(this,"Pace reminders stopped. Check Usage access and Display over other apps.",Toast.LENGTH_LONG).show();
        stopSelf();
    }
    public void onDestroy(){
        running=false;
        limitGeneration++;
        reader.shutdownNow();
        loop.removeCallbacksAndMessages(null);
        hide();
        super.onDestroy();
    }
    void hide(){
        if(popup==null)return;
        WebView old=popup; popup=null;
        try{windows.removeViewImmediate(old);}catch(Exception ignored){}
        old.destroy();
    }

    final Runnable poll=new Runnable(){
        public void run(){
            try{
                if(!usage(AppGuard.this)||!Settings.canDrawOverlays(AppGuard.this)){fail();return;}
                boolean awake=getSystemService(PowerManager.class).isInteractive()&&
                    !getSystemService(KeyguardManager.class).isKeyguardLocked();
                if(awake)checkForeground();
                else {hide();limitApp="";}
                loop.postDelayed(this,awake?950:3000);
            }catch(Exception e){hide();loop.postDelayed(this,3000);}
        }
    };
    void checkForeground(){
        long now=System.currentTimeMillis();
        if(now<cursor)cursor=now-2000;
        UsageEvents events=getSystemService(UsageStatsManager.class).queryEvents(Math.max(cursor-1500,now-120000),now);
        if(events==null)return;
        String next=current;
        UsageEvents.Event event=new UsageEvents.Event();
        while(events.hasNextEvent()){
            events.getNextEvent(event);
            String id=event.getPackageName();
            if(id==null)continue;
            if(event.getEventType()==UsageEvents.Event.MOVE_TO_FOREGROUND)next=id;
            else if(event.getEventType()==UsageEvents.Event.MOVE_TO_BACKGROUND && id.equals(next))next="";
        }
        cursor=now;
        if(!current.equals(next)){
            hide();limitApp="";current=next;
            // The pass retains its original elapsed-time deadline across app switches.
        }
        if(!selected(this).contains(current)||!labels.containsKey(current)){hide();return;}
        refreshLimit();
        if(loading)return;
        boolean locked=strict(this);
        long elapsed=SystemClock.elapsedRealtime();
        if((balanceNow()!=0 && GuardPolicy.allowed(current,passApp,elapsed,expires,locked,false)) ||
           GuardPolicy.allowed(current,current,elapsed,emergencyPasses.getOrDefault(current,0L),locked,true)){
            hide();return;
        }
        if(locked)passApp="";
        if(popup!=null && (shownStrict!=locked || shownLeft!=left(this)))hide();
        if(popup==null)show(locked);
    }
    void show(boolean locked){
        shownStrict=locked;shownLeft=left(this);
        final WebView w=new WebView(new ContextThemeWrapper(this,android.R.style.Theme_Material_Light_NoActionBar));
        popup=w;
        w.setBackgroundColor(0);
        w.getSettings().setJavaScriptEnabled(true);
        w.getSettings().setAllowContentAccess(false);
        w.getSettings().setAllowFileAccess(false);
        w.getSettings().setBlockNetworkLoads(true);
        w.setWebViewClient(new WebViewClient(){
            public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return true;}
            public boolean onRenderProcessGone(WebView v,RenderProcessGoneDetail detail){
                if(popup==v)hide();
                return true;
            }
            public void onPageFinished(WebView v,String url){
                if(popup==w)w.evaluateJavascript("setup("+JSONObject.quote(labels.get(current))+","+shownStrict+","+shownLeft+","+balanceNow()+","+cap+")",null);
            }
        });
        w.addJavascriptInterface(new Object(){
            @JavascriptInterface public void choose(int choice){
                loop.post(()->{if(popup==w)decide(choice);});
            }
        },"Pause");
        w.setOnKeyListener((v,key,e)->{
            if(key!=KeyEvent.KEYCODE_BACK)return false;
            if(e.getAction()==KeyEvent.ACTION_UP)decide(0);
            return true;
        });
        WindowManager.LayoutParams layout=new WindowManager.LayoutParams(-1,-1,
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
            WindowManager.LayoutParams.FLAG_SECURE,PixelFormat.TRANSLUCENT);
        layout.setTitle("Pace distraction reminder");
        windows.addView(w,layout);
        w.loadDataWithBaseURL(null,template,"text/html","UTF-8",null);
    }
    void decide(int choice){
        if(choice==0){
            current="";limitApp="";
            try{startActivity(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));}catch(Exception ignored){}
            hide();
            return;
        }
        int remaining=left(this);
        long duration=GuardPolicy.visitMs(choice,strict(this),remaining,balanceNow());
        if(duration==0){hide();return;}
        if(choice==-1 && !prefs(this).edit().putString("date",LocalDate.now().toString())
                .putInt("used",GuardPolicy.DAILY_LIMIT-remaining+1).commit()){
            hide();return;
        }
        long deadline=SystemClock.elapsedRealtime()+duration;
        if(choice==-1)emergencyPasses.put(current,deadline);
        else{passApp=current;expires=deadline;}
        hide();
    }
}
