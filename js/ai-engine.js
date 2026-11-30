function detectCategoryAndSeverity(text) {
  const lower = text.toLowerCase();

  let category = 'Potholes / Roads';
  if (/(garbage|kachra|kooda|trash|sanitation|dump|safai|gandagi)/i.test(lower)) {
    category = 'Garbage / Sanitation';
  } else if (/(water|paani|pani|pipeline|tap|contaminated|leakage)/i.test(lower)) {
    category = 'Water Supply';
  } else if (/(sewage|drain|naali|nali|waterlogging|overflow|gutter|manhole)/i.test(lower)) {
    category = 'Sewage / Drainage';
  } else if (/(light|streetlight|batti|bijli|dark|pole|lamp|andhera)/i.test(lower)) {
    category = 'Streetlights / Electricity';
  } else if (/(traffic|signal|accident|safety|crossing|jam)/i.test(lower)) {
    category = 'Traffic / Safety';
  } else if (/(pothole|gaddha|gadda|road|sadak|asphalt|broken road)/i.test(lower)) {
    category = 'Potholes / Roads';
  }

  let severity = 'Medium';
  if (/(danger|accident|critical|urgent|hospital|school|college|bachche|kids|contaminated|manhole|open wire)/i.test(lower)) {
    severity = 'High';
  }
  if (/(emergency|severe|flood|poison|collapse)/i.test(lower)) {
    severity = 'Critical';
  }

  return { category, severity };
}

function extractLocation(text) {
  const patterns = [
    /(?:near|at|outside|in|opp|opposite|behind)\s+([a-zA-Z0-9\s,.-]{4,45})/i,
    /([a-zA-Z0-9\s]{3,30})\s+(?:ke paas|par|mein|road|gate|market|colony|campus)/i
  ];
  for (const regex of patterns) {
    const match = text.match(regex);
    if (match && match[1]) {
      return match[1].trim().replace(/[.,]+$/, '');
    }
  }
  return '';
}

function buildFormalComplaint(rawText, category, locationText, lang = 'English') {
  const loc = locationText || 'the reported neighborhood stretch';
  if (lang === 'Hindi') {
    return `विषय: ${loc} में ${category} से संबंधित नागरिक समस्या के तत्काल निवारण हेतु। नागरिक रिपोर्ट के अनुसार, "${rawText}"। इस समस्या के कारण स्थानीय निवासियों और यात्रियों को गंभीर असुविधा एवं सुरक्षा जोखिम का सामना करना पड़ रहा है। संबंधित विभाग से अनुरोध है कि निर्धारित SLA समय-सीमा के भीतर निरीक्षण कर प्रमाण सहित कार्रवाई सुनिश्चित करें।`;
  }
  return `Formal Civic Grievance regarding ${category} at ${loc}. Citizen report notes: "${rawText}". This unresolved civic hazard is disrupting daily public movement and posing safety risks to residents. The concerned municipal authority is requested to inspect the site and execute verified remediation within the prescribed SLA timeline.`;
}

function checkRecurringMatch(category, locationText) {
  const locLower = (locationText || '').toLowerCase();
  return AppState.recurringClusters.find(
    (c) => c.category === category && (locLower.includes('ramjas') || locLower.includes('north campus') || locLower.includes('bungalow') || locLower.includes('kamla'))
  );
}

function sendUserUtterance(rawText) {
  const text = (rawText || '').trim();
  if (!text) return;

  AppState.lastUserUtterance = text;
  AppState.chatHistory.push({
    sender: 'user',
    text,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  });

  const lower = text.toLowerCase();
  let aiReply = '';

  if (AppState.pendingAction && /^(yes|haan|ha|confirm|submit|kar do|ok|sure)/i.test(lower)) {
    executePendingAction();
    return;
  }
  if (AppState.pendingAction && /^(no|nahi|cancel|mat|stop)/i.test(lower)) {
    cancelPendingAction();
    return;
  }

  if (/(open|show|go to)\s+(dashboard|accountability)/i.test(lower)) {
    navigateTo('dashboard');
    aiReply = 'Opening the Public Accountability Dashboard with live ward resolution metrics.';
  } else if (/(open|show|go to)\s+(track|my complaints)/i.test(lower)) {
    navigateTo('track');
    aiReply = 'Opening your Complaint Tracking & SLA Timeline view.';
  } else if (/(attach|add|upload)\s+(photo|image|video|proof)/i.test(lower)) {
    triggerPhotoPicker();
    aiReply = 'Opening your camera and photo picker so you can attach visual proof to the complaint draft.';
  } else if (/(status|track|latest complaint|kya hua|update)/i.test(lower)) {
    const latest = AppState.complaints[0];
    navigateTo('track');
    AppState.selectedComplaintId = latest.id;
    renderTrackView();
    aiReply = `Your latest complaint ${latest.id} (${latest.title}) is currently "${latest.status.replace('_', ' ').toUpperCase()}" under ${latest.department}, with ${latest.sla_remaining_hours} hours remaining on its SLA.`;
  } else if (/(how many|resolved|kitne|accountability|sla|department)/i.test(lower)) {
    const total = AppState.complaints.length;
    const resolved = AppState.complaints.filter((c) => c.status === 'resolved').length;
    const escalated = AppState.complaints.filter((c) => c.status === 'escalated').length;
    aiReply = `Currently, ${resolved} out of ${total} tracked civic complaints are verified as resolved, while ${escalated} complaint has breached its SLA and been auto-escalated.`;
  } else if (/(submit|file|register|bhej do)\s*(complaint|draft|report)?$/i.test(lower)) {
    requestComplaintSubmission();
    return;
  } else {
    const { category, severity } = detectCategoryAndSeverity(text);
    const extractedLoc = extractLocation(text) || AppState.activeDraft.location_text || 'Main Gate Road, Ward 14';
    const department = DEPARTMENT_MAP[category] || 'Municipal Civic Cell';
    const title = `${category.split('/')[0].trim()} issue near ${extractedLoc}`;
    const formalDesc = buildFormalComplaint(text, category, extractedLoc, AppState.activeDraft.output_language);

    AppState.activeDraft = {
      ...AppState.activeDraft,
      title,
      category,
      severity,
      location_text: extractedLoc,
      department,
      formal_description: formalDesc
    };

    const recurringMatch = checkRecurringMatch(category, extractedLoc);
    if (recurringMatch) {
      AppState.activeDraft.linked_recurring_id = recurringMatch.id;
      aiReply = `I have drafted a ${severity}-severity complaint under ${category} for ${extractedLoc}, routed to ${department}. Notice: This matches a recurring hotspot (${recurringMatch.occurrences} past reports). Review the draft on the right and say "Yes, submit" when ready.`;
    } else {
      aiReply = `Got it! I structured your ${category} complaint for ${extractedLoc} and routed it to ${department}. You can attach a photo or say "Submit complaint" to file it.`;
    }

    AppState.pendingAction = {
      type: 'submit_draft',
      label: `Submit "${title}" to ${department}?`
    };
  }

  AppState.chatHistory.push({
    sender: 'ai',
    text: aiReply,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  });

  saveState();
  renderVoiceHome();
  VoiceService.speak(aiReply);
}