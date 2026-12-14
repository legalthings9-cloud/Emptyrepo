package fit.pace.daily;

import android.app.Activity;
import android.os.Bundle;
import android.net.Uri;
import android.view.ViewGroup;
import android.webkit.*;
import android.widget.*;

public final class StudyReader extends Activity {
    private WebView page;
    private String host, video;
    private boolean allowed(Uri u) {
        if(FilterRules.deny(this,u.toString()))return false;
        return "https".equals(u.getScheme()) && host.equals(u.getHost()) &&
            u.getUserInfo()==null && u.getPort()==-1 &&
            (video==null || ("/embed/"+video).equals(u.getPath()));
    }
    private boolean paused;
    private void checkPage(String url){
        if(page==null||url==null||isFinishing())return;
        if(FilterRules.deny(this,url)){
            page.stopLoading();
            page.onPause();
            finish();
            Toast.makeText(this,"Pace paused this link",Toast.LENGTH_SHORT).show();
            return;
        }
        if(video!=null)return;
        org.json.JSONObject r=FilterRules.read(this);
        boolean enabled=FilterRules.enabled(this,r);
        String css="";
        if(enabled&&FilterPolicy.matches(host,"youtube.com")&&r.optBoolean("shorts"))
            css="a[href^='/shorts/'],a[href='/shorts'],a[href*='.youtube.com/shorts/'],ytm-reel-shelf-renderer,ytm-shorts-lockup-view-model{display:none!important}";
        if(enabled&&FilterPolicy.matches(host,"instagram.com")&&r.optBoolean("reels"))
            css="a[href^='/reel/'],a[href^='/reels/'],a[href='/reels'],a[href*='.instagram.com/reel/']{display:none!important}";
        if(!css.equals(lastCss)){
            lastCss=css;
            page.evaluateJavascript("(()=>{if(!document.head)return;let s=document.getElementById('pace-feed-style');if(!s){s=document.createElement('style');s.id='pace-feed-style';document.head.appendChild(s)}s.textContent="+org.json.JSONObject.quote(css)+"})()",null);
        }
    }
    private String lastCss="";
    private final Runnable checkRules=new Runnable(){
        public void run(){
            if(page==null||isFinishing())return;
            if(paused)return;
            checkPage(page.getUrl());
            if(!isFinishing())page.postDelayed(this,1000);
        }
    };
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        Uri u=getIntent().getData();
        if(u==null || (host=u.getHost())==null || !host.matches("[a-z0-9.-]+") ||
            host.endsWith(".invalid") || host.equals("localhost")) {finish();return;}
        video=getIntent().getStringExtra("video");
        if(!allowed(u) || (video!=null && (!"www.youtube-nocookie.com".equals(host) ||
                !video.matches("[a-zA-Z0-9_-]{11}")))) {finish();return;}
        LinearLayout box=new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setFitsSystemWindows(true);
        Button back=new Button(this);
        back.setText("‹  Pace    ·    "+host);
        back.setAllCaps(false);
        back.setOnClickListener(v->finish());
        box.addView(back);
        page=new WebView(this);
        box.addView(page,new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT,0,1));
        setContentView(box);
        // External pages never share the journal WebView or its native bridge.
        WebSettings s=page.getSettings();
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        page.setWebViewClient(new WebViewClient(){
            public void doUpdateVisitedHistory(WebView w,String url,boolean reload){
                checkPage(url);
            }
            public void onPageFinished(WebView w,String url){
                lastCss="";
                checkPage(w.getUrl());
            }
            public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest req) {
                if(!req.isForMainFrame() || allowed(req.getUrl())) return false;
                Toast.makeText(StudyReader.this,"Outside this study resource",Toast.LENGTH_SHORT).show();
                return true;
            }
            public WebResourceResponse shouldInterceptRequest(WebView w,WebResourceRequest req) {
                if(req.isForMainFrame() && !allowed(req.getUrl()))
                    return new WebResourceResponse("text/plain","UTF-8",null);
                return null;
            }
        });
        if(video==null) page.loadUrl(u.toString());
        else page.loadUrl(u.toString(),java.util.Collections.singletonMap("Referer","https://"+getPackageName()+"/"));
    }
    public void onBackPressed(){if(page.canGoBack()) page.goBack(); else finish();}
    protected void onPause(){paused=true;if(page!=null){page.removeCallbacks(checkRules);page.onPause();}super.onPause();}
    protected void onResume(){paused=false;super.onResume();if(page!=null){page.onResume();page.post(checkRules);}}
    protected void onDestroy(){if(page!=null)page.destroy();super.onDestroy();}
}
