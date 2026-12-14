package fit.pace.daily;
public class GuardPolicyTest {
 public static void main(String[] args){
  String today="2026-12-14",tomorrow="2026-12-15";
  for(int n:new int[]{2,5,10,15}){
   assert GuardPolicy.minutes(n,false,0)==n;
   assert GuardPolicy.minutes(n,true,3)==0;
  }
  for(int n:new int[]{-2,0,1,3,8,30})assert GuardPolicy.minutes(n,false,3)==0;
  for(int used=0;used<=3;used++){
   int left=GuardPolicy.remaining(today,today,used);
   assert left==3-used;
   assert GuardPolicy.minutes(-1,true,left)==(used==3?0:5);
   assert GuardPolicy.minutes(-1,false,left)==(used==3?0:5);
  }
  assert GuardPolicy.remaining(tomorrow,today,3)==3;
  assert GuardPolicy.allowed("A","A",99,100,false,false);
  assert !GuardPolicy.allowed("A","A",100,100,false,false);
  assert !GuardPolicy.allowed("A","A",99,100,true,false);
  assert GuardPolicy.allowed("A","A",99,100,true,true);
  assert !GuardPolicy.allowed("B","A",99,100,true,true);
  DailyUsage u=new DailyUsage(1000);
  u.resume("social",100);
  u.pause("social",61000);
  u.resume("games",61000);
  u.lock(181000);
  u.wake(200000,true);
  u.resume("social",200000);
  u.finish(320000);
  assert u.used("social")==180000 && u.used("games")==120000;
  assert u.visits.get("social")==2 && u.unlocks==1;
  assert GuardPolicy.balance(3,u.used("social"))==0;
  assert GuardPolicy.balance(5,u.used("games"))==180000;
  assert GuardPolicy.visitMs(10,false,3,180000)==180000;
  assert GuardPolicy.visitMs(2,false,3,100)==100;
  assert GuardPolicy.visitMs(15,false,0,-1)==900000;
  assert GuardPolicy.visitMs(5,true,3,60000)==0;
  assert GuardPolicy.visitMs(5,false,3,0)==0;
  assert GuardPolicy.visitMs(-1,true,1,0)==300000;
  assert GuardPolicy.visitMs(-1,false,0,0)==0;
  DailyUsage tomorrowUsage=new DailyUsage(320000);
  tomorrowUsage.resume("social",200000);
  tomorrowUsage.finish(321000);
  assert tomorrowUsage.used("social")==1000;
  assert GuardPolicy.balance(3,tomorrowUsage.used("social"))==179000;
  System.out.println("Guard policy passed");
 }
}
