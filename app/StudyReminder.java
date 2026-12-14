package fit.pace.daily;

import android.app.*;
import android.content.*;
import java.time.*;

public class StudyReminder extends BroadcastReceiver {
    static void schedule(Context c) {
        SharedPreferences prefs=c.getSharedPreferences("focus",0);
        String time=prefs.getString("time","");
        AlarmManager alarms=c.getSystemService(AlarmManager.class);
        PendingIntent action=PendingIntent.getBroadcast(c,73,new Intent(c,StudyReminder.class),
            PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
        if(time.isEmpty()){
            alarms.cancel(action);
            c.getSystemService(NotificationManager.class).cancel(623);
            return;
        }
        ZonedDateTime now=ZonedDateTime.now();
        ZonedDateTime next=now.toLocalDate().atTime(LocalTime.parse(time)).atZone(now.getZone());
        if(!next.isAfter(now))next=next.plusDays(1);
        while(prefs.getBoolean("weekdays",false)&&next.getDayOfWeek().getValue()>5)next=next.plusDays(1);
        alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,next.toInstant().toEpochMilli(),action);
    }
    public void onReceive(Context c,Intent intent) {
        SharedPreferences prefs=c.getSharedPreferences("focus",0);
        if(prefs.getString("time","").isEmpty())return;
        schedule(c);
        NotificationManager nm=c.getSystemService(NotificationManager.class);
        if(!nm.areNotificationsEnabled()||PaceWidget.parse(prefs.getString("rules","{}")).optLong("until")>System.currentTimeMillis())return;
        nm.createNotificationChannel(new NotificationChannel("studyplan","Study reminders",NotificationManager.IMPORTANCE_DEFAULT));
        nm.notify(623,new Notification.Builder(c,"studyplan").setSmallIcon(R.drawable.notification)
            .setContentTitle("Time to study").setContentText("Choose a task and start your next round.")
            .setContentIntent(PaceWidget.open(c,-3,6)).setAutoCancel(true).build());
    }
}
