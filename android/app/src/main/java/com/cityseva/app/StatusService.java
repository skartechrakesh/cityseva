package com.cityseva.app;
import com.google.firebase.messaging.FirebaseMessagingService;
import com.google.firebase.messaging.RemoteMessage;

public class StatusService extends FirebaseMessagingService {
    @Override public void onMessageReceived(RemoteMessage msg) {
        String topic=msg.getData().get("topic");
        if(topic!=null && Alerts.prefs(this).getStringSet("topics",java.util.Collections.emptySet()).contains(topic))
            Alerts.notifyChange(this,topic,"A tracked report changed status. Open My Issues to review it.");
    }
}
