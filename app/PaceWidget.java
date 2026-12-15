package fit.pace.daily;

import android.app.PendingIntent;
import android.app.AlarmManager;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.widget.RemoteViews;
import java.time.LocalDate;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.format.FormatStyle;
import java.util.Locale;
import org.json.JSONObject;

public class PaceWidget extends AppWidgetProvider {
    private static final String PINNED = "fit.pace.daily.WIDGET_PINNED";
    private static final String FOCUS_REFRESH = "fit.pace.daily.FOCUS_WIDGET_REFRESH";
    static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences("dashboard", Context.MODE_PRIVATE);
    }

    static JSONObject parse(String json) {
        try { return new JSONObject(json); }
        catch (Exception e) { return new JSONObject(); }
    }

    static boolean pin(Context context, String config) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        if (!manager.isRequestPinAppWidgetSupported()) return false;
        Intent intent = new Intent(context, PaceWidget.class).setAction(PINNED)
            .setData(Uri.parse("pace://pin/" + java.util.UUID.randomUUID()))
            .putExtra("config", config);
        int flags = PendingIntent.FLAG_ONE_SHOT;
        if (Build.VERSION.SDK_INT >= 31) flags |= PendingIntent.FLAG_MUTABLE;
        PendingIntent confirmation = PendingIntent.getBroadcast(context, 0, intent, flags);
        return manager.requestPinAppWidget(new ComponentName(context, PaceWidget.class), null, confirmation);
    }

    @Override public void onReceive(Context context, Intent intent) {
        if (FOCUS_REFRESH.equals(intent.getAction())) {
            refresh(context);
            return;
        }
        if (PINNED.equals(intent.getAction())) {
            int id = intent.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, -1);
            String config = intent.getStringExtra("config");
            if (id >= 0 && config != null) {
                prefs(context).edit().putString("widget_" + id, config).apply();
                refresh(context);
            }
            return;
        }
        super.onReceive(context, intent);
    }

    @Override public void onDeleted(Context context, int[] ids) {
        SharedPreferences.Editor editor = prefs(context).edit();
        for (int id : ids) editor.remove("widget_" + id);
        editor.apply();
        refresh(context);
    }

    @Override public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        refresh(context);
    }

    static void refresh(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        boolean hasFocusWidget = false;
        JSONObject snapshot = parse(prefs(context).getString("snapshot", "{}"));
        FocusStatus focus = new FocusStatus(snapshot, System.currentTimeMillis(), ZoneId.systemDefault());
        for (int id : manager.getAppWidgetIds(new ComponentName(context, PaceWidget.class))) {
            JSONObject config = parse(prefs(context).getString("widget_" + id, "{}"));
            hasFocusWidget |= isFocusMetric(config.optString("primary")) || isFocusMetric(config.optString("secondary"));
            update(context, manager, id, config, snapshot, focus);
        }
        AlarmManager alarms = context.getSystemService(AlarmManager.class);
        PendingIntent refresh = PendingIntent.getBroadcast(context, 0,
            new Intent(context, PaceWidget.class).setAction(FOCUS_REFRESH),
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        if (hasFocusWidget) alarms.set(AlarmManager.RTC, focus.refreshAt, refresh);
        else alarms.cancel(refresh);
    }

    private static boolean isFocusMetric(String metric) {
        return "focus".equals(metric) || "focusTimer".equals(metric);
    }

    static final class FocusStatus {
        final int completed, goal;
        final long phaseEnd, refreshAt;
        final boolean resting;

        FocusStatus(JSONObject snapshot, long now, ZoneId zone) {
            LocalDate today = Instant.ofEpochMilli(now).atZone(zone).toLocalDate();
            JSONObject days = snapshot.optJSONObject("days");
            JSONObject data = days == null ? null : days.optJSONObject(today.toString());
            int total = data == null ? 0 : data.optInt("studyMinutes");
            JSONObject settings = snapshot.optJSONObject("focus");
            goal = settings == null ? 60 : settings.optInt("goal", 60);
            JSONObject run = settings == null ? null : settings.optJSONObject("run");
            long end = run == null ? 0 : run.optLong("end");
            long finish = run == null ? 0 : run.optLong("finish", end);
            boolean rest = run != null && run.optBoolean("rest");
            int minutes = run == null ? 0 : run.optInt("minutes");
            // Each study round and break is bounded by the eight-round settings limit.
            for (int phase = 0; phase < 16 && end > 0 && end <= now; phase++) {
                if (!rest && Instant.ofEpochMilli(end - 1).atZone(zone).toLocalDate().equals(today)) total += minutes;
                if (end >= finish) {
                    end = 0;
                    break;
                }
                rest = !rest;
                minutes = Math.max(1, rest ? settings.optInt("rest", 5) : settings.optInt("minutes", 25));
                end += minutes * 60000L;
            }
            completed = total;
            phaseEnd = end > now ? end : 0;
            resting = rest;
            long tomorrow = today.plusDays(1).atStartOfDay(zone).toInstant().toEpochMilli();
            refreshAt = phaseEnd > 0 ? Math.min(tomorrow, phaseEnd) : tomorrow;
        }

        String timerText() {
            if (phaseEnd == 0) return "Open Focus";
            String time = DateTimeFormatter.ofLocalizedTime(FormatStyle.SHORT)
                .withZone(ZoneId.systemDefault()).format(Instant.ofEpochMilli(phaseEnd));
            return (resting ? "Break until " : "Focus until ") + time;
        }
    }

    static PendingIntent open(Context context, int request, int tab) {
        Intent intent = new Intent(context, Main.class).setAction("fit.pace.daily.OPEN_PANEL")
            .putExtra("tab", tab).addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(context, request, intent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static void update(Context context, AppWidgetManager manager, int id, JSONObject config, JSONObject snapshot, FocusStatus focus) {
        String today = LocalDate.now().toString();
        JSONObject data = snapshot.optJSONObject("days");
        data = data == null ? null : data.optJSONObject(today);
        if (data == null) data = new JSONObject();
        String metric = config.optString("primary", "calories");
        String extra = config.optString("secondary", "steps");
        int background = R.drawable.widgetcard;
        int text = Color.WHITE;
        int accent = 0xffd4fb72;
        switch (config.optString("theme")) {
            case "lime": background = R.drawable.widgetlime; text = 0xff151821; accent = 0xff283a12; break;
            case "dark": background = R.drawable.widgetdark; break;
        }
        String design = config.optString("layout");
        int layout = "split".equals(design) ? R.layout.pacewidgetsplit : "center".equals(design) ? R.layout.pacewidgetcenter : R.layout.pacewidget;
        RemoteViews views = new RemoteViews(context.getPackageName(), layout);
        views.setImageViewResource(R.id.widgetbg, background);
        views.setTextColor(R.id.widgettitle, accent);
        views.setTextColor(R.id.widgetmain, text);
        views.setTextColor(R.id.widgetdetail, text);
        views.setTextViewText(R.id.widgettitle, "PACE / " + config.optString("title", "Today").toUpperCase(Locale.getDefault()));
        views.setTextViewText(R.id.widgetmain, line(data, metric, focus));
        views.setTextViewText(R.id.widgetdetail, "none".equals(extra) ? (isFocusMetric(metric) ? "Open Focus" : "Open Pace") : line(data, extra, focus));
        int tab = isFocusMetric(metric) || isFocusMetric(extra) ? 6 : "calories".equals(metric) ? 1 : "workout".equals(metric) ? 2 : 0;
        views.setOnClickPendingIntent(R.id.card, open(context, id, tab));
        manager.updateAppWidget(id, views);
    }

    private static String line(JSONObject data, String metric, FocusStatus focus) {
        switch (metric) {
            case "focus": return focus.completed + " / " + focus.goal + " min studied";
            case "focusTimer": return focus.timerText();
            case "steps": return String.format(Locale.getDefault(), "%,d steps", data.optInt("steps"));
            case "water": return String.format(Locale.getDefault(), "%,d ml water", data.optInt("water"));
            case "workout": return data.optString("workout", "Open today’s training");
            default: return String.format(Locale.getDefault(), "%,d kcal logged", data.optInt("kcal"));
        }
    }
}
