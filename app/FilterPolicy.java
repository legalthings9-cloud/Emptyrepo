package fit.pace.daily;
import java.net.*;
import java.time.*;
import java.util.Locale;

final class FilterPolicy {
    static String normalize(String input){
        if(input==null)return "";
        String s=input.trim().toLowerCase(Locale.ROOT);
        try{
            if(!s.contains("://"))s="https://"+s;
            URI u=new URI(s);
            if(!"http".equals(u.getScheme())&&!"https".equals(u.getScheme()))return "";
            String host=u.getHost();
            if(host==null)return "";
            return host.endsWith(".")?host.substring(0,host.length()-1):host;
        }catch(Exception e){return "";}
    }
    static boolean matches(String host,String site){
        return !site.isEmpty() && (host.equals(site)||host.endsWith("."+site));
    }
    static boolean blocked(String url,String[] sites,boolean only,boolean shorts,boolean reels){
        String original=normalize(url),host=original;
        if(!host.contains("."))return false;
        if(host.equals("www.youtube-nocookie.com"))host="www.youtube.com";
        String path="";
        try{
            String raw=url.trim();
            path=new URI(raw.contains("://")?raw:"https://"+raw).getPath().toLowerCase(Locale.ROOT);
        }catch(Exception ignored){}
        if(shorts && matches(host,"youtube.com") && path.matches("/(?:@[^/]+/|channel/[^/]+/|c/[^/]+/|user/[^/]+/)?shorts(/.*)?"))return true;
        if(reels && matches(host,"instagram.com") && path.matches("/(?:[^/]+/)?reels?(/.*)?"))return true;
        for(String domain:sites)if(matches(host,domain)||matches(original,domain))return !only;
        return only;
    }
    static boolean scheduled(LocalDateTime t,String start,String end,boolean weekdays){
        try{
            LocalTime a=LocalTime.parse(start),b=LocalTime.parse(end),now=t.toLocalTime();
            if(a.equals(b))return false;
            boolean overnight=a.isAfter(b);
            if(overnight&&now.isBefore(b))t=t.minusDays(1);
            if(weekdays&&t.getDayOfWeek().getValue()>5)return false;
            return overnight?!now.isBefore(a)||now.isBefore(b):!now.isBefore(a)&&now.isBefore(b);
        }catch(Exception e){return false;}
    }
}
