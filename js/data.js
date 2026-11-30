const STORAGE_KEY = 'civicwatch_v1_state';

const DEPARTMENT_MAP = {
  'Potholes / Roads': 'Public Works & Roads Dept (PWD)',
  'Garbage / Sanitation': 'Municipal Solid Waste & Sanitation',
  'Water Supply': 'Delhi Jal Board / Water Supply',
  'Sewage / Drainage': 'Stormwater & Drainage Engineering',
  'Streetlights / Electricity': 'Municipal Street Lighting Wing',
  'Traffic / Safety': 'Urban Traffic & Road Safety Cell',
  'Public Property Damage': 'Civic Infrastructure Maintenance'
};

function makePlaceholderSvg(label, bg = '#0F2540', accent = '#2DD4BF') {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="240" viewBox="0 0 400 240">
    <rect width="400" height="240" fill="${bg}"/>
    <circle cx="340" cy="40" r="65" fill="${accent}" fill-opacity="0.12"/>
    <rect x="24" y="165" width="352" height="48" rx="10" fill="#ffffff" fill-opacity="0.08"/>
    <text x="36" y="194" fill="#ffffff" font-family="sans-serif" font-size="14" font-weight="bold">${label}</text>
  </svg>`;
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
}

const DEFAULT_STATE = {
  currentView: 'voice_home',
  userRole: 'citizen',
  selectedComplaintId: 'CW-2026-1042',
  speechLang: 'en-IN',
  ttsEnabled: true,
  lastAIResponse: '',
  lastUserUtterance: '',
  pendingAction: null,
  chatHistory: [
    {
      sender: 'ai',
      text: 'Namaste! I am your CivicWatch Voice Assistant. Speak in Hindi, English, or Hinglish to report a civic problem, attach photo proof, or check complaint status.',
      time: 'Just now'
    }
  ],
  activeDraft: {
    title: '',
    category: '',
    severity: 'Medium',
    location_text: '',
    ward: 'Ward 14 (North Campus)',
    department: '',
    formal_description: '',
    output_language: 'English',
    is_anonymous: false,
    media: [],
    linked_recurring_id: null
  },
  complaints: [
    {
      id: 'CW-2026-1042',
      title: 'Deep crater pothole near Ramjas College Main Gate',
      category: 'Potholes / Roads',
      severity: 'High',
      status: 'in_progress',
      location_text: 'Main Gate Road, Ramjas College, North Campus',
      ward: 'Ward 14 (North Campus)',
      department: 'Public Works & Roads Dept (PWD)',
      citizen_name: 'Aarav Sharma',
      is_anonymous: false,
      created_at: '2026-11-27 09:15 AM',
      sla_hours: 72,
      sla_remaining_hours: 18,
      reopen_count: 1,
      recurring_cluster_id: 'REC-01',
      formal_description: 'A hazardous 4-foot wide pothole on the main arterial road outside Ramjas College Gate has been causing two-wheeler skids and severe traffic congestion for over a week.',
      citizen_media: [
        { type: 'image', name: 'pothole_evidence_1.jpg', url: makePlaceholderSvg('Citizen Photo: Pothole Outside Ramjas Gate', '#1E293B', '#F59E0B'), timestamp: '2026-11-27 09:14 AM' }
      ],
      resolution_media: [],
      timeline: [
        { status: 'Submitted', note: 'Complaint filed via Voice Assistant with geotagged photo.', time: 'Nov 27, 09:15 AM', actor: 'Aarav Sharma (Citizen)' },
        { status: 'Assigned', note: 'Auto-routed to Executive Engineer, PWD North Zone.', time: 'Nov 27, 09:22 AM', actor: 'CivicWatch AI Router' },
        { status: 'In Progress', note: 'Site inspection completed; asphalt patching crew scheduled.', time: 'Nov 28, 02:40 PM', actor: 'R.K. Verma (Junior Engineer, PWD)' }
      ]
    },
    {
      id: 'CW-2026-1039',
      title: 'Overflowing garbage dump outside Kamla Nagar Market',
      category: 'Garbage / Sanitation',
      severity: 'Critical',
      status: 'escalated',
      location_text: 'Bungalow Road Corner, Kamla Nagar',
      ward: 'Ward 14 (North Campus)',
      department: 'Municipal Solid Waste & Sanitation',
      citizen_name: 'Anonymous Citizen',
      is_anonymous: true,
      created_at: '2026-11-25 08:10 AM',
      sla_hours: 24,
      sla_remaining_hours: -14,
      reopen_count: 2,
      recurring_cluster_id: 'REC-02',
      formal_description: 'Uncollected municipal solid waste has spilled onto half the carriageway near Bungalow Road, creating severe health hazards and foul odor.',
      citizen_media: [
        { type: 'image', name: 'garbage_dump.jpg', url: makePlaceholderSvg('Citizen Photo: Overflowing Dhalao Waste', '#0F2540', '#EF4444'), timestamp: '2026-11-25 08:09 AM' }
      ],
      resolution_media: [],
      timeline: [
        { status: 'Submitted', note: 'Anonymous complaint submitted with photo proof.', time: 'Nov 25, 08:10 AM', actor: 'Anonymous Citizen' },
        { status: 'SLA Breached', note: '24-hour sanitation SLA missed. Auto-escalated to Zonal Deputy Commissioner.', time: 'Nov 26, 08:15 AM', actor: 'CivicWatch SLA Watchdog' }
      ]
    },
    {
      id: 'CW-2026-1031',
      title: 'Broken streetlamps along Civil Lines Metro stretch',
      category: 'Streetlights / Electricity',
      severity: 'Medium',
      status: 'resolved',
      location_text: 'Sham Nath Marg, Civil Lines',
      ward: 'Ward 22 (Civil Lines)',
      department: 'Municipal Street Lighting Wing',
      citizen_name: 'Meera Nair',
      is_anonymous: false,
      created_at: '2026-11-22 07:45 PM',
      sla_hours: 48,
      sla_remaining_hours: 0,
      reopen_count: 0,
      recurring_cluster_id: null,
      formal_description: 'Six consecutive LED streetlamps are non-functional along the pedestrian footpath near Civil Lines Metro Gate 2, creating safety concerns at night.',
      citizen_media: [
        { type: 'image', name: 'dark_street.jpg', url: makePlaceholderSvg('Before: Non-functional Streetlamps', '#091526', '#64748B'), timestamp: '2026-11-22 07:44 PM' }
      ],
      resolution_media: [
        { type: 'image', name: 'repaired_lights.jpg', url: makePlaceholderSvg('After: All 6 LED Fixtures Replaced & Lit', '#064E3B', '#34D399'), timestamp: 'Nov 23, 08:15 PM' }
      ],
      timeline: [
        { status: 'Submitted', note: 'Reported via Voice Assistant.', time: 'Nov 22, 07:45 PM', actor: 'Meera Nair' },
        { status: 'In Progress', note: 'Electrical feeder fault identified by maintenance van.', time: 'Nov 23, 11:30 AM', actor: 'S. Yadav (Electrical Supervisor)' },
        { status: 'Resolved', note: 'Replaced damaged underground cable and 6 LED luminaires. Nighttime photo proof attached.', time: 'Nov 23, 08:15 PM', actor: 'S. Yadav (Electrical Supervisor)' }
      ]
    },
    {
      id: 'CW-2026-1024',
      title: 'Contaminated brown tap water supply in Block C',
      category: 'Water Supply',
      severity: 'Critical',
      status: 'in_progress',
      location_text: 'Block C, Karol Bagh',
      ward: 'Ward 08 (Karol Bagh)',
      department: 'Delhi Jal Board / Water Supply',
      citizen_name: 'Rohan Malhotra',
      is_anonymous: false,
      created_at: '2026-11-28 07:30 AM',
      sla_hours: 36,
      sla_remaining_hours: 12,
      reopen_count: 0,
      recurring_cluster_id: null,
      formal_description: 'Morning water supply in Block C is heavily turbid and foul-smelling, indicating sewage cross-contamination in the aging distribution pipeline.',
      citizen_media: [],
      resolution_media: [],
      timeline: [
        { status: 'Submitted', note: 'Urgent water contamination report logged.', time: 'Nov 28, 07:30 AM', actor: 'Rohan Malhotra' },
        { status: 'In Progress', note: 'Water quality sample collected; valve isolation underway.', time: 'Nov 28, 12:10 PM', actor: 'DJB Zonal Lab' }
      ]
    },
    {
      id: 'CW-2026-1018',
      title: 'Choked stormwater drain causing waterlogging',
      category: 'Sewage / Drainage',
      severity: 'High',
      status: 'resolved',
      location_text: 'Main Market Road, Model Town II',
      ward: 'Ward 19 (Model Town)',
      department: 'Stormwater & Drainage Engineering',
      citizen_name: 'Priya Verma',
      is_anonymous: false,
      created_at: '2026-11-19 10:00 AM',
      sla_hours: 48,
      sla_remaining_hours: 0,
      reopen_count: 0,
      recurring_cluster_id: null,
      formal_description: 'Silt and plastic debris have completely blocked the main stormwater culvert, flooding the market entrance.',
      citizen_media: [],
      resolution_media: [
        { type: 'image', name: 'drain_desilted.jpg', url: makePlaceholderSvg('After: Desilted & Cleared Culvert', '#064E3B', '#2DD4BF'), timestamp: 'Nov 20, 04:30 PM' }
      ],
      timeline: [
        { status: 'Submitted', note: 'Complaint logged.', time: 'Nov 19, 10:00 AM', actor: 'Priya Verma' },
        { status: 'Resolved', note: 'Super-sucker machine deployed; silt removed.', time: 'Nov 20, 04:30 PM', actor: 'Drainage Division IV' }
      ]
    }
  ],
  recurringClusters: [
    {
      id: 'REC-01',
      title: 'Chronic Road Cave-in & Potholes — Ramjas College Stretch',
      ward: 'Ward 14 (North Campus)',
      category: 'Potholes / Roads',
      occurrences: 5,
      reopenedCount: 3,
      lastReported: '2 days ago',
      rootCause: 'Sub-surface water pipe leakage eroding road base after temporary cold-mix patching.',
      relatedComplaintIds: ['CW-2026-1042', 'CW-2026-0891', 'CW-2026-0714']
    },
    {
      id: 'REC-02',
      title: 'Repeated Garbage Overflow — Bungalow Road Corner',
      ward: 'Ward 14 (North Campus)',
      category: 'Garbage / Sanitation',
      occurrences: 7,
      reopenedCount: 4,
      lastReported: '5 days ago',
      rootCause: 'Single daily morning pickup insufficient for commercial market waste volume.',
      relatedComplaintIds: ['CW-2026-1039', 'CW-2026-0944']
    }
  ],
  notifications: [
    {
      id: 'N-1',
      title: 'SLA Warning: 18 Hours Left on CW-2026-1042',
      message: 'PWD North Zone must upload asphalt repair proof before SLA expiry.',
      time: '25 mins ago',
      read: false,
      type: 'warning'
    },
    {
      id: 'N-2',
      title: 'Escalated to Deputy Commissioner: CW-2026-1039',
      message: 'Sanitation SLA breached by 14 hours at Bungalow Road.',
      time: '3 hours ago',
      read: false,
      type: 'danger'
    },
    {
      id: 'N-3',
      title: 'Verified Resolution: CW-2026-1031',
      message: 'Streetlight repair proof uploaded for Civil Lines Metro stretch.',
      time: 'Yesterday',
      read: true,
      type: 'success'
    }
  ]
};

let AppState = (() => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return { ...structuredClone(DEFAULT_STATE), ...JSON.parse(saved) };
    }
  } catch (err) {
    console.warn('Could not load saved state, using defaults:', err);
  }
  return structuredClone(DEFAULT_STATE);
})();

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(AppState));
  } catch (err) {
    console.warn('Could not save state to localStorage:', err);
  }
}

function resetDemoDatabase() {
  localStorage.removeItem(STORAGE_KEY);
  AppState = structuredClone(DEFAULT_STATE);
  saveState();
  showToast('Demo data reset to factory defaults.', 'info');
  renderAll();
}