// ADRM 2.0 - Automated Dispute Resolution Middleware Data Store

export const INITIAL_DISPUTES = [
  {
    id: "DISP-2026-8941",
    acknowledgementNo: "I4C-2026-908124",
    victimName: "Rajesh Kumar (Gupta General Store)",
    category: "L2_MERCHANT", // Layer 2 Merchant
    categoryLabel: "Layer 2 Merchant (Genuine B2B Sale)",
    frozenAccount: "State Bank of India (SBI) - ****4812",
    accountHolderName: "Rajesh Kumar",
    totalFrozenAmount: 150000,
    disputedTransactionAmount: 1250,
    disputedTxnId: "UPI/3192084192/REF-40912",
    disputedDate: "2026-07-21 14:22 IST",
    status: "IO_REVIEW", // SUBMITTED, FORENSICS_DONE, IO_REVIEW, BANK_PENDING, UNFROZEN, REJECTED
    riskScore: 12, // 0-100 (Lower is safer)
    authenticityConfidence: 98.4, // %
    slaDeadlineHours: 288, // 12 days left out of 15-day I4C SLA
    
    // Auth & Identity (Layer 1)
    identityVerified: true,
    authMethod: "Aadhaar eKYC + Mobile OTP (88****9102)",
    deviceFingerprint: "Pixel 7 Pro (Android 14) - Matches Historical Profile (99.8%)",
    
    // Evidence (Layer 2)
    submittedEvidence: {
      invoiceNo: "GST-2026-INV-891",
      gstin: "07AAAAA0000A1Z5",
      invoiceAmount: 1250,
      customerName: "Sandeep Verma (Mule Suspect)",
      itemDescription: "Grocery Items Bulk Order - Invoice B2B #891",
      posReceiptUploaded: true,
      eWayBillNo: "EWB-908124912-A",
      bankStatementSnippetUploaded: true,
      liveSelfieLivenessScore: 99.2
    },

    // AI Forensics Breakdown (Layer 3)
    forensicsResult: {
      jwtSignatureMatched: true,
      jwtIssuer: "NIC Govt GST Portal Public Key (ES256)",
      exifAnalysis: "Pass - Clean metadata, no digital retouching or font manipulation detected",
      fontConsistencyScore: 99.5,
      qrCodeDecodedPayload: '{"inv":"GST-2026-INV-891","gstin":"07AAAAA0000A1Z5","amt":1250,"date":"2026-07-21","hash":"a8f9c1d2e3"}',
      tamperingDetected: false
    },

    // Explainable AI (XAI) Checklist (Layer 4)
    xaiChecklist: [
      { id: "c1", label: "GSTIN Active & Verified on Govt Portal", status: "PASS", detail: "07AAAAA0000A1Z5 matched in GSTN Database" },
      { id: "c2", label: "Cryptographic Invoice QR JWT Validated", status: "PASS", detail: "Signed by NIC Public Key - ES256 Signature Match" },
      { id: "c3", label: "Merchant Physical Business Registration", status: "PASS", detail: "Address verified via Udyam Registration" },
      { id: "c4", label: "Transaction Amount Precise Match", status: "PASS", detail: "Invoice ₹1,250 matches frozen bank trail flow ₹1,250" },
      { id: "c5", label: "Chronological Sequence Alignment", status: "PASS", detail: "Invoice timestamp precedes UPI credit by 4 minutes" },
      { id: "c6", label: "No Prior Fraud History on Device/Aadhaar", status: "PASS", detail: "Clean score across I4C national database" }
    ],

    // Decision Support Recommendation (Layer 5)
    recommendation: {
      action: "PARTIAL_LIEN",
      recommendedLienAmount: 1250,
      recommendedUnfreezeAmount: 148750,
      rationale: "Disputed proceeds of crime strictly limited to ₹1,250. Remaining balance ₹1,48,750 originates from legitimate retail transactions with verified GST invoices. Recommend immediate Partial Lien on ₹1,250 and instant release of ₹1,48,750 balance as per MHA/I4C SOP 2025.",
      bnssSection: "Section 106 & 107 of Bharatiya Nagarik Suraksha Sanhita (BNSS 2023)"
    },

    // Legal Drafting Log (Layer 7)
    legalDrafting: {
      courtAppGenerated: true,
      magistrateCourt: "Chief Metropolitan Magistrate Court, New Delhi",
      investigatingOfficer: "Inspr. Vikramaditya Singh (Cyber Cell, Crime Branch)",
      sectionRef: "BNSS 106(3) Property Disposal & Unfreeze Application"
    },

    // Bank Adapter Details (Layer 6)
    bankDetails: {
      cbsSystem: "Finacle v11.2",
      bankName: "State Bank of India",
      nodalOfficerName: "A. K. Sharma (Chief Nodal Officer)",
      apiPayloadFormat: "ISO20022 / Finacle REST JSON",
      executionStatus: "PENDING_EXECUTION"
    }
  },
  {
    id: "DISP-2026-4402",
    acknowledgementNo: "I4C-2026-302198",
    victimName: "Priya Sharma (Engineering Student)",
    category: "STUDENT_INDIVIDUAL",
    categoryLabel: "Student / Individual (P2P Laptop Purchase)",
    frozenAccount: "HDFC Bank - ****9012",
    accountHolderName: "Priya Sharma",
    totalFrozenAmount: 45000,
    disputedTransactionAmount: 18000,
    disputedTxnId: "UPI/4091823901/REF-11029",
    disputedDate: "2026-07-22 10:15 IST",
    status: "FORENSICS_DONE",
    riskScore: 18,
    authenticityConfidence: 96.1,
    slaDeadlineHours: 336, // 14 days left
    
    identityVerified: true,
    authMethod: "DigiLocker College ID + Aadhaar eKYC",
    deviceFingerprint: "iPhone 14 (iOS 17.5) - Risk Score Low",

    submittedEvidence: {
      collegeIdNo: "IIT-D-2023-CS041",
      collegeName: "IIT Delhi - B.Tech CS",
      olxChatScreenshot: "olx_laptop_deal_proof.png",
      transactionScreenshot: "upi_hdfc_transfer.png",
      liveSelfieLivenessScore: 98.7
    },

    forensicsResult: {
      jwtSignatureMatched: true,
      jwtIssuer: "IIT Delhi Identity Provider (OAuth2)",
      exifAnalysis: "Pass - Original iOS Screenshot EXIF, matched device resolution",
      fontConsistencyScore: 98.9,
      qrCodeDecodedPayload: "N/A - P2P Direct UPI Transfer",
      tamperingDetected: false
    },

    xaiChecklist: [
      { id: "c1", label: "Student Credential Active & Verified via DigiLocker", status: "PASS", detail: "IIT Delhi Student Record Matched" },
      { id: "c2", label: "Chat Log & Deal Timeline Alignment", status: "PASS", detail: "OLX deal conversation timestamp matches payment" },
      { id: "c3", label: "Amount Match against P2P Deal Price", status: "PASS", detail: "Transferred ₹18,000 matches agree deal price" },
      { id: "c4", label: "Device & IP Location Consistency", status: "PASS", detail: "IIT Delhi campus WiFi IP matches transaction" }
    ],

    recommendation: {
      action: "PARTIAL_LIEN",
      recommendedLienAmount: 18000,
      recommendedUnfreezeAmount: 27000,
      rationale: "Genuine student purchaser receiving funds from used laptop resale. Lien recommended only on disputed ₹18,000 pending full cyber cell investigation.",
      bnssSection: "BNSS Section 106 Property Release"
    },

    legalDrafting: {
      courtAppGenerated: false,
      magistrateCourt: "Patiala House Courts, New Delhi",
      investigatingOfficer: "Sub-Inspr. Rakesh Meena",
      sectionRef: "BNSS 106"
    },

    bankDetails: {
      cbsSystem: "Flexcube 14.4",
      bankName: "HDFC Bank",
      nodalOfficerName: "S. Subramanian",
      apiPayloadFormat: "Flexcube XML API v3",
      executionStatus: "PENDING_REVIEW"
    }
  },
  {
    id: "DISP-2026-9912",
    acknowledgementNo: "I4C-2026-881290",
    victimName: "M/s Metro Electronics (Amit Retailers)",
    category: "ACCOUNT_TAKEOVER",
    categoryLabel: "Account Takeover / Mule Investigation Flag",
    frozenAccount: "ICICI Bank - ****3310",
    accountHolderName: "Amit Patel",
    totalFrozenAmount: 320000,
    disputedTransactionAmount: 320000,
    disputedTxnId: "NEFT/N19203810293/ICICI",
    disputedDate: "2026-07-20 18:40 IST",
    status: "UNFROZEN", // Execution complete
    riskScore: 5,
    authenticityConfidence: 99.8,
    slaDeadlineHours: 0,
    
    identityVerified: true,
    authMethod: "Aadhaar eKYC + Biometric Liveness",
    deviceFingerprint: "Windows 11 Chrome - Fixed IP Corporate Branch",

    submittedEvidence: {
      invoiceNo: "METRO-2026-9921",
      gstin: "27BBBAB1111B1Z9",
      invoiceAmount: 320000,
      itemDescription: "10x Smart TVs for Corporate Office Order",
      liveSelfieLivenessScore: 99.9
    },

    forensicsResult: {
      jwtSignatureMatched: true,
      jwtIssuer: "NIC Govt GST Portal",
      exifAnalysis: "Pass",
      fontConsistencyScore: 100,
      qrCodeDecodedPayload: "Verified",
      tamperingDetected: false
    },

    xaiChecklist: [
      { id: "c1", label: "GST E-Invoice Signed by Govt Key", status: "PASS", detail: "Cryptographic QR verified" },
      { id: "c2", label: "E-Way Bill Transit Validation", status: "PASS", detail: "EWay Bill #89012391 verified with transport portal" },
      { id: "c3", label: "Bank Nodal Execution Signoff", status: "PASS", detail: "Executed in ICICI TCS BaNCS on 2026-07-23" }
    ],

    recommendation: {
      action: "FULL_UNFREEZE",
      recommendedLienAmount: 0,
      recommendedUnfreezeAmount: 320000,
      rationale: "Full proof of B2B delivery, E-way bill matched. Police IO & Bank Nodal approved complete unfreeze.",
      bnssSection: "BNSS Section 107 Final Order"
    },

    legalDrafting: {
      courtAppGenerated: true,
      magistrateCourt: "Sessions Court, Mumbai",
      investigatingOfficer: "ACP S. Deshmukh",
      sectionRef: "BNSS Section 107 Unfreeze Order"
    },

    bankDetails: {
      cbsSystem: "TCS BaNCS Core",
      bankName: "ICICI Bank",
      nodalOfficerName: "V. Nair",
      apiPayloadFormat: "TCS BaNCS REST API",
      executionStatus: "EXECUTED_SUCCESS"
    }
  }
];

export const FRAUD_CATEGORIES = [
  {
    id: "L2_MERCHANT",
    name: "Layer 2 / Layer 3 Merchant",
    desc: "Local grocery store, pharmacy, or retailer frozen due to receiving funds from a customer who used stolen/fraudulent money.",
    requiredDocs: [
      "GST Tax Invoice with Cryptographic QR Code",
      "Digital POS Terminal Receipt or UPI Soundbox Log",
      "Business Registration / Udyam Certificate",
      "Bank Account Statement highlighting disputed credit"
    ]
  },
  {
    id: "ACCOUNT_TAKEOVER",
    name: "Account Takeover / Suspected Mule",
    desc: "Account flagged for unusual login or sudden high-value velocity; owner needs to prove identity & account control.",
    requiredDocs: [
      "3D Live Selfie (Liveness & Biometric Verification)",
      "Registered Mobile OTP Authentication",
      "Historical Device Profile & IP Logs",
      "Recent 3 Months Income/Tax Proof"
    ]
  },
  {
    id: "STUDENT_INDIVIDUAL",
    name: "Student / Individual Citizen",
    desc: "Personal account frozen due to P2P transactions (selling second-hand items, college fee transfers, freelance work).",
    requiredDocs: [
      "Aadhaar eKYC via DigiLocker",
      "College ID Card or Employment Contract",
      "Platform Chat History (OLX, WhatsApp, Freelance Invoice)",
      "UPI App Transaction Screenshot & Reference ID"
    ]
  }
];
