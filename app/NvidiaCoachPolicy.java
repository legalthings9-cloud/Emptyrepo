package fit.pace.daily;

import java.util.Locale;

final class NvidiaCoachPolicy {
 static final String MODEL="nvidia/nemotron-3.5-super-vl-120b-a12b";
 static final String ENDPOINT="https://integrate.api.nvidia.com/v1/chat/completions";

 static String visibleContent(String content){
  return content.replaceAll("(?is)<think>.*?</think>","").replaceFirst("(?is)<think>.*$","").trim();
 }

 static int maxTokens(boolean thinking,boolean weeklyPlan){
  return thinking?4096:weeklyPlan?2400:900;
 }

 enum Retry { NONE, DISABLED, OMIT_SETTING }

 static Retry retryWithoutThinking(boolean thinking,int status,String error){
  if(!thinking||(status!=400&&status!=422))return Retry.NONE;
  String message=error.toLowerCase(Locale.ROOT);
  boolean setting=message.contains("enable_thinking")||message.contains("chat_template_kwargs");
  boolean rejected=setting&&(message.contains("unsupported")||message.contains("not supported")||
   message.contains("not allowed")||message.contains("unknown")||message.contains("unexpected")||
   message.contains("extra inputs")||message.contains("invalid"));
  if(!rejected)return Retry.NONE;
  return message.contains("enable_thinking")?Retry.DISABLED:Retry.OMIT_SETTING;
 }
}
