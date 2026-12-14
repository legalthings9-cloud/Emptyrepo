package fit.pace.daily;

final class GuardPolicy {
    static final int DAILY_LIMIT=3;
    static final int EMERGENCY_MINUTES=5;
    static int remaining(String date, String savedDate, int used) {
        return date.equals(savedDate)?Math.max(0,DAILY_LIMIT-Math.max(0,used)):DAILY_LIMIT;
    }
    static int minutes(int choice, boolean strict, int left) {
        if(choice==-1)return left>0?EMERGENCY_MINUTES:0;
        if(strict)return 0;
        switch(choice){
            case 2:case 5:case 10:case 15:return choice;
            default:return 0;
        }
    }
    // A negative balance means no daily limit is configured.
    static long balance(int cap,long usedMs){
        return cap<=0?-1:Math.max(0,cap*60000L-Math.max(0,usedMs));
    }
    static long visitMs(int choice,boolean strict,int left,long balance){
        long requested=minutes(choice,strict,left)*60000L;
        return choice==-1||balance<0?requested:Math.min(requested,balance);
    }
    static boolean allowed(String app,String passApp,long now,long expires,boolean strict,boolean emergency){
        return app.equals(passApp)&&now<expires&&(!strict||emergency);
    }
}
