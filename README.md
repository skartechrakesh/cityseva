# CitySeva – Smart Civic Issue Reporting & Management Platform

<p align="center">
  <strong>Making Cities Better, One Report at a Time.</strong>
</p>

<p align="center">
  A digital civic engagement platform that connects citizens with municipal authorities to report, track, manage, and resolve public infrastructure and community issues.
</p>

<p align="center">
  <a href="https://cityseva.vercel.app/">Live Demo</a> •
  <a href="https://github.com/skartechrakesh/cityseva">GitHub Repository</a>
</p>

---

## About CitySeva

**CitySeva** is a smart civic issue management platform designed to improve communication between citizens and municipal authorities.

Citizens can report problems such as damaged roads, overflowing garbage, water leakage, drainage issues, broken streetlights, and other public infrastructure problems.

Municipal authorities can review complaints, manage their progress, update statuses, and provide photographic evidence of completed work.

The platform aims to promote transparency, accountability, faster issue resolution, and active citizen participation in urban development.

## Live Application

| Platform | Link |
|---|---|
| Web Application | https://cityseva.vercel.app/ |
| GitHub Repository | https://github.com/skartechrakesh/cityseva |

## Key Features

### Citizen Portal

- Report civic issues without mandatory account registration.
- Submit complaints with descriptions and photographs.
- Select issue categories and priority levels.
- Specify complaint locations using interactive maps.
- Generate unique complaint reference IDs.
- Track complaint status using reference IDs.
- View complaint progress and update timelines.
- Access the platform with offline submission support.

### Municipal Authority Portal

- Secure authority authentication.
- Dedicated authority dashboard.
- View and manage reported complaints.
- Filter complaints based on categories and statuses.
- Review complaint details and submitted photographs.
- Update complaint status and progress.
- Upload photographic resolution evidence.
- Maintain complaint activity and audit timelines.

### Location & Mapping

- Interactive maps powered by Leaflet.
- OpenStreetMap integration.
- Geographic complaint identification.
- Location-based complaint reporting.

### Offline Support

- Offline complaint submission support.
- IndexedDB-based local storage.
- Automatic synchronization when connectivity returns.
- Improved accessibility under unstable network conditions.

### Complaint Tracking

- Unique complaint reference numbers.
- Public complaint tracking.
- Real-time complaint updates.
- Complaint status history.
- Resolution verification.

## Technology Stack

| Category | Technology |
|---|---|
| Frontend | React.js |
| Build Tool | Vite |
| Programming Language | JavaScript |
| Styling | Tailwind CSS |
| Routing | React Router |
| Authentication | Firebase Authentication |
| Database | Cloud Firestore |
| Maps | Leaflet |
| Map Data | OpenStreetMap |
| Offline Storage | IndexedDB |
| Mobile Framework | Capacitor |
| Android | Native Android / Gradle |
| Backend Functions | Firebase Cloud Functions |
| Hosting | Vercel |
| Version Control | Git & GitHub |

## Application Architecture

```text
CitySeva
│
├── Citizen Portal
│   ├── Report Issue
│   ├── Upload Photographs
│   ├── Select Location
│   ├── Submit Complaint
│   └── Track Complaint
│
├── Authority Portal
│   ├── Authentication
│   ├── Dashboard
│   ├── Complaint Management
│   ├── Status Updates
│   └── Resolution Verification
│
├── Backend Services
│   ├── Firebase Authentication
│   ├── Cloud Firestore
│   ├── Firebase Cloud Functions
│   └── Firebase Cloud Messaging
│
├── Offline Services
│   ├── IndexedDB
│   ├── Offline Outbox
│   └── Synchronization
│
└── Android Application
    ├── Capacitor
    ├── Camera Integration
    ├── Location Permissions
    └── Notifications
```

## Project Structure

```text
cityseva/
│
├── android/                 # Android application
├── functions/               # Firebase Cloud Functions
├── public/                  # Static assets
├── releases/                # Application releases
│
├── src/
│   ├── components/          # Reusable UI components
│   ├── constants/           # Application constants
│   ├── features/
│   │   ├── authority/       # Authority portal
│   │   ├── citizen/         # Citizen portal
│   │   └── track/           # Complaint tracking
│   │
│   ├── services/            # Application services
│   ├── App.jsx              # Main application
│   └── main.jsx             # Application entry point
│
├── package.json
├── firebase.json
├── capacitor.config.json
└── vercel.json
```

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js (LTS version recommended)
- npm
- Git
- Firebase account
- Android Studio (for Android development)

### 1. Clone the Repository

```bash
git clone https://github.com/skartechrakesh/cityseva.git
```

### 2. Navigate to the Project

```bash
cd cityseva
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Firebase

Create a Firebase project and configure the required Firebase services:

- Firebase Authentication
- Cloud Firestore
- Firebase Storage (if enabled in your implementation)
- Firebase Cloud Messaging (if using notifications)

Create a `.env` file in the project root and add the Firebase configuration variables required by the application.

Example:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

Use your own Firebase project credentials. Never commit private credentials or service account keys to GitHub.

### 5. Start Development Server

```bash
npm run dev
```

Open the local development URL provided by Vite, usually:

```text
http://localhost:5173
```

### 6. Build for Production

```bash
npm run build
```

### 7. Preview Production Build

```bash
npm run preview
```

## Authority Demo Login

For demonstration and testing purposes, the following authority account is provided.

| Field | Demo Credentials |
|---|---|
| Portal | Authority Login |
| Email | `officer@cityseva.gov` |
| Password | `demo1234` |

**How to test:**

1. Open the [CitySeva application](https://cityseva.vercel.app/).
2. Navigate to the Authority Login page.
3. Enter the demo email and password.
4. Sign in to explore the authority dashboard.
5. Test complaint management and status updates.

**Important:** These are public demonstration credentials, not production credentials. The account should be a dedicated test account containing only dummy data, with restricted permissions. Do not use it for actual municipal operations or store sensitive citizen information in it. Rotate or disable the account if it is no longer needed.

## Complaint Management Workflow

```text
Citizen
   |
   v
Report Civic Issue
   |
   v
Submit Complaint
   |
   v
Generate Reference ID
   |
   v
Complaint Stored in Database
   |
   v
Authority Reviews Complaint
   |
   v
Status Updated
   |
   v
Issue Resolution
   |
   v
Upload Resolution Evidence
   |
   v
Citizen Tracks Resolution
```

## Deployment

The web application is deployed using Vercel.

For deployment:

1. Connect the GitHub repository to Vercel.
2. Configure the required environment variables.
3. Set the appropriate build command.
4. Deploy the application.

Firebase services must also be configured and deployed separately.

## Future Enhancements

The following improvements can help expand CitySeva:

- AI-powered civic complaint classification.
- Automatic duplicate complaint detection.
- Intelligent complaint prioritization.
- Ward-wise complaint analytics.
- Municipal authority role-based access control.
- SMS and email notifications.
- Advanced geospatial complaint analysis.
- Public complaint heatmaps.
- Service-level agreement (SLA) monitoring.
- Dedicated super-admin portal.
- Multilingual support.
- Improved Android application experience.

## Security & Privacy

CitySeva is designed to handle citizen-submitted information responsibly.

Security improvements and deployment practices should include:

- Firebase Authentication.
- Server-side role verification.
- Firestore security rules.
- Restricted access to authority operations.
- Input validation and sanitization.
- Secure image storage.
- Protection of citizen information.
- Proper environment variable management.

## Contributing

Contributions, suggestions, and improvements are welcome.

1. Fork the repository.
2. Create a new feature branch.
3. Commit your changes.
4. Push the branch.
5. Submit a Pull Request.

```bash
git checkout -b feature/your-feature-name
git add .
git commit -m "Add: your feature description"
git push origin feature/your-feature-name
```

## License

Specify the project's license here before distributing or accepting external contributions.

---

<p align="center">
  <strong>CitySeva – Building Smarter, Cleaner and More Accountable Cities.</strong>
</p>

<p align="center">
  Made with dedication to better communities and citizen empowerment.
</p>
