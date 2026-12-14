package fit.pace.daily;

import android.app.*;
import android.content.*;
import org.json.JSONObject;

public class FocusAlarm extends BroadcastReceiver {
    static void schedule(Context c, String raw) {
        AlarmManager alarms=c.getSystemService(AlarmManager.class);
        NotificationManager manager=c.getSystemService(NotificationManager.class);
        JSONObject rules=PaceWidget.parse(raw);
        long end=rules.optLong("alarm");
        Intent intent=new Intent(c,FocusAlarm.class).putExtra("end",end);
        PendingIntent action=PendingIntent.getBroadcast(c,0,intent,
            PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
        if(end>System.currentTimeMillis()) {
            manager.cancel(622);
            alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,end,action);
        } else alarms.cancel(action);
    }

    public void onReceive(Context c, Intent intent) {
        JSONObject rules=PaceWidget.parse(c.getSharedPreferences("focus",0).getString("rules","{}"));
        long end=rules.optLong("alarm");
        NotificationManager manager=c.getSystemService(NotificationManager.class);
        if(end==0 || end!=intent.getLongExtra("end",0) || System.currentTimeMillis()<end ||
            !manager.areNotificationsEnabled()) return;
        manager.createNotificationChannel(new NotificationChannel("study","Study timer",NotificationManager.IMPORTANCE_HIGH));
        manager.notify(622,new Notification.Builder(c,"study")
            .setSmallIcon(R.drawable.notification)
            .setContentTitle(rules.optLong("until")>0?"Study session complete":"Break complete")
            .setContentText("Tap to return to Pace Focus.")
            .setContentIntent(PaceWidget.open(c,-2,6)).setAutoCancel(true).build());
    }
}
