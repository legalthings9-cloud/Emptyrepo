package fit.pace.daily;
import android.app.*;
import android.widget.Toast;
import android.os.*;
import android.content.*;
import android.webkit.*;
import android.net.Uri;
import android.health.connect.*;
import android.health.connect.datatypes.*;
import android.health.connect.datatypes.units.*;
import java.time.*;
import java.util.concurrent.*;
import java.io.*;
import java.net.URL;
import javax.net.ssl.HttpsURLConnection;
import org.json.*;

public class Main extends Activity {
 WebView web;
 android.widget.FrameLayout frame;
 boolean loaded;
 boolean foreground;
 long healthReadSequence;
 ValueCallback<Uri[]> picker;
 Uri cameraPhoto;
 final ExecutorService worker=Executors.newSingleThreadExecutor();
 static final String ROOT="https://pace.invalid/";
 private void applyAppearance(boolean dark){
  int statusBackground=android.graphics.Color.parseColor(dark?"#181f2d":"#f4f6fa");
  getWindow().setStatusBarColor(statusBackground);
  frame.setBackgroundColor(statusBackground);
  if(Build.VERSION.SDK_INT>=30){
   android.view.WindowInsetsController controller=getWindow().getInsetsController();
   if(controller!=null)controller.setSystemBarsAppearance(dark?0:android.view.WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS,
       android.view.WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS);
  }else getWindow().getDecorView().setSystemUiVisibility(dark?0:android.view.View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
 }
 protected void onCreate(Bundle b){
  super.onCreate(b);
  web=new WebView(this);
  // Resize the actual web surface. WebView padding alone can leave CSS dialogs under the IME.
  frame=new android.widget.FrameLayout(this);
  frame.addView(web,new android.widget.FrameLayout.LayoutParams(-1,-1));
  if(Build.VERSION.SDK_INT>=35) frame.setOnApplyWindowInsetsListener((v,w)->{
   android.graphics.Insets i=w.getInsets(android.view.WindowInsets.Type.systemBars()|android.view.WindowInsets.Type.ime()|android.view.WindowInsets.Type.displayCutout());
   v.setPadding(i.left,i.top,i.right,i.bottom);return android.view.WindowInsets.CONSUMED;});
  setContentView(frame);
  applyAppearance((getResources().getConfiguration().uiMode & android.content.res.Configuration.UI_MODE_NIGHT_MASK)
      == android.content.res.Configuration.UI_MODE_NIGHT_YES);
  web.getSettings().setJavaScriptEnabled(true);
  web.getSettings().setDomStorageEnabled(true);
  web.getSettings().setAllowFileAccess(false);
  web.setWebViewClient(new WebViewClient(){
   public void onPageFinished(WebView v,String url){loaded=true;openPanel();}
   public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return true;}
   public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r){
    String u=r.getUrl().toString();
    if(u.startsWith(ROOT)){
     String f=u.substring(ROOT.length());
     if(f.matches("[a-z]+[.](html|js|css|ttf|png)")||f.matches("foodphotos/food[a-z0-9]+[.]webp"))try{
      return new WebResourceResponse(f.endsWith("webp")?"image/webp":f.endsWith("png")?"image/png":f.endsWith("js")?"application/javascript":f.endsWith("css")?"text/css":f.endsWith("ttf")?"font/ttf":"text/html","UTF-8",getAssets().open(f));
     }catch(IOException ignored){}
    }
    return new WebResourceResponse("text/plain","UTF-8",null);
   }
  });
  web.setWebChromeClient(new WebChromeClient(){
   public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> cb,FileChooserParams p){
    if(picker!=null)picker.onReceiveValue(null);
    picker=cb;
    cameraPhoto=null;
    try{
     if(p.isCaptureEnabled()){
      cameraPhoto=MealPhotoProvider.create(Main.this);
      Intent capture=new Intent(android.provider.MediaStore.ACTION_IMAGE_CAPTURE);
      capture.putExtra(android.provider.MediaStore.EXTRA_OUTPUT,cameraPhoto);
      capture.setClipData(ClipData.newRawUri("Meal photo",cameraPhoto));
      capture.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
      startActivityForResult(capture,2);
     }else{
      Intent upload=new Intent(Intent.ACTION_GET_CONTENT).setType("image/*").addCategory(Intent.CATEGORY_OPENABLE);
      startActivityForResult(upload,2);
     }
    }catch(Exception e){
     if(cameraPhoto!=null)getContentResolver().delete(cameraPhoto,null,null);
     cameraPhoto=null;
     picker=null;
     cb.onReceiveValue(null);
     Toast.makeText(Main.this,p.isCaptureEnabled()?"Camera unavailable. Try Upload photo.":"Photo picker unavailable.",Toast.LENGTH_SHORT).show();
    }
    return true;
   }
  });
  web.addJavascriptInterface(new Bridge(),"Phone");
  web.loadUrl(ROOT+"index.html");
  if("android.intent.action.VIEW_PERMISSION_USAGE".equals(getIntent().getAction()))privacy();
 }
 @Override protected void onResume(){
  super.onResume();
  foreground=true;
  if(loaded)web.evaluateJavascript("window.refreshHealthConnect && refreshHealthConnect(true)",null);
 }

 @Override protected void onPause(){
  foreground=false;
  super.onPause();
 }

 @Override protected void onNewIntent(Intent intent){
  super.onNewIntent(intent);
  setIntent(intent);
  if(loaded)openPanel();
 }
 void openPanel(){
  Intent intent=getIntent();
  if(!"fit.pace.daily.OPEN_PANEL".equals(intent.getAction()))return;
  int tab=Math.max(0,Math.min(6,intent.getIntExtra("tab",0)));
  intent.setAction(null);
  web.evaluateJavascript("choose(today());go("+tab+")",null);
 }
 void privacy(){new AlertDialog.Builder(this).setTitle("Pace privacy").setMessage("Pace reads steps, distance, exercise time and active energy for daily totals. They stay on this device unless you enable health access for a coach request. Gemini receives only the inputs described before each AI request. Revoke access in Health Connect settings. Clear storage to erase local data.").setPositiveButton("OK",null).show();}
 protected void onActivityResult(int req,int res,Intent data){
  super.onActivityResult(req,res,data);
  if(req==2&&picker!=null){
   Uri u=cameraPhoto!=null?cameraPhoto:data==null?null:data.getData();
   if(cameraPhoto!=null){
    revokeUriPermission(cameraPhoto,Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
    if(res!=RESULT_OK)getContentResolver().delete(cameraPhoto,null,null);
    cameraPhoto=null;
   }
   ValueCallback<Uri[]> callback=picker;
   picker=null;
   callback.onReceiveValue(res==RESULT_OK&&u!=null&&"content".equals(u.getScheme())?new Uri[]{u}:null);
  }
 }
 public void onBackPressed(){web.evaluateJavascript("window.backPage && backPage()",v->{if(!"true".equals(v))moveTaskToBack(true);});}
 void emit(String fn,String arg){runOnUiThread(()->web.evaluateJavascript(fn+"("+JSONObject.quote(arg)+")",null));}
 final String[] perms={"android.permission.health.READ_STEPS","android.permission.health.READ_ACTIVE_CALORIES_BURNED","android.permission.health.READ_DISTANCE","android.permission.health.READ_EXERCISE"};
 String day;
 public void onRequestPermissionsResult(int code,String[] p,int[] g){super.onRequestPermissionsResult(code,p,g);if(code==1&&day!=null)readHealth(day,false);}
 void readHealth(String d,boolean automatic){
  String callback=automatic?"healthAutoResult":"syncResult";
  try{Health.read(this,d,callback,++healthReadSequence);}
  catch(Exception e){emit(callback,"Open Health Connect and check permissions.");}
 }

 boolean hasHealthAccess(){
  for(String permission:perms)if(checkSelfPermission(permission)==android.content.pm.PackageManager.PERMISSION_GRANTED)return true;
  return false;
 }
 @SuppressWarnings({"unchecked","rawtypes"})
 static class Health {
  static void read(Main a,String d,String callback,long sequence){
   HealthConnectManager m=a.getSystemService(HealthConnectManager.class);
   ZonedDateTime z=LocalDate.parse(d).atStartOfDay(ZoneId.systemDefault());
   TimeRangeFilter range=new TimeInstantRangeFilter.Builder().setStartTime(z.toInstant()).setEndTime(z.plusDays(1).toInstant()).build();
   AggregateRecordsRequest.Builder<Object> b=new AggregateRecordsRequest.Builder<>(range);
   AggregationType[] types={StepsRecord.STEPS_COUNT_TOTAL,ActiveCaloriesBurnedRecord.ACTIVE_CALORIES_TOTAL,DistanceRecord.DISTANCE_TOTAL,ExerciseSessionRecord.EXERCISE_DURATION_TOTAL};
   boolean any=false;
   for(int i=0;i<4;i++)if(a.checkSelfPermission(a.perms[i])==0){b.addAggregationType(types[i]);any=true;}
   if(!any){a.emit(callback,"Grant read access in Health Connect settings.");return;}
   m.aggregate(b.build(),a.getMainExecutor(),new OutcomeReceiver<AggregateRecordsResponse<Object>,HealthConnectException>(){
    public void onError(HealthConnectException e){a.emit(callback,"Sync failed. Check Health Connect permissions.");}
    public void onResult(AggregateRecordsResponse<Object> r){
     try{
      JSONObject j=new JSONObject().put("day",d).put("sequence",sequence);
      String[] names={"steps","active","km","minutes"};
      for(int i=0;i<4;i++)if(a.checkSelfPermission(a.perms[i])==0){
       Object v=r.get(types[i]);
       if(v instanceof Energy)v=Math.round(((Energy)v).getInCalories()/1000);
       if(v instanceof Length)v=((Length)v).getInMeters()/1000;
       if(v instanceof java.time.Duration)v=((java.time.Duration)v).toMinutes();
       j.put(names[i],v);
      }
      a.emit(callback,j.toString());
     }catch(Exception e){a.emit(callback,"Could not read metrics.");}
    }
   });
  }
 }
 class Bridge {
  @JavascriptInterface public void setAppearance(boolean dark){runOnUiThread(()->applyAppearance(dark));}
  @JavascriptInterface public boolean motionEnabled(){return android.animation.ValueAnimator.areAnimatorsEnabled();}
  @JavascriptInterface public void shareReview(String review){runOnUiThread(()->{
   if(review==null||review.isEmpty()||review.length()>5000)return;
   try{startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain")
     .putExtra(Intent.EXTRA_TEXT,review),"Share Pace summary"));}
   catch(Exception e){Toast.makeText(Main.this,"No sharing app available",Toast.LENGTH_LONG).show();}
  });}
  @JavascriptInterface public boolean readerBlocked(String url){return FilterRules.deny(Main.this,url);}
  @JavascriptInterface public String filters(){
   JSONObject data=FilterRules.read(Main.this);
   try{data.put("available",FocusFilter.AVAILABLE).put("running",FocusFilter.running)
    .put("active",FilterRules.enabled(Main.this,data)).put("scheduled",FilterRules.scheduled(data));}catch(Exception ignored){}
   return data.toString();
  }
  @JavascriptInterface public void saveFilters(String json){
   AppGuard.prefs(Main.this).edit().putString("filters",json).apply();
  }
  @JavascriptInterface public void openFilterSettings(){runOnUiThread(()->{
   try{startActivity(new Intent(android.provider.Settings.ACTION_ACCESSIBILITY_SETTINGS));}
   catch(Exception e){Toast.makeText(Main.this,"Open Android Accessibility settings",Toast.LENGTH_LONG).show();}
  });}
  @JavascriptInterface public String guardState(boolean apps){return AppGuard.state(Main.this,apps);}
  @JavascriptInterface public void selectApps(String json){AppGuard.configure(Main.this,json);}
  @JavascriptInterface public void overlaySettings(){runOnUiThread(()->{
   try{startActivity(new Intent(android.provider.Settings.ACTION_MANAGE_OVERLAY_PERMISSION,Uri.parse("package:"+getPackageName())));}
   catch(Exception e){Toast.makeText(Main.this,"Find Display over other apps in Android Settings",Toast.LENGTH_LONG).show();}
  });}
  @JavascriptInterface public void switchGuard(boolean on){runOnUiThread(()->{
   Intent service=new Intent(Main.this,AppGuard.class);
   try{
    if(!on)stopService(service);
    else if(!AppGuard.selected(Main.this).isEmpty()&&AppGuard.usage(Main.this)&&android.provider.Settings.canDrawOverlays(Main.this))
     startForegroundService(service);
   }catch(Exception e){Toast.makeText(Main.this,"Could not start distraction reminders",Toast.LENGTH_LONG).show();}
  });}
  @JavascriptInterface public void strictGuard(int minutes){
   if(!AppGuard.running||AppGuard.strict(Main.this)||(minutes!=15&&minutes!=30&&minutes!=60))return;
   AppGuard.prefs(Main.this).edit().putLong("strict",System.currentTimeMillis()+minutes*60000L).apply();
  }
  @JavascriptInterface public void studyReminder(String time,boolean weekdays){
   if(!time.isEmpty() && !time.matches("([01][0-9]|2[0-3]):[0-5][0-9]"))return;
   getSharedPreferences("focus",0).edit().putString("time",time).putBoolean("weekdays",weekdays).apply();
   StudyReminder.schedule(Main.this);
  }
  @JavascriptInterface public void openNutritionSource(int id){
   if(id<100000||id>9999999)return;
   runOnUiThread(()->{
    try{
     startActivity(new Intent(Intent.ACTION_VIEW,
      Uri.parse("https://fdc.nal.usda.gov/food-details/"+id+"/nutrients")));
    }catch(ActivityNotFoundException e){
     Toast.makeText(Main.this,"No browser available to open the nutrition source.",Toast.LENGTH_LONG).show();
    }
   });
  }
  @JavascriptInterface public void studyReader(String url,String video){
   runOnUiThread(()->{
    Intent intent=new Intent(Main.this,StudyReader.class).setData(Uri.parse(url));
    if(!video.isEmpty())intent.putExtra("video",video);
    startActivity(intent);
   });
  }
  @JavascriptInterface public void readUsage(){
   worker.execute(()->emit("usageResult",UsageReport.today(Main.this)));
  }
  @JavascriptInterface public void usageSettings(){runOnUiThread(()->{
   try{startActivity(new Intent(android.provider.Settings.ACTION_USAGE_ACCESS_SETTINGS));}
   catch(Exception e){Toast.makeText(Main.this,"Find Usage access in Settings",Toast.LENGTH_LONG).show();}
  });}
  @JavascriptInterface public void focusRules(String rules){
   getSharedPreferences("focus",0).edit().putString("rules",rules).apply();
   FocusAlarm.schedule(Main.this,rules);
  }
  @JavascriptInterface public void clearFocus(){switchGuard(false);AppGuard.prefs(Main.this).edit().clear().apply();FocusAlarm.schedule(Main.this,"{}");getSharedPreferences("focus",0).edit().clear().apply();StudyReminder.schedule(Main.this);}
  @JavascriptInterface public void wellbeing(){runOnUiThread(()->{
   try{startActivity(new Intent("android.settings.WELLBEING_SETTINGS"));}
   catch(ActivityNotFoundException | SecurityException e){
    try{startActivity(new Intent(android.provider.Settings.ACTION_SETTINGS));}
    catch(Exception ignored){}
    Toast.makeText(Main.this,"Search Settings for Digital Wellbeing",Toast.LENGTH_LONG).show();
   }
  });}
  @JavascriptInterface public boolean pinWidget(String config){return PaceWidget.pin(Main.this,config);}
  @JavascriptInterface public void dashboard(String json){
   runOnUiThread(()->{
    SharedPreferences prefs=PaceWidget.prefs(Main.this);
    JSONObject previous=PaceWidget.parse(prefs.getString("snapshot","{}"));
    JSONObject next=PaceWidget.parse(json);
    prefs.edit().putString("snapshot",json).apply();
    PaceWidget.refresh(Main.this);
    if(previous.optBoolean("reminder")!=next.optBoolean("reminder")||
       !previous.optString("time").equals(next.optString("time")))EveningReminder.schedule(Main.this);
   });
  }
  @JavascriptInterface public boolean notificationsEnabled(){
   return getSystemService(NotificationManager.class).areNotificationsEnabled();
  }
  @JavascriptInterface public void enableNotifications(){
   runOnUiThread(()->{
    if(Build.VERSION.SDK_INT>=33&&checkSelfPermission("android.permission.POST_NOTIFICATIONS")!=0){
     requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"},7);
    }else if(!getSystemService(NotificationManager.class).areNotificationsEnabled()){
     startActivity(new Intent(android.provider.Settings.ACTION_APP_NOTIFICATION_SETTINGS)
      .putExtra(android.provider.Settings.EXTRA_APP_PACKAGE,getPackageName()));
    }
   });
  }
  private final String alias="pace.gemini";
  private java.security.Key deviceKey()throws Exception{
   java.security.KeyStore store=java.security.KeyStore.getInstance("AndroidKeyStore");
   store.load(null);
   if(store.containsAlias(alias))return store.getKey(alias,null);
   javax.crypto.KeyGenerator gen=javax.crypto.KeyGenerator.getInstance("AES","AndroidKeyStore");
   gen.init(new android.security.keystore.KeyGenParameterSpec.Builder(alias,3).setBlockModes("GCM").setEncryptionPaddings("NoPadding").build());
   return gen.generateKey();
  }
  @JavascriptInterface public boolean saveKey(String value){return saveSecret("device",value);}
  @JavascriptInterface public String savedKey(){return readSecret("device");}
  @JavascriptInterface public boolean saveNvidiaKey(String value){return saveSecret("nvidia_device",value);}
  @JavascriptInterface public String savedNvidiaKey(){return readSecret("nvidia_device");}

  private boolean saveSecret(String store,String value){
   SharedPreferences pref=getSharedPreferences(store,MODE_PRIVATE);
   if(value.isEmpty())return pref.edit().clear().commit();
   try{
    javax.crypto.Cipher cipher=javax.crypto.Cipher.getInstance("AES/GCM/NoPadding");
    cipher.init(javax.crypto.Cipher.ENCRYPT_MODE,deviceKey());
    byte[] encrypted=cipher.doFinal(value.getBytes("UTF-8"));
    return pref.edit().putString("iv",android.util.Base64.encodeToString(cipher.getIV(),2)).putString("value",android.util.Base64.encodeToString(encrypted,2)).commit();
   }catch(Exception e){return false;}
  }
  private String readSecret(String store){
   SharedPreferences pref=getSharedPreferences(store,MODE_PRIVATE);
   if(!pref.contains("value"))return "";
   try{
    javax.crypto.Cipher cipher=javax.crypto.Cipher.getInstance("AES/GCM/NoPadding");
    cipher.init(javax.crypto.Cipher.DECRYPT_MODE,deviceKey(),new javax.crypto.spec.GCMParameterSpec(128,android.util.Base64.decode(pref.getString("iv",""),2)));
    return new String(cipher.doFinal(android.util.Base64.decode(pref.getString("value",""),2)),"UTF-8");
   }catch(Exception e){return "";}
  }
  @JavascriptInterface public String healthConnectState(){
   if(Build.VERSION.SDK_INT<34)return "unsupported";
   return hasHealthAccess()?"connected":"permission";
  }

  @JavascriptInterface public void autoSyncHealth(String d){runOnUiThread(()->{
   if(Build.VERSION.SDK_INT>=34&&foreground&&hasHealthAccess())readHealth(d,true);
  });}

  @JavascriptInterface public void sync(String d,boolean full){runOnUiThread(()->{
   if(Build.VERSION.SDK_INT<34){emit("syncResult","Pace sync requires Android 14 or later.");return;}
   day=d;
   if(full){requestPermissions(perms,1);return;}
   if(hasHealthAccess()){readHealth(d,false);return;}
   requestPermissions(new String[]{perms[0]},1);
  });}

  @JavascriptInterface public void listModels(String key,String requestId){
   worker.execute(()->{
    JSONArray models=new JSONArray();
    try{
     String token="";
     do{
      String url="https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000";
      if(!token.isEmpty())url+="&pageToken="+java.net.URLEncoder.encode(token,"UTF-8");
      HttpsURLConnection connection=(HttpsURLConnection)new URL(url).openConnection();
      JSONObject payload;
      try{
       connection.setInstanceFollowRedirects(false);
       connection.setConnectTimeout(10000);
       connection.setReadTimeout(10000);
       connection.setRequestProperty("x-goog-api-key",key);
       int status=connection.getResponseCode();
       if(status!=200){
        emit("geminiModels",new JSONObject().put("id",requestId).put("error","Google returned "+status+" while listing models. Check this key in Google AI Studio.").toString());
        return;
       }
       try(BufferedReader in=new BufferedReader(new InputStreamReader(connection.getInputStream(),"UTF-8"))){
        StringBuilder json=new StringBuilder();
        for(String line;(line=in.readLine())!=null;)json.append(line);
        payload=new JSONObject(json.toString());
       }
      }finally{connection.disconnect();}
      JSONArray available=payload.optJSONArray("models");
      if(available!=null)for(int i=0;i<available.length();i++){
       JSONObject candidate=available.getJSONObject(i);
       String name=candidate.optString("name");
       JSONArray methods=candidate.optJSONArray("supportedGenerationMethods");
       if(!name.matches("models/gemini-[A-Za-z0-9.-]+")||methods==null)continue;
       for(int m=0;m<methods.length();m++)if("generateContent".equals(methods.optString(m))){
        models.put(name.substring("models/".length()));
        break;
       }
      }
      token=payload.optString("nextPageToken");
     }while(!token.isEmpty());
     emit("geminiModels",new JSONObject().put("id",requestId).put("models",models).toString());
    }catch(Exception e){
     try{emit("geminiModels",new JSONObject().put("id",requestId).put("error","Could not load models. Check your connection and try again.").toString());}
     catch(JSONException ignored){}
    }
   });
  }
  private void emitStream(String fn,String id,String value){
   try{emit(fn,new JSONObject().put("id",id).put("value",value).toString());}
   catch(JSONException ignored){}
  }
  private void readNvidiaStream(HttpsURLConnection connection,String id,StringBuilder content)throws IOException,JSONException{
   try(BufferedReader in=new BufferedReader(new InputStreamReader(connection.getInputStream(),"UTF-8"))){
    for(String line;(line=in.readLine())!=null;){
     if(!line.startsWith("data:"))continue;
     String data=line.substring(5).trim();
     if("[DONE]".equals(data))break;
     if(data.isEmpty())continue;
     JSONObject packet=new JSONObject(data);
     JSONArray choices=packet.optJSONArray("choices");
     if(choices==null||choices.length()==0)continue;
     JSONObject choice=choices.getJSONObject(0);
     if("length".equals(choice.optString("finish_reason")))throw new IOException("Incomplete reply");
     JSONObject delta=choice.optJSONObject("delta");
     if(delta==null)continue;
     String part=delta.isNull("content")?"":delta.optString("content","");
     if(part.isEmpty())continue;
     content.append(part);
     emitStream("aiStreamChunk",id,part);
    }
   }
  }
  @JavascriptInterface public void askNvidiaStream(String id,String key,String prompt,String photo,boolean weeklyPlan,boolean coach){
   worker.execute(()->{
    HttpsURLConnection connection=null;
    try{
     JSONArray parts=new JSONArray().put(new JSONObject().put("type","text").put("text",prompt));
     if(!photo.isEmpty()){
      JSONArray images=photo.startsWith("[")?new JSONArray(photo):new JSONArray().put(photo);
      for(int i=0;i<Math.min(3,images.length());i++){
       JSONObject image=new JSONObject().put("url","data:image/jpeg;base64,"+images.getString(i));
       parts.put(new JSONObject().put("type","image_url").put("image_url",image));
      }
     }
     JSONObject message=new JSONObject().put("role","user").put("content",photo.isEmpty()?prompt:parts);
     JSONObject body=new JSONObject().put("model",NvidiaCoachPolicy.MODEL)
      .put("messages",new JSONArray().put(message)).put("temperature",0.1).put("stream",true);
     int status;
     boolean thinking=coach,includeSetting=true;
     for(;;){
      if(includeSetting)body.put("chat_template_kwargs",new JSONObject().put("enable_thinking",thinking));
      else body.remove("chat_template_kwargs");
      body.put("max_tokens",NvidiaCoachPolicy.maxTokens(thinking,weeklyPlan));
      connection=openNvidia(key,body);
      status=connection.getResponseCode();
      if(!thinking||(status!=400&&status!=422))break;
      NvidiaCoachPolicy.Retry retry=NvidiaCoachPolicy.retryWithoutThinking(thinking,status,nvidiaErrorText(connection));
      if(retry==NvidiaCoachPolicy.Retry.NONE)break;
      includeSetting=retry!=NvidiaCoachPolicy.Retry.OMIT_SETTING;
      connection.disconnect();
      thinking=false;
     }
     if(status!=200){emitStream("aiStreamFailure",id,"NVIDIA NIM returned "+status+". Check your key, model access, credits or request limit.");return;}
     StringBuilder content=new StringBuilder();
     readNvidiaStream(connection,id,content);
     String visible=NvidiaCoachPolicy.visibleContent(content.toString());
     if(visible.isEmpty())emitStream("aiStreamFailure",id,"NVIDIA returned an empty reply. Try again.");
     else emitStream("aiStreamDone",id,visible);
    }catch(Exception e){emitStream("aiStreamFailure",id,"No usable NVIDIA NIM reply. Check your connection and try again.");}
    finally{if(connection!=null)connection.disconnect();}
   });
  }
  @JavascriptInterface public void askStream(String id,String key,String model,String prompt,String photo,String schema){
   worker.execute(()->{
    HttpsURLConnection connection=null;
    try{
     if(!model.matches("[a-zA-Z0-9.-]+"))throw new IOException();
     URL url=new URL("https://generativelanguage.googleapis.com/v1beta/models/"+model+":streamGenerateContent?alt=sse");
     connection=(HttpsURLConnection)url.openConnection();
     connection.setInstanceFollowRedirects(false);connection.setConnectTimeout(15000);connection.setReadTimeout(60000);
     connection.setRequestProperty("x-goog-api-key",key);connection.setRequestProperty("Content-Type","application/json");connection.setDoOutput(true);
     JSONArray parts=new JSONArray().put(new JSONObject().put("text",prompt));
     if(!photo.isEmpty()){
      JSONArray images=photo.startsWith("[")?new JSONArray(photo):new JSONArray().put(photo);
      for(int i=0;i<Math.min(3,images.length());i++)
       parts.put(new JSONObject().put("inline_data",new JSONObject().put("mime_type","image/jpeg").put("data",images.getString(i))));
     }
     JSONObject generation=new JSONObject().put("responseMimeType","application/json");
     if(!schema.isEmpty())generation.put("responseSchema",new JSONObject(schema));
     JSONObject body=new JSONObject().put("contents",new JSONArray().put(new JSONObject().put("parts",parts)))
      .put("generationConfig",generation);
     try(OutputStream out=connection.getOutputStream()){out.write(body.toString().getBytes("UTF-8"));}
     int status=connection.getResponseCode();
     if(status!=200){
      String message=status==404?"Gemini could not find "+model+" for this key. Check available models in Settings.":"Google returned "+status+". Check your key, quota and model.";
      emitStream("aiStreamFailure",id,message);return;
     }
     StringBuilder response=new StringBuilder();
     try(BufferedReader in=new BufferedReader(new InputStreamReader(connection.getInputStream(),"UTF-8"))){
      for(String line;(line=in.readLine())!=null;){
       if(!line.startsWith("data:"))continue;
       String data=line.substring(5).trim();
       if("[DONE]".equals(data))break;
     if(data.isEmpty())continue;
       JSONArray candidates=new JSONObject(data).optJSONArray("candidates");
       if(candidates==null||candidates.length()==0)continue;
       JSONObject candidate=candidates.getJSONObject(0);
       String finish=candidate.optString("finishReason","");
       if(!finish.isEmpty()&&!"STOP".equals(finish))throw new IOException("Incomplete reply");
       JSONObject content=candidate.optJSONObject("content");
       JSONArray output=content==null?null:content.optJSONArray("parts");
       if(output==null)continue;
       for(int i=0;i<output.length();i++){
        JSONObject part=output.getJSONObject(i);
        if(part.optBoolean("thought"))continue;
        String delta=part.optString("text","");
        if(!delta.isEmpty()){response.append(delta);emitStream("aiStreamChunk",id,delta);}
       }
      }
     }
     if(response.toString().trim().isEmpty())emitStream("aiStreamFailure",id,"Google returned an empty reply. Try again.");
     else emitStream("aiStreamDone",id,response.toString());
    }catch(Exception e){emitStream("aiStreamFailure",id,"No usable reply. Check connection and model, then try again.");}
    finally{if(connection!=null)connection.disconnect();}
   });
  }
  @JavascriptInterface public void askNvidia(String key,String prompt,String photo,boolean weeklyPlan,boolean coach){
   worker.execute(()->{
    HttpsURLConnection connection=null;
    try{
     JSONArray parts=new JSONArray().put(new JSONObject().put("type","text").put("text",prompt));
     if(!photo.isEmpty()){
      JSONArray images=photo.startsWith("[")?new JSONArray(photo):new JSONArray().put(photo);
      for(int i=0;i<Math.min(3,images.length());i++){
       JSONObject image=new JSONObject().put("url","data:image/jpeg;base64,"+images.getString(i));
       parts.put(new JSONObject().put("type","image_url").put("image_url",image));
      }
     }
     JSONObject message=new JSONObject().put("role","user").put("content",photo.isEmpty()?prompt:parts);
     JSONObject body=new JSONObject()
      .put("model",NvidiaCoachPolicy.MODEL)
      .put("messages",new JSONArray().put(message))
      .put("temperature",0.1)
      .put("stream",false);
     int status;
     boolean thinking=coach;
     boolean includeSetting=true;
     for(;;){
      if(includeSetting)body.put("chat_template_kwargs",new JSONObject().put("enable_thinking",thinking));
      else body.remove("chat_template_kwargs");
      body.put("max_tokens",NvidiaCoachPolicy.maxTokens(thinking,weeklyPlan));
      connection=openNvidia(key,body);
      status=connection.getResponseCode();
      if(!thinking||(status!=400&&status!=422))break;
      NvidiaCoachPolicy.Retry retry=NvidiaCoachPolicy.retryWithoutThinking(thinking,status,nvidiaErrorText(connection));
      if(retry==NvidiaCoachPolicy.Retry.NONE)break;
      includeSetting=retry!=NvidiaCoachPolicy.Retry.OMIT_SETTING;
      connection.disconnect();
      thinking=false;
     }
     if(status!=200){
      String hint;
      switch(status){
       case 401:case 403:hint="Check your NVIDIA NIM key and access to this model.";break;
       case 402:hint="Check your NVIDIA account credits or billing.";break;
       case 404:hint="Nemotron 3.5 Super VL is unavailable for this NVIDIA account.";break;
       case 429:hint="NVIDIA's request limit was reached. Try again later.";break;
       default:hint="Try again later.";
      }
      emit("aiError","NVIDIA NIM returned "+status+". "+hint);
      return;
     }
     try(BufferedReader in=new BufferedReader(new InputStreamReader(connection.getInputStream(),"UTF-8"))){
      StringBuilder payload=new StringBuilder();
      for(String line;(line=in.readLine())!=null;)payload.append(line);
      JSONObject choice=new JSONObject(payload.toString()).getJSONArray("choices").getJSONObject(0);
      String content=NvidiaCoachPolicy.visibleContent(choice.getJSONObject("message").optString("content",""));
      if(content.trim().isEmpty()||"length".equals(choice.optString("finish_reason"))){
       emit("aiError","NVIDIA returned an incomplete reply. Try a shorter request.");
       return;
      }
      emit("aiResult",content);
     }
    }catch(Exception e){emit("aiError","No usable NVIDIA NIM reply. Check your connection and try again.");}
    finally{if(connection!=null)connection.disconnect();}
   });
  }
  private HttpsURLConnection openNvidia(String key,JSONObject body)throws IOException{
   HttpsURLConnection connection=(HttpsURLConnection)new URL(NvidiaCoachPolicy.ENDPOINT).openConnection();
   connection.setInstanceFollowRedirects(false);
   connection.setConnectTimeout(15000);
   connection.setReadTimeout(60000);
   connection.setRequestProperty("Authorization","Bearer "+key);
   connection.setRequestProperty("Content-Type","application/json");
   connection.setDoOutput(true);
   try(OutputStream out=connection.getOutputStream()){
    out.write(body.toString().getBytes("UTF-8"));
   }catch(IOException e){
    connection.disconnect();
    throw e;
   }
   return connection;
  }
  private String nvidiaErrorText(HttpsURLConnection connection){
   InputStream error=connection.getErrorStream();
   if(error==null)return "";
   try(Reader reader=new InputStreamReader(error,"UTF-8")){
    char[] buffer=new char[4096];
    int count=reader.read(buffer);
    return count>0?new String(buffer,0,count):"";
   }catch(IOException e){return "";}
  }
  @JavascriptInterface public void ask(String key,String model,String prompt,String photo,String schema){
   worker.execute(()->{
    try{
     if(!model.matches("[a-zA-Z0-9.-]+"))throw new IOException();
     HttpsURLConnection c=(HttpsURLConnection)new URL("https://generativelanguage.googleapis.com/v1beta/models/"+model+":generateContent").openConnection();
     c.setInstanceFollowRedirects(false);c.setConnectTimeout(15000);c.setReadTimeout(60000);
     c.setRequestProperty("x-goog-api-key",key);c.setRequestProperty("Content-Type","application/json");c.setDoOutput(true);
     JSONArray parts=new JSONArray().put(new JSONObject().put("text",prompt));
     if(!photo.isEmpty()){
      JSONArray images=photo.startsWith("[")?new JSONArray(photo):new JSONArray().put(photo);
      for(int i=0;i<Math.min(3,images.length());i++)
       parts.put(new JSONObject().put("inline_data",new JSONObject().put("mime_type","image/jpeg").put("data",images.getString(i))));
     }
     JSONObject body=new JSONObject().put("contents",new JSONArray().put(new JSONObject().put("parts",parts))).put("generationConfig",new JSONObject().put("responseMimeType","application/json"));
     if(!schema.isEmpty())body.getJSONObject("generationConfig").put("responseSchema",new JSONObject(schema));
     try(OutputStream o=c.getOutputStream()){o.write(body.toString().getBytes("UTF-8"));}
     int status=c.getResponseCode();
     if(status==404){emit("aiError","Gemini could not find "+model+" for this key (404). Open Gemini settings and check available models for the key you used.");return;}
     if(status!=200){emit("aiError","Google returned "+status+". Check your key, quota and model.");return;}
     try(BufferedReader in=new BufferedReader(new InputStreamReader(c.getInputStream(),"UTF-8"))){
      StringBuilder s=new StringBuilder();String l;
      while((l=in.readLine())!=null)s.append(l);
      emit("aiResult",new JSONObject(s.toString()).getJSONArray("candidates").getJSONObject(0).getJSONObject("content").getJSONArray("parts").getJSONObject(0).getString("text"));
     }
    }catch(Exception e){emit("aiError","No usable reply. Check connection and model, then retry.");}
   });
  }
 }
}
