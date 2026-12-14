package fit.pace.daily;
import java.time.*;
public class FilterPolicyTest{
 public static void main(String[] args){
  String[] sites={"example.com"};
  assert FilterPolicy.blocked("https://a.example.com/path",sites,false,false,false);
  assert !FilterPolicy.blocked("notexample.com",sites,false,false,false);
  assert !FilterPolicy.blocked("https://example.com",sites,true,false,false);
  assert FilterPolicy.blocked("https://news.com",sites,true,false,false);
  assert !FilterPolicy.blocked("search terms",sites,true,true,true);
  assert FilterPolicy.blocked("m.youtube.com/shorts/xyz",sites,false,true,false);
  assert !FilterPolicy.blocked("youtube.com/watch?v=xyz",sites,false,true,false);
  assert FilterPolicy.blocked("www.instagram.com/reel/ABC",sites,false,false,true);
  assert FilterPolicy.blocked("www.youtube.com/@creator/shorts",sites,false,true,false);
  assert FilterPolicy.blocked("www.instagram.com/creator/reels/",sites,false,false,true);
  assert !FilterPolicy.blocked("www.instagram.com/direct/inbox/",sites,false,false,true);
  assert !FilterPolicy.blocked("www.youtube.com/shorts/abc",sites,false,false,true);
  LocalDateTime fri=LocalDateTime.of(2026,12,11,22,0);
  assert FilterPolicy.scheduled(fri,"22:00","07:00",true);
  assert FilterPolicy.scheduled(fri.plusHours(7),"22:00","07:00",true);
  assert !FilterPolicy.scheduled(fri.plusHours(9),"22:00","07:00",true);
  assert !FilterPolicy.scheduled(fri.plusDays(1),"22:00","07:00",true);
  System.out.println("Domain, feed and schedule tests passed");
 }
}
