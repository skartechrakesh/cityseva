package com.cityseva.app;

import android.app.*;
import android.os.Build;
import android.content.*;
import com.getcapacitor.*;
import com.getcapacitor.annotation.*;
import com.google.firebase.messaging.FirebaseMessaging;
import com.google.android.gms.common.GoogleApiAvailabilityLight;

@CapacitorPlugin(name="CityAlerts", permissions={
 @Permission(alias="alerts", strings={"android.permission.POST_NOTIFICATIONS"})
})
public class Alerts extends Plugin {
    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("alerts",0); }
    static boolean allowed(Context c) { return c.getSystemService(NotificationManager.class).areNotificationsEnabled(); }
    static boolean supported(Context c) {
        return GoogleApiAvailabilityLight.getInstance().isGooglePlayServicesAvailable(c)==0;
    }
    static void notifyChange(Context c,String topic,String body) {
        if(!allowed(c) || !prefs(c).getBoolean("enabled",false)) return;
        NotificationManager manager=c.getSystemService(NotificationManager.class);
        manager.createNotificationChannel(new NotificationChannel("reports","Complaint updates",NotificationManager.IMPORTANCE_DEFAULT));
        Intent open=new Intent(c,MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP|Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent tap=PendingIntent.getActivity(c,0,open,PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
        manager.notify(topic,1,new Notification.Builder(c,"reports").setContentTitle("CitySeva")
            .setSmallIcon(R.drawable.ic_alert).setContentText(body).setAutoCancel(true).setContentIntent(tap).build());
    }
    @PluginMethod public void enable(PluginCall call) {
        if(Build.VERSION.SDK_INT>=33 && !allowed(getContext())) requestPermissionForAlias("alerts",call,"permissionResult");
        else permissionResult(call);
    }
    @PermissionCallback private void permissionResult(PluginCall call) {
        boolean ok=allowed(getContext());
        prefs(getContext()).edit().putBoolean("enabled",ok).apply();
        if(ok) notifyChange(getContext(),"ready","Alerts enabled for your tracked reports.");
        state(call);
    }
    @PluginMethod public void state(PluginCall call) {
        JSObject data=new JSObject();
        data.put("enabled",allowed(getContext()) && prefs(getContext()).getBoolean("enabled",false));
        data.put("push",supported(getContext()));
        call.resolve(data);
    }
    @PluginMethod public void disable(PluginCall call) {
        prefs(getContext()).edit().putBoolean("enabled",false).apply();
        getContext().getSystemService(NotificationManager.class).cancelAll();
        state(call);
    }
    @PluginMethod public void sync(PluginCall call) {
        Context c=getContext();
        java.util.Set<String> next=new java.util.HashSet<>();
        JSArray ids=call.getArray("ids",new JSArray());
        if(prefs(c).getBoolean("enabled",false) && allowed(c)) {
            for(int i=0;i<Math.min(ids.length(),12);i++) {
                String id=ids.optString(i);
                if(id.matches("[a-zA-Z0-9_-]{1,100}")) next.add("issue_"+id);
            }
        }
        java.util.Set<String> old=prefs(c).getStringSet("topics",java.util.Collections.emptySet());
        if(supported(c)) {
            FirebaseMessaging f=FirebaseMessaging.getInstance();
            for(String topic:old) if(!next.contains(topic)) f.unsubscribeFromTopic(topic);
            for(String topic:next) if(!old.contains(topic)) f.subscribeToTopic(topic);
        }
        prefs(c).edit().putStringSet("topics",next).apply();
        call.resolve();
    }
    @PluginMethod public void local(PluginCall call) {
        String topic="issue_"+call.getString("id","");
        if(prefs(getContext()).getStringSet("topics",java.util.Collections.emptySet()).contains(topic))
            notifyChange(getContext(),topic,"A tracked report changed status. Open My Issues to review it.");
        call.resolve();
    }
}

