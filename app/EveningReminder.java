package fit.pace.daily;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZonedDateTime;
import org.json.JSONObject;

public class EveningReminder extends BroadcastReceiver {
    private static final String CHECK = "fit.pace.daily.EVENING_CHECK";
    private static final String CHANNEL = "evening";
    private static final int NOTIFICATION = 621;

    static void schedule(Context context) {
        AlarmManager alarm = context.getSystemService(AlarmManager.class);
        JSONObject data = PaceWidget.parse(PaceWidget.prefs(context).getString("snapshot", "{}"));
        Intent intent = new Intent(context, EveningReminder.class).setAction(CHECK);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        if (!data.optBoolean("reminder")) {
            alarm.cancel(PendingIntent.getBroadcast(context, 0, intent, flags));
            context.getSystemService(NotificationManager.class).cancel(NOTIFICATION);
            return;
        }
        LocalTime time;
        try { time = LocalTime.parse(data.optString("time", "23:00")); }
        catch (Exception e) { time = LocalTime.of(23, 0); }
        ZonedDateTime now = ZonedDateTime.now();
        ZonedDateTime next = now.toLocalDate().atTime(time).atZone(now.getZone());
        if (!next.isAfter(now)) next = now.toLocalDate().plusDays(1).atTime(time).atZone(now.getZone());
        intent.putExtra("date", next.toLocalDate().toString());
        alarm.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next.toInstant().toEpochMilli(),
            PendingIntent.getBroadcast(context, 0, intent, flags));
    }

    @Override public void onReceive(Context context, Intent intent) {
        if (!CHECK.equals(intent.getAction())) StudyReminder.schedule(context);
        if (CHECK.equals(intent.getAction())) {
            String today = LocalDate.now().toString();
            if (today.equals(intent.getStringExtra("date"))) notifyIfDue(context, today);
        }
        schedule(context);
        PaceWidget.refresh(context);
    }

    private static void notifyIfDue(Context context, String today) {
        android.content.SharedPreferences prefs = PaceWidget.prefs(context);
        JSONObject snapshot = PaceWidget.parse(prefs.getString("snapshot", "{}"));
        if (!snapshot.optBoolean("reminder") || today.equals(prefs.getString("lastReminder", ""))) return;
        JSONObject days = snapshot.optJSONObject("days");
        JSONObject data = days == null ? null : days.optJSONObject(today);
        boolean workout = data != null && data.optBoolean("openWorkout");
        int meals = data == null ? recurringMeals(snapshot, today) : data.optInt("openMeals");
        if (!workout && meals == 0) return;

        NotificationManager manager = context.getSystemService(NotificationManager.class);
        if (!manager.areNotificationsEnabled()) return;
        manager.createNotificationChannel(new NotificationChannel(CHANNEL, "Evening reminders",
            NotificationManager.IMPORTANCE_DEFAULT));
        String mealText = meals == 1 ? "1 planned meal to review" : meals + " planned meals to review";
        String message = workout && meals > 0 ? "Workout to review and " + mealText
            : workout ? "Your scheduled workout is still open." : mealText;
        Notification notification = new Notification.Builder(context, CHANNEL)
            .setSmallIcon(R.drawable.notification)
            .setContentTitle("Pace • Daily wrap-up")
            .setContentText(message)
            .setStyle(new Notification.BigTextStyle().bigText(message))
            .setVisibility(Notification.VISIBILITY_PRIVATE)
            .setAutoCancel(true)
            .setContentIntent(PaceWidget.open(context, -1, workout && meals > 0 ? 0 : workout ? 2 : 1))
            .build();
        manager.notify(NOTIFICATION, notification);
        prefs.edit().putString("lastReminder", today).apply();
    }

    private static int recurringMeals(JSONObject snapshot, String today) {
        JSONObject diets = snapshot.optJSONObject("diets");
        if (diets == null) return 0;
        String latest = "";
        java.util.Iterator<String> dates = diets.keys();
        while (dates.hasNext()) {
            String date = dates.next();
            if (date.compareTo(today) <= 0 && date.compareTo(latest) > 0) latest = date;
        }
        return diets.optInt(latest);
    }
}
