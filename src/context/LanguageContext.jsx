import { createContext, useContext, useState } from "react";

const STORAGE_KEY = "cityseva_lang";

export const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "te", label: "తెలుగు" },
  { code: "hi", label: "हिन्दी" },
];

const TRANSLATIONS = {
  en: {
    
  "appearance": "Appearance",
  "system": "System",
  "light": "Light",
  "dark": "Dark",
  "alerts": "Status alerts",
  "alertsOn": "Watching tracked reports while the app is open.",
  "alertsOff": "Get updates for reports in My Issues.",
  "alertsError": "Check notification access in Android settings.",
  "forgot": "Forgot password?",
  "enterEmail": "Enter your staff email above.",
  "sentReset": "If an account exists, check your email for a reset link.",
  "retryReset": "Could not request a link. Check your connection and retry.",
  "outbox": "Outbox",
  "offlineHint": "Reports send automatically when you reconnect and open CitySeva.",
  "failedSync": "Could not send. Saved for retry.",
  "syncing": "Sending report…",
  "discard": "Discard",
  "discardPrompt": "Discard this unsent report?",
  "queueReport": "Save to outbox",
  "savedReport": "Saved on this device",
  "received": "Submitted"
,
    // Shell & Navigation
    home: "Home",
    report: "Report",
    map: "Map",
    myIssues: "My Issues",
    privacy: "Privacy",
    staffSignIn: "Staff sign in",
    askCitySeva: "Ask CitySeva",
    tagline: "Report · Track · Resolve — From Reporting to Resolution",
    noAccount: "No account required",

    // Home
    portalKicker: "— MUNICIPAL SERVICES PORTAL",
    heroTitle1: "Your city,",
    heroTitle2: "your voice.",
    heroSubtitle:
      "Report local issues, track progress, and help make your neighbourhood a better place to live.",
    reportIssue: "Report an Issue",
    trackComplaint: "Track a Complaint",
    trackSubtitle: "Enter your complaint reference to check its current status.",
    totalIssues: "Total Issues",
    pending: "Pending",
    inProgress: "In Progress",
    resolved: "Resolved",
    exploreCategory: "Explore by category",
    viewIssueMap: "View issue map →",
    reports: "reports",
    loadingReports: "Loading reports...",
    noReportsYet: "No reports submitted yet.",
    catRoads: "Roads",
    catGarbage: "Garbage",
    catStreetlights: "Streetlights",
    catDrainage: "Drainage",
    catWater: "Water Leakage",
    catOthers: "Others",
    howItWorks: "How it works",
    step1Title: "Report",
    step1Desc: "Describe the issue and enter its address.",
    step2Title: "Review",
    step2Desc: "An officer checks your report.",
    step3Title: "Assign",
    step3Desc: "The officer assigns a field team.",
    step4Title: "Resolve",
    step4Desc: "The team uploads repair photos.",
    step5Title: "Verify",
    step5Desc: "Confirm the repair or reopen your report.",
    search: "Search",
    statusPending: "Pending",
    statusAssigned: "Assigned",
    statusInProgress: "In Progress",
    statusResolved: "Resolved",
    statusReopened: "Reopened",

    // Report Page (/citizen)
    reportSubtitle:
      "No sign-in needed. Save your reference number to track progress anywhere.",
    reportCardTitle: "Report an Issue",
    reportCardHint: "Enter the address and nearby places. A map pin is optional.",
    suggestCategory: "Suggest a category",
    categoryLabel: "Category",
    wardLabel: "Ward",
    urgencyLabel: "Urgency",
    addressLabel: "Location address and nearby places",
    addressPlaceholder:
      "Enter the door number, street, colony, city and nearby places such as a school or shop",
    addressPrivacyNote: "Only you and authorized staff can see this address.",
    issueTitleLabel: "Issue Title",
    issueTitlePlaceholder: "e.g., Deep pothole near Main Road bus stop",
    descriptionLabel: "Description",
    descriptionPlaceholder: "Describe the civic issue clearly...",
    photoEvidence: "Photo Evidence",
    uploadPhoto: "Upload Photo",
    cancel: "Cancel",
    submitReport: "Submit Report",
    submitting: "Submitting...",
    offlineDraftNote: "Reconnect to submit. Your draft stays on this page.",
    urgencyLow: "Low",
    urgencyMedium: "Medium",
    urgencyHigh: "High",
    urgencyCritical: "Critical",

    // Map Page (/map)
    issueLocation: "Issue location",
    useMyLocation: "Use my location",
    locating: "Locating...",
    searchPlacePlaceholder: "Search for a place, street or landmark",
    photonSearchNote:
      "Search text goes to Photon · OpenStreetMap. For GPS, choose Use my location and allow access in your browser. Search works without permission.",
    streets: "Streets",
    satellite: "Satellite",
    streetNames: "Street names",
    recenter: "Recenter",
    dragMapHint:
      "Drag the map to move around. Drag the pin to change the issue location. Some lanes have no mapped name.",
    findMappedAddresses: "Find mapped addresses",
    findMappedHint: "Sends rounded coordinates to Photon.",
    findNearbyStreets: "Find nearby street names",
    findNearbyHint: "Uses an approximate location with Photon.",
    wideAccuracyHint: "Wide accuracy radius. Zoom in and tap to refine the pin.",
    enterCoordinates: "Enter coordinates",
    removePin: "Remove pin",
    apply: "Apply",
    reportAtPin: "Report at this pin",

    // Track / My Issues Page (/track)
    trackPageNote:
      "No sign-in needed. Save your reference number to track progress anywhere. Use this browser to view photos or confirm repairs.",
    offlineBanner:
      "Reports are offline. You can fill out the form and retry before submitting.",
    retry: "Retry",
    trackPlaceholder: "Enter reference ID (e.g., CS-2644)",
    trackReferenceBtn: "Track Reference",
    myComplaints: "My Complaints",
    loadingComplaints: "Loading complaints...",
    noSavedComplaints:
      "No saved complaints in this browser yet. Search a CS-... reference above to track it here.",
    beforeProof: "Before Proof",
    afterProof: "After Proof",
    auditTimeline: "Audit Timeline",

    // Privacy Page (/privacy)
    privacyKicker: "CITIZEN DATA & TRANSPARENCY",
    privacyTitle: "Privacy & Data Handling",
    privacySubtitle:
      "CitySeva is built for transparent civic issue reporting while keeping citizen participation anonymous.",
    privAnonTitle: "Anonymous Reporting",
    privAnonText:
      "Citizens can submit complaints without creating an account. No name, phone number, or email address is required or collected when reporting an issue.",
    privLocTitle: "Location & Map Data",
    privLocText:
      "Exact coordinates are only saved when you click Use my location or manually place a pin on the map. Search queries and rounded reverse-geocoding lookups are sent to Photon / OpenStreetMap.",
    privPhotoTitle: "Before & After Proof Photos",
    privPhotoText:
      "Uploaded evidence photos are compressed directly in your browser into Base64 data URLs before being stored in Cloud Firestore alongside the ticket record.",
    privAuthTitle: "Officer Authentication",
    privAuthText:
      "Only authorized municipal staff sign in through Firebase Authentication to review incoming queues, update complaint statuses, and upload resolution proof.",
    privacyFooterNote:
      "Reference IDs (CS-XXXX) are used publicly solely to track repair progress.",
  },
  te: {
    
  "appearance": "రూపం",
  "system": "సిస్టమ్",
  "light": "లైట్",
  "dark": "డార్క్",
  "alerts": "స్థితి అలర్ట్‌లు",
  "alertsOn": "యాప్ తెరిచినప్పుడు సమాచారం వస్తుంది.",
  "alertsOff": "నా ఫిర్యాదుల సమాచారం పొందండి.",
  "alertsError": "Android నోటిఫికేషన్ అనుమతి చూడండి.",
  "forgot": "పాస్‌వర్డ్ మర్చిపోయారా?",
  "enterEmail": "మీ సిబ్బంది ఈమెయిల్ నమోదు చేయండి.",
  "sentReset": "ఖాతా ఉంటే లింక్ కోసం ఈమెయిల్ చూడండి.",
  "retryReset": "కనెక్షన్ చూసి మళ్లీ ప్రయత్నించండి.",
  "outbox": "అవుట్‌బాక్స్",
  "offlineHint": "ఇంటర్నెట్ వచ్చినప్పుడు యాప్ తెరిస్తే ఫిర్యాదు పంపబడుతుంది.",
  "failedSync": "పంపలేకపోయాం. మళ్లీ ప్రయత్నించండి.",
  "syncing": "పంపుతున్నాం…",
  "discard": "తీసివేయి",
  "discardPrompt": "ఈ ఫిర్యాదు తీసివేయాలా?",
  "queueReport": "అవుట్‌బాక్స్‌లో ఉంచు",
  "savedReport": "ఫోన్‌లో సేవ్ అయింది",
  "received": "పంపబడింది"
,
    // Shell & Navigation
    home: "హోమ్",
    report: "ఫిర్యాదు",
    map: "మ్యాప్",
    myIssues: "నా సమస్యలు",
    privacy: "గోప్యత",
    staffSignIn: "సిబ్బంది లాగిన్",
    askCitySeva: "సిటీసేవను అడగండి",
    tagline: "ఫిర్యాదు · ట్రాక్ · పరిష్కారం — ఫిర్యాదు నుండి పరిష్కారం వరకు",
    noAccount: "ఖాతా అవసరం లేదు",

    // Home
    portalKicker: "— పురపాలక సేవల పోర్టల్",
    heroTitle1: "మీ నగరం,",
    heroTitle2: "మీ స్వరం.",
    heroSubtitle:
      "స్థానిక సమస్యలను నివేదించండి, పురోగతిని ట్రాక్ చేయండి మరియు మీ ప్రాంతాన్ని మరింత మెరుగ్గా మార్చడంలో సహాయపడండి.",
    reportIssue: "సమస్యను నివేదించండి",
    trackComplaint: "ఫిర్యాదును ట్రాక్ చేయండి",
    trackSubtitle: "ప్రస్తుత స్థితి తెలుసుకోవడానికి మీ ఫిర్యాదు రిఫరెన్స్ నంబర్ నమోదు చేయండి.",
    totalIssues: "మొత్తం సమస్యలు",
    pending: "పెండింగ్‌లో",
    inProgress: "పురోగతిలో",
    resolved: "పరిష్కరించబడింది",
    exploreCategory: "వర్గం వారీగా చూడండి",
    viewIssueMap: "సమస్యల మ్యాప్ చూడండి →",
    reports: "నివేదికలు",
    loadingReports: "నివేదికలు లోడ్ అవుతున్నాయి...",
    noReportsYet: "ఇంకా నివేదికలు సమర్పించబడలేదు.",
    catRoads: "రోడ్లు",
    catGarbage: "చెత్త",
    catStreetlights: "వీధి దీపాలు",
    catDrainage: "డ్రైనేజీ",
    catWater: "నీటి లీకేజీ",
    catOthers: "ఇతరములు",
    howItWorks: "ఇది ఎలా పనిచేస్తుంది",
    step1Title: "నివేదించండి",
    step1Desc: "సమస్యను వివరించి చిరునామా నమోదు చేయండి.",
    step2Title: "సమీక్ష",
    step2Desc: "అధికారి మీ నివేదికను పరిశీలిస్తారు.",
    step3Title: "కేటాయింపు",
    step3Desc: "ఫీల్డ్ బృందాన్ని కేటాయిస్తారు.",
    step4Title: "పరిష్కారం",
    step4Desc: "మరమ్మతు ఫోటోలను అప్‌లోడ్ చేస్తారు.",
    step5Title: "ధృవీకరణ",
    step5Desc: "మరమ్మతును నిర్ధారించండి లేదా మళ్లీ తెరవండి.",
    search: "వెతకండి",
    statusPending: "పెండింగ్‌లో",
    statusAssigned: "కేటాయించబడింది",
    statusInProgress: "పురోగతిలో",
    statusResolved: "పరిష్కరించబడింది",
    statusReopened: "తిరిగి తెరవబడింది",

    // Report Page (/citizen)
    reportSubtitle:
      "సైన్-ఇన్ అవసరం లేదు. ఎక్కడైనా పురోగతిని ట్రాక్ చేయడానికి మీ రిఫరెన్స్ నంబర్‌ను సేవ్ చేయండి.",
    reportCardTitle: "సమస్యను నివేదించండి",
    reportCardHint: "చిరునామా మరియు సమీప ప్రాంతాలను నమోదు చేయండి. మ్యాప్ పిన్ ఐచ్ఛికం.",
    suggestCategory: "వర్గాన్ని సూచించండి",
    categoryLabel: "వర్గం",
    wardLabel: "వార్డు",
    urgencyLabel: "అత్యవసరత",
    addressLabel: "స్థాన చిరునామా మరియు సమీప ప్రాంతాలు",
    addressPlaceholder:
      "ఇంటి నంబర్, వీధి, కాలనీ, నగరం మరియు పాఠశాల లేదా దుకాణం వంటి సమీప ప్రాంతాలను నమోదు చేయండి",
    addressPrivacyNote: "ఈ చిరునామాను మీరు మరియు అధికృత సిబ్బంది మాత్రమే చూడగలరు.",
    issueTitleLabel: "సమస్య శీర్షిక",
    issueTitlePlaceholder: "ఉదా., మెయిన్ రోడ్ బస్ స్టాప్ దగ్గర పెద్ద గుంత",
    descriptionLabel: "వివరణ",
    descriptionPlaceholder: "సమస్యను స్పష్టంగా వివరించండి...",
    photoEvidence: "ఫోటో ఆధారం",
    uploadPhoto: "ఫోటో అప్‌లోడ్ చేయండి",
    cancel: "రద్దు చేయండి",
    submitReport: "నివేదికను సమర్పించండి",
    submitting: "సమర్పిస్తున్నాము...",
    offlineDraftNote: "సమర్పించడానికి మళ్లీ కనెక్ట్ అవ్వండి. మీ డ్రాఫ్ట్ ఈ పేజీలోనే ఉంటుంది.",
    urgencyLow: "తక్కువ",
    urgencyMedium: "మధ్యస్థం",
    urgencyHigh: "అధికం",
    urgencyCritical: "క్లిష్టం",

    // Map Page (/map)
    issueLocation: "సమస్య స్థానం",
    useMyLocation: "నా స్థానాన్ని ఉపయోగించండి",
    locating: "గుర్తిస్తున్నాము...",
    searchPlacePlaceholder: "ప్రదేశం, వీధి లేదా ల్యాండ్‌మార్క్ కోసం వెతకండి",
    photonSearchNote:
      "శోధన వచనం Photon · OpenStreetMap కు పంపబడుతుంది. GPS కోసం నా స్థానాన్ని ఉపయోగించండి ఎంచుకుని బ్రౌజర్ అనుమతి ఇవ్వండి.",
    streets: "వీధులు",
    satellite: "శాటిలైట్",
    streetNames: "వీధి పేర్లు",
    recenter: "తిరిగి కేంద్రీకరించండి",
    dragMapHint:
      "మ్యాప్‌ను తరలించడానికి డ్రాగ్ చేయండి. స్థానాన్ని మార్చడానికి పిన్‌ను డ్రాగ్ చేయండి.",
    findMappedAddresses: "మ్యాప్ చేసిన చిరునామాలను కనుగొనండి",
    findMappedHint: "సమీప నిరూపకాలను Photon కు పంపుతుంది.",
    findNearbyStreets: "సమీప వీధి పేర్లను కనుగొనండి",
    findNearbyHint: "Photon తో సుమారు స్థానాన్ని ఉపయోగిస్తుంది.",
    wideAccuracyHint: "ఎక్కువ వ్యాసార్థం ఉంది. పిన్‌ను సరిచేయడానికి జూమ్ చేసి ట్యాప్ చేయండి.",
    enterCoordinates: "నిరూపకాలను నమోదు చేయండి",
    removePin: "పిన్ తొలగించండి",
    apply: "వర్తింపజేయి",
    reportAtPin: "ఈ పిన్ వద్ద నివేదించండి",

    // Track / My Issues Page (/track)
    trackPageNote:
      "సైన్-ఇన్ అవసరం లేదు. ఎక్కడైనా పురోగతిని ట్రాక్ చేయడానికి మీ రిఫరెన్స్ నంబర్‌ను సేవ్ చేయండి. ఫోటోలు చూడటానికి ఈ బ్రౌజర్‌ను ఉపయోగించండి.",
    offlineBanner:
      "నివేదికలు ఆఫ్‌లైన్‌లో ఉన్నాయి. మీరు ఫారమ్‌ను పూరించి మళ్లీ ప్రయత్నించవచ్చు.",
    retry: "మళ్లీ ప్రయత్నించండి",
    trackPlaceholder: "రిఫరెన్స్ ID నమోదు చేయండి (ఉదా., CS-2644)",
    trackReferenceBtn: "రిఫరెన్స్ ట్రాక్ చేయండి",
    myComplaints: "నా ఫిర్యాదులు",
    loadingComplaints: "ఫిర్యాదులు లోడ్ అవుతున్నాయి...",
    noSavedComplaints:
      "ఈ బ్రౌజర్‌లో ఇంకా సేవ్ చేసిన ఫిర్యాదులు లేవు. ట్రాక్ చేయడానికి పైన CS-... రిఫరెన్స్ వెతకండి.",
    beforeProof: "ముందు ఫోటో",
    afterProof: "తర్వాత ఫోటో",
    auditTimeline: "ఆడిట్ టైమ్‌లైన్",

    // Privacy Page (/privacy)
    privacyKicker: "పౌరుల డేటా & పారదర్శకత",
    privacyTitle: "గోప్యత & డేటా నిర్వహణ",
    privacySubtitle:
      "పౌరుల భాగస్వామ్యాన్ని అనామకంగా ఉంచుతూ పారదర్శక సమస్య నివేదన కోసం సిటీసేవ రూపొందించబడింది.",
    privAnonTitle: "అనామక నివేదన",
    privAnonText:
      "ఖాతా అవసరం లేకుండానే ఫిర్యాదులను సమర్పించవచ్చు. పేరు, ఫోన్ నంబర్ లేదా ఇమెయిల్ సేకరించబడవు.",
    privLocTitle: "స్థానం & మ్యాప్ డేటా",
    privLocText:
      "మీరు నా స్థానాన్ని ఉపయోగించండి క్లిక్ చేసినప్పుడు లేదా పిన్ పెట్టినప్పుడు మాత్రమే నిరూపకాలు సేవ్ చేయబడతాయి.",
    privPhotoTitle: "ముందు & తర్వాత ఆధార ఫోటోలు",
    privPhotoText:
      "అప్‌లోడ్ చేసిన ఫోటోలు క్లౌడ్ ఫైర్‌స్టోర్‌లో సేవ్ చేసే ముందు మీ బ్రౌజర్‌లోనే కంప్రెస్ చేయబడతాయి.",
    privAuthTitle: "అధికారుల ధృవీకరణ",
    privAuthText:
      "అధికృత పురపాలక సిబ్బంది మాత్రమే Firebase Authentication ద్వారా లాగిన్ అయి సమస్యలను నిర్వహిస్తారు.",
    privacyFooterNote:
      "రిఫరెన్స్ ID లు (CS-XXXX) మరమ్మతు పురోగతిని ట్రాక్ చేయడానికి మాత్రమే బహిరంగంగా ఉపయోగించబడతాయి.",
  },
  hi: {
    
  "appearance": "दिखावट",
  "system": "सिस्टम",
  "light": "हल्का",
  "dark": "गहरा",
  "alerts": "स्थिति सूचनाएँ",
  "alertsOn": "ऐप खुला होने पर अपडेट मिलेंगे।",
  "alertsOff": "मेरी शिकायतों के अपडेट पाएँ।",
  "alertsError": "Android में सूचनाओं की अनुमति जाँचें।",
  "forgot": "पासवर्ड भूल गए?",
  "enterEmail": "ऊपर अपना ईमेल भरें।",
  "sentReset": "यदि खाता है तो ईमेल में लिंक देखें।",
  "retryReset": "कनेक्शन जाँचकर फिर प्रयास करें।",
  "outbox": "आउटबॉक्स",
  "offlineHint": "इंटरनेट से जुड़ने पर ऐप खुलते ही शिकायत भेजी जाएगी।",
  "failedSync": "भेज नहीं सके। फिर प्रयास करें।",
  "syncing": "भेज रहे हैं…",
  "discard": "हटाएँ",
  "discardPrompt": "यह शिकायत हटाएँ?",
  "queueReport": "आउटबॉक्स में रखें",
  "savedReport": "फ़ोन पर सहेजा गया",
  "received": "भेज दिया गया"
,
    // Shell & Navigation
    home: "होम",
    report: "रिपोर्ट",
    map: "मानचित्र",
    myIssues: "मेरी शिकायतें",
    privacy: "गोपनीयता",
    staffSignIn: "स्टाफ साइन इन",
    askCitySeva: "सिटीसेवा से पूछें",
    tagline: "रिपोर्ट · ट्रैक · समाधान — रिपोर्टिंग से समाधान तक",
    noAccount: "किसी खाते की आवश्यकता नहीं",

    // Home
    portalKicker: "— नगर सेवा पोर्टल",
    heroTitle1: "आपका शहर,",
    heroTitle2: "आपकी आवाज़.",
    heroSubtitle:
      "स्थानीय समस्याओं की रिपोर्ट करें, प्रगति ट्रैक करें और अपने मोहल्ले को बेहतर बनाने में मदद करें।",
    reportIssue: "समस्या रिपोर्ट करें",
    trackComplaint: "शिकायत ट्रैक करें",
    trackSubtitle: "वर्तमान स्थिति जानने के लिए अपना शिकायत संदर्भ दर्ज करें।",
    totalIssues: "कुल समस्याएं",
    pending: "लंबित",
    inProgress: "प्रगति पर",
    resolved: "हल किया गया",
    exploreCategory: "श्रेणी के अनुसार देखें",
    viewIssueMap: "समस्या मानचित्र देखें →",
    reports: "रिपोर्ट्स",
    loadingReports: "रिपोर्ट्स लोड हो रही हैं...",
    noReportsYet: "अभी तक कोई रिपोर्ट दर्ज नहीं की गई है।",
    catRoads: "सड़कें",
    catGarbage: "कचरा",
    catStreetlights: "स्ट्रीटलाइट्स",
    catDrainage: "नाली",
    catWater: "पानी रिसाव",
    catOthers: "अन्य",
    howItWorks: "यह कैसे काम करता है",
    step1Title: "रिपोर्ट",
    step1Desc: "समस्या का विवरण और पता दर्ज करें।",
    step2Title: "समीक्षा",
    step2Desc: "अधिकारी आपकी रिपोर्ट जांचते हैं।",
    step3Title: "आवंटन",
    step3Desc: "फील्ड टीम को कार्य सौंपा जाता है।",
    step4Title: "समाधान",
    step4Desc: "टीम मरम्मत की फ़ोटो अपलोड करती है।",
    step5Title: "सत्यापन",
    step5Desc: "मरम्मत की पुष्टि करें या फिर खोलें।",
    search: "खोजें",
    statusPending: "लंबित",
    statusAssigned: "सौंपा गया",
    statusInProgress: "प्रगति पर",
    statusResolved: "हल किया गया",
    statusReopened: "फिर से खोला गया",

    // Report Page (/citizen)
    reportSubtitle:
      "साइन-इन की आवश्यकता नहीं है। कहीं भी प्रगति ट्रैक करने के लिए अपना संदर्भ नंबर सहेजें।",
    reportCardTitle: "समस्या रिपोर्ट करें",
    reportCardHint: "पता और आसपास के स्थान दर्ज करें। मैप पिन वैकल्पिक है।",
    suggestCategory: "श्रेणी सुझाएं",
    categoryLabel: "श्रेणी",
    wardLabel: "वार्ड",
    urgencyLabel: "प्राथमिकता",
    addressLabel: "स्थान का पता और आसपास के स्थान",
    addressPlaceholder:
      "मकान नंबर, गली, कॉलोनी, शहर और स्कूल या दुकान जैसे आसपास के स्थान दर्ज करें",
    addressPrivacyNote: "यह पता केवल आप और अधिकृत स्टाफ देख सकते हैं।",
    issueTitleLabel: "समस्या का शीर्षक",
    issueTitlePlaceholder: "जैसे, मेन रोड बस स्टॉप के पास बड़ा गड्ढा",
    descriptionLabel: "विवरण",
    descriptionPlaceholder: "नागरिक समस्या का स्पष्ट रूप से वर्णन करें...",
    photoEvidence: "फ़ोटो प्रमाण",
    uploadPhoto: "फ़ोटो अपलोड करें",
    cancel: "रद्द करें",
    submitReport: "रिपोर्ट दर्ज करें",
    submitting: "दर्ज हो रहा है...",
    offlineDraftNote: "दर्ज करने के लिए पुनः कनेक्ट करें। आपका ड्राफ्ट इसी पेज पर रहेगा।",
    urgencyLow: "कम",
    urgencyMedium: "मध्यम",
    urgencyHigh: "उच्च",
    urgencyCritical: "गंभीर",

    // Map Page (/map)
    issueLocation: "समस्या का स्थान",
    useMyLocation: "मेरा स्थान उपयोग करें",
    locating: "स्थान खोजा जा रहा है...",
    searchPlacePlaceholder: "स्थान, सड़क या लैंडमार्क खोजें",
    photonSearchNote:
      "खोज टेक्स्ट Photon · OpenStreetMap को भेजा जाता है। GPS के लिए मेरा स्थान उपयोग करें चुनें और अनुमति दें।",
    streets: "सड़कें",
    satellite: "सैटेलाइट",
    streetNames: "सड़क के नाम",
    recenter: "पुनः केंद्रित करें",
    dragMapHint:
      "मानचित्र को हिलाने के लिए ड्रैग करें। स्थान बदलने के लिए पिन को ड्रैग करें।",
    findMappedAddresses: "मैप किए गए पते खोजें",
    findMappedHint: "Photon को अनुमानित निर्देशांक भेजता है।",
    findNearbyStreets: "आसपास की सड़कों के नाम खोजें",
    findNearbyHint: "Photon के साथ अनुमानित स्थान उपयोग करता है।",
    wideAccuracyHint: "व्यापक त्रिज्या है। पिन को सही करने के लिए ज़ूम इन करें और टैप करें।",
    enterCoordinates: "निर्देशांक दर्ज करें",
    removePin: "पिन हटाएं",
    apply: "लागू करें",
    reportAtPin: "इस पिन पर रिपोर्ट करें",

    // Track / My Issues Page (/track)
    trackPageNote:
      "साइन-इन की आवश्यकता नहीं है। कहीं भी प्रगति ट्रैक करने के लिए अपना संदर्भ नंबर सहेजें। फ़ोटो देखने के लिए इस ब्राउज़र का उपयोग करें।",
    offlineBanner:
      "रिपोर्ट ऑफ़लाइन हैं। आप फ़ॉर्म भर सकते हैं और सबमिट करने से पहले पुनः प्रयास कर सकते हैं।",
    retry: "पुनः प्रयास करें",
    trackPlaceholder: "संदर्भ ID दर्ज करें (जैसे, CS-2644)",
    trackReferenceBtn: "संदर्भ ट्रैक करें",
    myComplaints: "मेरी शिकायतें",
    loadingComplaints: "शिकायतें लोड हो रही हैं...",
    noSavedComplaints:
      "इस ब्राउज़र में अभी तक कोई सहेजी गई शिकायत नहीं है। ट्रैक करने के लिए ऊपर CS-... संदर्भ खोजें।",
    beforeProof: "पहले का प्रमाण",
    afterProof: "बाद का प्रमाण",
    auditTimeline: "ऑडिट टाइमलाइन",

    // Privacy Page (/privacy)
    privacyKicker: "नागरिक डेटा और पारदर्शिता",
    privacyTitle: "गोपनीयता और डेटा प्रबंधन",
    privacySubtitle:
      "नागरिकों की पहचान गोपनीय रखते हुए पारदर्शी शिकायत निवारण के लिए सिटीसेवा बनाई गई है।",
    privAnonTitle: "अनाम रिपोर्टिंग",
    privAnonText:
      "बिना खाता बनाए शिकायतें दर्ज की जा सकती हैं। कोई नाम, फ़ोन नंबर या ईमेल एकत्र नहीं किया जाता है।",
    privLocTitle: "स्थान और मानचित्र डेटा",
    privLocText:
      "सटीक निर्देशांक केवल तभी सहेजे जाते हैं जब आप मेरा स्थान उपयोग करें चुनते हैं या मानचित्र पर पिन लगाते हैं।",
    privPhotoTitle: "पहले और बाद की प्रमाण फ़ोटो",
    privPhotoText:
      "अपलोड की गई फ़ोटो क्लाउड फ़ायरस्टोर में सहेजे जाने से पहले आपके ब्राउज़र में कंप्रेस की जाती हैं।",
    privAuthTitle: "अधिकारी प्रमाणीकरण",
    privAuthText:
      "केवल अधिकृत नगर स्टाफ Firebase Authentication के माध्यम से साइन इन करके शिकायतों का प्रबंधन करते हैं।",
    privacyFooterNote:
      "संदर्भ ID (CS-XXXX) का उपयोग केवल मरम्मत की प्रगति को ट्रैक करने के लिए सार्वजनिक रूप से किया जाता है।",
  },
};

const LanguageContext = createContext({
  lang: "en",
  setLang: () => {},
  t: (key) => TRANSLATIONS.en[key] || key,
});

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved && TRANSLATIONS[saved] ? saved : "en";
    } catch {
      return "en";
    }
  });

  function setLang(next) {
    if (!TRANSLATIONS[next]) return;
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  }

  function t(key) {
    return TRANSLATIONS[lang]?.[key] || TRANSLATIONS.en[key] || key;
  }

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}