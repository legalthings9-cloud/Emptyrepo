package fit.pace.daily;

final class NvidiaCoachPolicyTest {
 public static void main(String[] args){
  assert NvidiaCoachPolicy.MODEL.equals("nvidia/nemotron-3.5-super-vl-120b-a12b");
  assert NvidiaCoachPolicy.ENDPOINT.endsWith("/v1/chat/completions");
  assert NvidiaCoachPolicy.maxTokens(true,false)==4096;
  assert NvidiaCoachPolicy.maxTokens(false,false)==900;
  assert NvidiaCoachPolicy.maxTokens(false,true)==2400;
  assert NvidiaCoachPolicy.retryWithoutThinking(true,400,"enable_thinking is not supported")==NvidiaCoachPolicy.Retry.DISABLED;
  assert NvidiaCoachPolicy.retryWithoutThinking(true,422,"Unexpected chat_template_kwargs")==NvidiaCoachPolicy.Retry.OMIT_SETTING;
  assert NvidiaCoachPolicy.retryWithoutThinking(false,400,"Unsupported enable_thinking")==NvidiaCoachPolicy.Retry.NONE;
  assert NvidiaCoachPolicy.retryWithoutThinking(true,402,"Unsupported enable_thinking")==NvidiaCoachPolicy.Retry.NONE;
  assert NvidiaCoachPolicy.retryWithoutThinking(true,400,"Invalid images")==NvidiaCoachPolicy.Retry.NONE;
  assert NvidiaCoachPolicy.visibleContent("<think>private reasoning</think>\n{\"text\":\"Ready\"}").equals("{\"text\":\"Ready\"}");
  assert NvidiaCoachPolicy.visibleContent("<think>unfinished").isEmpty();
  System.out.println("NVIDIA thinking settings, retry policy and response filtering passed");
 }
}
