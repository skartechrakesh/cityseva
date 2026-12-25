import AppShell from "../components/AppShell";

export default function PrivacyPage() {
  return (
    <AppShell title="Privacy">
      <div style={{ maxWidth: 820, margin: "0 auto", padding: "24px 28px 48px" }}>
        <div className="cs-card" style={{ padding: 28 }}>
          <h1
            style={{
              marginTop: 0,
              color: "#14261E",
              fontFamily: "Georgia, 'Times New Roman', serif",
            }}
          >
            Privacy & Data Handling
          </h1>
          <p style={{ color: "#43534B", lineHeight: 1.6 }}>
            CitySeva allows anonymous civic issue reporting without requiring a citizen account.
          </p>
          <ul style={{ color: "#43534B", lineHeight: 1.7, paddingLeft: 20 }}>
            <li>
              <strong>Anonymous Reports:</strong> No name, phone number, or email is collected when submitting an issue.
            </li>
            <li>
              <strong>Location Data:</strong> Coordinates are only saved when you click <em>Use My Current Location</em> or manually drop a pin on the map.
            </li>
            <li>
              <strong>Proof Photos:</strong> Uploaded before/after photos are compressed in your browser before being stored in Cloud Firestore.
            </li>
            <li>
              <strong>Officer Accounts:</strong> Only authorized municipal staff sign in via Firebase Authentication to manage tickets and upload resolution proof.
            </li>
          </ul>
        </div>
      </div>
    </AppShell>
  );
}