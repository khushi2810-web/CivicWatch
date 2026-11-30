let statusChartInstance = null;
let categoryChartInstance = null;

function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const colors = {
    success: 'bg-navy-900 text-white border-teal-500',
    warning: 'bg-amber-900 text-amber-50 border-amber-400',
    danger: 'bg-rose-900 text-white border-rose-400',
    info: 'bg-slate-800 text-white border-slate-500'
  };

  const toast = document.createElement('div');
  toast.className = `pointer-events-auto p-3.5 rounded-xl border-l-4 shadow-xl text-xs font-semibold flex items-center justify-between gap-3 fade-in ${colors[type] || colors.success}`;
  toast.innerHTML = `<span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

function getStatusBadgeHTML(status) {
  const map = {
    submitted: 'bg-sky-100 text-sky-800 border-sky-200',
    in_progress: 'bg-amber-100 text-amber-800 border-amber-200',
    resolved: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    escalated: 'bg-rose-100 text-rose-800 border-rose-200',
    reopened: 'bg-purple-100 text-purple-800 border-purple-200'
  };
  const label = status.replace('_', ' ').toUpperCase();
  return `<span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${map[status] || map.submitted}">${label}</span>`;
}

function navigateTo(viewName) {
  AppState.currentView = viewName;
  saveState();

  document.querySelectorAll('.view-section').forEach((sec) => sec.classList.add('hidden'));
  const target = document.getElementById(`view-${viewName}`);
  if (target) target.classList.remove('hidden');

  document.querySelectorAll('.nav-btn').forEach((btn) => {
    const active = btn.getAttribute('data-nav') === viewName;
    btn.className = active
      ? 'nav-btn px-3 py-2 rounded-lg text-xs font-bold bg-navy-900 text-white transition-colors'
      : 'nav-btn px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors';
  });

  if (viewName === 'voice_home') renderVoiceHome();
  if (viewName === 'track') renderTrackView();
  if (viewName === 'dashboard') renderDashboardView();
  if (viewName === 'recurring') renderRecurringView();
  if (viewName === 'authority') renderAuthorityView();
  if (viewName === 'notifications') renderNotificationsView();

  lucide.createIcons();
}

function toggleMobileMenu(forceState) {
  const menu = document.getElementById('mobile-menu');
  if (!menu) return;
  if (typeof forceState === 'boolean') {
    menu.classList.toggle('hidden', !forceState);
  } else {
    menu.classList.toggle('hidden');
  }
}

function setUserRole(role) {
  AppState.userRole = role;
  saveState();

  const cBtn = document.getElementById('role-btn-citizen');
  const aBtn = document.getElementById('role-btn-authority');
  const banner = document.getElementById('role-banner-pill');

  if (cBtn && aBtn) {
    cBtn.className = role === 'citizen'
      ? 'px-2.5 py-1 rounded-lg text-xs font-bold bg-white text-navy-900 shadow-sm'
      : 'px-2.5 py-1 rounded-lg text-xs font-bold text-slate-500';
    aBtn.className = role === 'authority'
      ? 'px-2.5 py-1 rounded-lg text-xs font-bold bg-navy-900 text-teal-300 shadow-sm'
      : 'px-2.5 py-1 rounded-lg text-xs font-bold text-slate-500';
  }

  if (banner) {
    banner.textContent = role === 'citizen'
      ? 'Active: Citizen (Aarav Sharma)'
      : 'Active: Municipal Official (Demo Mode)';
  }

  if (role === 'authority' && AppState.currentView !== 'authority') {
    navigateTo('authority');
  }
}

function renderVoiceHome() {
  const chatBox = document.getElementById('chat-messages-container');
  if (chatBox) {
    chatBox.innerHTML = AppState.chatHistory.map((msg) => {
      const isUser = msg.sender === 'user';
      return `
        <div class="flex ${isUser ? 'justify-end' : 'justify-start'}">
          <div class="max-w-[85%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed shadow-sm ${
            isUser
              ? 'bg-navy-900 text-white rounded-br-sm'
              : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm'
          }">
            <p>${msg.text}</p>
            <span class="block text-[10px] mt-1 ${isUser ? 'text-slate-300 text-right' : 'text-slate-400'}">${msg.time}</span>
          </div>
        </div>
      `;
    }).join('');
    chatBox.scrollTop = chatBox.scrollHeight;
  }

  const pendingBar = document.getElementById('pending-action-bar');
  const pendingText = document.getElementById('pending-action-text');
  if (pendingBar && pendingText) {
    if (AppState.pendingAction) {
      pendingBar.classList.remove('hidden');
      pendingText.textContent = AppState.pendingAction.label;
    } else {
      pendingBar.classList.add('hidden');
    }
  }

  const d = AppState.activeDraft;
  const setVal = (id, val) => {
    const el = document.getElementById(id);
    if (el && el.value !== val) el.value = val || '';
  };
  setVal('draft-title', d.title);
  setVal('draft-category', d.category);
  setVal('draft-severity', d.severity || 'Medium');
  setVal('draft-location', d.location_text);
  setVal('draft-department', d.department);
  setVal('draft-description', d.formal_description);
  setVal('draft-output-lang', d.output_language || 'English');

  const anonEl = document.getElementById('draft-anonymous');
  if (anonEl) anonEl.checked = !!d.is_anonymous;

  const recAlert = document.getElementById('draft-recurring-alert');
  const recText = document.getElementById('draft-recurring-text');
  if (recAlert && recText) {
    if (d.linked_recurring_id) {
      const cluster = AppState.recurringClusters.find((c) => c.id === d.linked_recurring_id);
      recAlert.classList.remove('hidden');
      recText.textContent = cluster
        ? `Matches "${cluster.title}" (${cluster.occurrences} prior reports in ${cluster.ward}).`
        : 'Similar complaint reported multiple times in this ward.';
    } else {
      recAlert.classList.add('hidden');
    }
  }

  const mediaContainer = document.getElementById('draft-media-preview');
  if (mediaContainer) {
    if (!d.media || d.media.length === 0) {
      mediaContainer.innerHTML = `<p class="text-[11px] text-slate-400 italic">No media attached yet. Adding a photo speeds up SLA verification.</p>`;
    } else {
      mediaContainer.innerHTML = d.media.map((m, idx) => `
        <div class="relative w-24 h-20 rounded-xl overflow-hidden border border-slate-200 group">
          <img src="${m.url}" alt="${m.name}" class="w-full h-full object-cover" />
          <button type="button" onclick="removeDraftMedia(${idx})" class="absolute top-1 right-1 w-5 h-5 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">×</button>
        </div>
      `).join('');
    }
  }

  lucide.createIcons();
}

function updateDraftField(field, value) {
  AppState.activeDraft[field] = value;
  if (field === 'category' && DEPARTMENT_MAP[value]) {
    AppState.activeDraft.department = DEPARTMENT_MAP[value];
    const deptEl = document.getElementById('draft-department');
    if (deptEl) deptEl.value = DEPARTMENT_MAP[value];
  }
  saveState();
}

function resetActiveDraft() {
  AppState.activeDraft = {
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
  };
  AppState.pendingAction = null;
  saveState();
  renderVoiceHome();
  showToast('Draft cleared.', 'info');
}

function triggerPhotoPicker() {
  const input = document.getElementById('global-media-input');
  if (input) input.click();
}

function handleDraftMediaUpload(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    AppState.activeDraft.media.push({
      type: file.type.startsWith('video') ? 'video' : 'image',
      name: file.name,
      url: e.target.result,
      timestamp: new Date().toLocaleString()
    });
    saveState();
    renderVoiceHome();
    showToast(`Attached evidence: ${file.name}`, 'success');
  };
  reader.readAsDataURL(file);
  event.target.value = '';
}

function removeDraftMedia(index) {
  AppState.activeDraft.media.splice(index, 1);
  saveState();
  renderVoiceHome();
}

function detectUserGPSLocation() {
  const mockLoc = 'Gate No. 2, North Campus, Ward 14';
  AppState.activeDraft.location_text = mockLoc;
  saveState();
  renderVoiceHome();
  showToast('GPS location locked: ' + mockLoc, 'success');
}

function confirmLinkRecurring() {
  showToast('Linked complaint to chronic recurring cluster.', 'success');
}

function dismissDraftRecurring() {
  AppState.activeDraft.linked_recurring_id = null;
  saveState();
  renderVoiceHome();
}

function saveDraftManually() {
  saveState();
  showToast('Complaint draft saved locally.', 'info');
}

function requestComplaintSubmission() {
  const d = AppState.activeDraft;
  if (!d.title || !d.category) {
    showToast('Please speak or enter the problem title and category first.', 'warning');
    return;
  }
  AppState.pendingAction = {
    type: 'submit_draft',
    label: `Confirm filing "${d.title}" to ${d.department || 'Municipal Authority'}?`
  };
  saveState();
  renderVoiceHome();
  VoiceService.speak('Please confirm if you want me to officially file this complaint now.');
}

function executePendingAction() {
  if (!AppState.pendingAction) return;

  if (AppState.pendingAction.type === 'submit_draft') {
    const d = AppState.activeDraft;
    const newId = 'CW-2026-' + Math.floor(1045 + Math.random() * 8900);
    const nowStr = new Date().toLocaleString([], { month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit' });

    const newComplaint = {
      id: newId,
      title: d.title || 'Civic Infrastructure Issue',
      category: d.category || 'Potholes / Roads',
      severity: d.severity || 'Medium',
      status: 'submitted',
      location_text: d.location_text || 'Ward 14',
      ward: d.ward || 'Ward 14 (North Campus)',
      department: d.department || DEPARTMENT_MAP[d.category] || 'Municipal Civic Cell',
      citizen_name: d.is_anonymous ? 'Anonymous Citizen' : 'Aarav Sharma',
      is_anonymous: !!d.is_anonymous,
      created_at: nowStr,
      sla_hours: 48,
      sla_remaining_hours: 48,
      reopen_count: 0,
      recurring_cluster_id: d.linked_recurring_id,
      formal_description: d.formal_description || d.title,
      citizen_media: [...(d.media || [])],
      resolution_media: [],
      timeline: [
        {
          status: 'Submitted',
          note: 'Officially filed via CivicWatch Voice AI with timestamped metadata.',
          time: nowStr,
          actor: d.is_anonymous ? 'Anonymous Citizen' : 'Aarav Sharma'
        }
      ]
    };

    AppState.complaints.unshift(newComplaint);
    AppState.selectedComplaintId = newId;
    AppState.notifications.unshift({
      id: 'N-' + Date.now(),
      title: `Complaint Filed: ${newId}`,
      message: `Routed to ${newComplaint.department}. 48-hour SLA clock started.`,
      time: 'Just now',
      read: false,
      type: 'success'
    });

    const confirmMsg = `Complaint ${newId} has been officially filed and routed to ${newComplaint.department}. You can track its 48-hour SLA progress anytime.`;
    AppState.chatHistory.push({ sender: 'ai', text: confirmMsg, time: 'Just now' });
    AppState.pendingAction = null;
    resetActiveDraft();
    updateNotificationBadge();
    VoiceService.speak(confirmMsg);
    showToast(`Complaint ${newId} submitted!`, 'success');
  }
}

function cancelPendingAction() {
  AppState.pendingAction = null;
  saveState();
  renderVoiceHome();
  showToast('Action cancelled.', 'info');
}

function renderTrackView() {
  const listEl = document.getElementById('track-complaints-list');
  const detailEl = document.getElementById('track-detail-panel');
  if (!listEl || !detailEl) return;

  const query = (document.getElementById('track-search-input')?.value || '').toLowerCase();
  const statusFilter = document.getElementById('track-status-filter')?.value || 'all';

  const filtered = AppState.complaints.filter((c) => {
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    const matchesText =
      c.id.toLowerCase().includes(query) ||
      c.title.toLowerCase().includes(query) ||
      c.ward.toLowerCase().includes(query);
    return matchesStatus && matchesText;
  });

  listEl.innerHTML = filtered.map((c) => {
    const isSelected = c.id === AppState.selectedComplaintId;
    return `
      <div onclick="selectTrackComplaint('${c.id}')" class="cursor-pointer p-4 rounded-2xl border transition-all ${
        isSelected
          ? 'bg-navy-900 text-white border-navy-900 shadow-md'
          : 'bg-white text-slate-800 border-slate-200 hover:border-teal-400'
      }">
        <div class="flex items-center justify-between gap-2 mb-1.5">
          <span class="text-[11px] font-bold ${isSelected ? 'text-teal-300' : 'text-teal-700'}">${c.id}</span>
          ${getStatusBadgeHTML(c.status)}
        </div>
        <h3 class="font-display font-bold text-sm leading-snug">${c.title}</h3>
        <p class="text-xs mt-1 ${isSelected ? 'text-slate-300' : 'text-slate-500'}">${c.ward} • ${c.category}</p>
      </div>
    `;
  }).join('') || `<p class="text-xs text-slate-500 p-4">No complaints match your filter.</p>`;

  const selected = AppState.complaints.find((c) => c.id === AppState.selectedComplaintId) || filtered[0];
  if (!selected) {
    detailEl.innerHTML = `<p class="text-sm text-slate-500">Select a complaint to inspect its timeline.</p>`;
    return;
  }

  detailEl.innerHTML = `
    <div class="space-y-5">
      <div class="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <div class="flex items-center gap-2">
            <span class="text-xs font-extrabold text-teal-700">${selected.id}</span>
            ${getStatusBadgeHTML(selected.status)}
            ${selected.reopen_count > 0 ? `<span class="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-100 text-purple-800">Reopened ${selected.reopen_count}x</span>` : ''}
          </div>
          <h2 class="font-display text-xl font-extrabold text-navy-900 mt-1">${selected.title}</h2>
          <p class="text-xs text-slate-500 mt-1">${selected.location_text} • <strong>${selected.department}</strong></p>
        </div>

        <div class="text-right">
          <span class="block text-[10px] font-bold uppercase text-slate-400">SLA Timer</span>
          <span class="text-sm font-extrabold ${selected.sla_remaining_hours < 0 ? 'text-rose-600' : 'text-teal-700'}">
            ${selected.status === 'resolved' ? 'Met & Verified' : selected.sla_remaining_hours < 0 ? `Breached by ${Math.abs(selected.sla_remaining_hours)}h` : `${selected.sla_remaining_hours}h remaining`}
          </span>
        </div>
      </div>

      <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed">
        ${selected.formal_description}
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <h4 class="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">Citizen Reported Evidence</h4>
          ${selected.citizen_media.length
            ? `<img src="${selected.citizen_media[0].url}" class="w-full h-36 object-cover rounded-xl border border-slate-200" />`
            : `<div class="h-36 rounded-xl border border-dashed border-slate-300 flex items-center justify-center text-xs text-slate-400">No photo attached</div>`}
        </div>
        <div>
          <h4 class="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">Authority Resolution Proof</h4>
          ${selected.resolution_media.length
            ? `<img src="${selected.resolution_media[0].url}" class="w-full h-36 object-cover rounded-xl border-2 border-emerald-400" />`
            : `<div class="h-36 rounded-xl border border-dashed border-slate-300 flex items-center justify-center text-xs text-slate-400">Awaiting verified proof-of-work</div>`}
        </div>
      </div>

      <div>
        <h4 class="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-3">Immutable Action Ledger</h4>
        <div class="space-y-3 border-l-2 border-teal-500 pl-4 ml-1.5">
          ${selected.timeline.map((step) => `
            <div class="relative">
              <span class="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-teal-600 ring-4 ring-white"></span>
              <div class="flex items-center justify-between text-xs">
                <span class="font-bold text-navy-900">${step.status}</span>
                <span class="text-[11px] text-slate-400">${step.time}</span>
              </div>
              <p class="text-xs text-slate-600 mt-0.5">${step.note}</p>
              <span class="text-[10px] font-semibold text-teal-700">${step.actor}</span>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="pt-3 border-t border-slate-100 flex flex-wrap gap-2">
        ${selected.status === 'resolved' ? `
          <button type="button" onclick="reopenComplaint('${selected.id}')" class="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold">
            Work Incomplete? Reopen Complaint
          </button>
        ` : `
          <button type="button" onclick="escalateComplaint('${selected.id}')" class="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold">
            Escalate Delay to Higher Authority
          </button>
        `}
      </div>
    </div>
  `;
}

function selectTrackComplaint(id) {
  AppState.selectedComplaintId = id;
  saveState();
  renderTrackView();
}

function reopenComplaint(id) {
  const comp = AppState.complaints.find((c) => c.id === id);
  if (!comp) return;
  comp.status = 'reopened';
  comp.reopen_count += 1;
  comp.sla_remaining_hours = 24;
  comp.timeline.push({
    status: 'Reopened by Citizen',
    note: 'Citizen contested resolution quality; mandatory re-inspection triggered.',
    time: 'Just now',
    actor: 'Aarav Sharma (Citizen)'
  });
  saveState();
  renderTrackView();
  showToast(`Complaint ${id} reopened and flagged for re-inspection.`, 'warning');
}

function escalateComplaint(id) {
  const comp = AppState.complaints.find((c) => c.id === id);
  if (!comp) return;
  comp.status = 'escalated';
  comp.timeline.push({
    status: 'Escalated',
    note: 'Escalated to Zonal Municipal Commissioner due to delayed action.',
    time: 'Just now',
    actor: 'Citizen Escalation Trigger'
  });
  saveState();
  renderTrackView();
  showToast(`Complaint ${id} escalated to Zonal Commissioner.`, 'danger');
}

function renderDashboardView() {
  const wardFilter = document.getElementById('dash-filter-ward')?.value || 'all';
  const catFilter = document.getElementById('dash-filter-cat')?.value || 'all';

  const list = AppState.complaints.filter((c) => {
    return (wardFilter === 'all' || c.ward === wardFilter) &&
           (catFilter === 'all' || c.category === catFilter);
  });

  const total = list.length;
  const resolved = list.filter((c) => c.status === 'resolved').length;
  const inProgress = list.filter((c) => c.status === 'in_progress').length;
  const escalated = list.filter((c) => c.status === 'escalated').length;
  const rate = total ? Math.round((resolved / total) * 100) : 0;

  const kpiGrid = document.getElementById('dashboard-kpi-grid');
  if (kpiGrid) {
    const kpis = [
      { label: 'Total Filed', val: total, color: 'text-navy-900' },
      { label: 'Verified Resolved', val: resolved, color: 'text-emerald-600' },
      { label: 'In Progress', val: inProgress, color: 'text-amber-600' },
      { label: 'SLA Escalated', val: escalated, color: 'text-rose-600' },
      { label: 'Resolution Rate', val: `${rate}%`, color: 'text-teal-600' },
      { label: 'Avg Resolution', val: '29 hrs', color: 'text-navy-800' }
    ];
    kpiGrid.innerHTML = kpis.map((k) => `
      <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
        <span class="text-[11px] font-bold uppercase text-slate-400">${k.label}</span>
        <p class="font-display text-2xl font-extrabold ${k.color} mt-1">${k.val}</p>
      </div>
    `).join('');
  }

  const statusCanvas = document.getElementById('chart-status');
  const catCanvas = document.getElementById('chart-category');

  if (statusCanvas && window.Chart) {
    if (statusChartInstance) statusChartInstance.destroy();
    statusChartInstance = new Chart(statusCanvas, {
      type: 'doughnut',
      data: {
        labels: ['Resolved', 'In Progress', 'Submitted', 'Escalated'],
        datasets: [{
          data: [
            list.filter((c) => c.status === 'resolved').length,
            list.filter((c) => c.status === 'in_progress').length,
            list.filter((c) => c.status === 'submitted').length,
            list.filter((c) => c.status === 'escalated').length
          ],
          backgroundColor: ['#10B981', '#F59E0B', '#0EA5E9', '#E11D48']
        }]
      },
      options: { responsive: true, maintainAspectRatio: false }
    });
  }

  if (catCanvas && window.Chart) {
    if (categoryChartInstance) categoryChartInstance.destroy();
    const cats = Object.keys(DEPARTMENT_MAP);
    categoryChartInstance = new Chart(catCanvas, {
      type: 'bar',
      data: {
        labels: cats.map((c) => c.split('/')[0].trim()),
        datasets: [{
          label: 'Complaints',
          data: cats.map((cat) => list.filter((c) => c.category === cat).length),
          backgroundColor: '#0D9488',
          borderRadius: 6
        }]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
    });
  }

  const deptEl = document.getElementById('department-leaderboard');
  if (deptEl) {
    const depts = [
      { name: 'Municipal Street Lighting Wing', score: 92, avg: '19h' },
      { name: 'Stormwater & Drainage Engineering', score: 86, avg: '26h' },
      { name: 'Public Works & Roads Dept (PWD)', score: 74, avg: '41h' },
      { name: 'Municipal Solid Waste & Sanitation', score: 63, avg: '38h' }
    ];
    deptEl.innerHTML = depts.map((d) => `
      <div class="p-3 rounded-xl bg-slate-50 border border-slate-200">
        <div class="flex justify-between text-xs font-bold text-navy-900 mb-1.5">
          <span>${d.name}</span>
          <span class="text-teal-700">${d.score}% SLA • Avg ${d.avg}</span>
        </div>
        <div class="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
          <div class="h-full bg-teal-600 rounded-full" style="width: ${d.score}%"></div>
        </div>
      </div>
    `).join('');
  }

  const wardEl = document.getElementById('ward-hotspot-grid');
  if (wardEl) {
    const wards = ['Ward 14 (North Campus)', 'Ward 22 (Civil Lines)', 'Ward 08 (Karol Bagh)', 'Ward 19 (Model Town)'];
    wardEl.innerHTML = wards.map((w) => {
      const count = AppState.complaints.filter((c) => c.ward === w).length;
      return `
        <div class="p-3.5 rounded-xl border border-slate-200 hover:border-teal-400 transition-colors">
          <p class="font-bold text-xs text-navy-900">${w}</p>
          <p class="text-lg font-extrabold text-teal-700 mt-1">${count} Active Reports</p>
        </div>
      `;
    }).join('');
  }
}

function renderRecurringView() {
  const grid = document.getElementById('recurring-clusters-grid');
  if (!grid) return;

  grid.innerHTML = AppState.recurringClusters.map((cluster) => `
    <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
      <div class="flex items-center justify-between">
        <span class="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold">
          Repeated ${cluster.occurrences} Times • Reopened ${cluster.reopenedCount}x
        </span>
        <span class="text-xs text-slate-400">${cluster.ward}</span>
      </div>
      <h3 class="font-display text-lg font-extrabold text-navy-900">${cluster.title}</h3>
      <p class="text-xs text-slate-600 leading-relaxed"><strong>AI Root-Cause Diagnosis:</strong> ${cluster.rootCause}</p>
      <div class="pt-2 flex items-center justify-between border-t border-slate-100 text-xs">
        <span class="text-slate-500">Linked IDs: ${cluster.relatedComplaintIds.join(', ')}</span>
        <button type="button" onclick="navigateTo('track')" class="font-bold text-teal-600 hover:underline">Inspect Ledger →</button>
      </div>
    </div>
  `).join('');
}

function renderAuthorityView() {
  const queueEl = document.getElementById('authority-queue-list');
  if (!queueEl) return;

  queueEl.innerHTML = AppState.complaints.map((c) => `
    <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div class="space-y-1">
        <div class="flex items-center gap-2">
          <span class="text-xs font-extrabold text-navy-900">${c.id}</span>
          ${getStatusBadgeHTML(c.status)}
          <span class="text-xs text-slate-500">${c.ward}</span>
        </div>
        <h3 class="font-display font-bold text-base text-navy-900">${c.title}</h3>
        <p class="text-xs text-slate-600">${c.department} • SLA Remaining: <strong>${c.sla_remaining_hours}h</strong></p>
      </div>

      <div class="flex flex-wrap items-center gap-2 shrink-0">
        ${c.status !== 'resolved' ? `
          <button type="button" onclick="authorityMarkInProgress('${c.id}')" class="px-3.5 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-xs font-bold text-slate-700">
            Log Field Inspection
          </button>
          <button type="button" onclick="authorityResolveWithProof('${c.id}')" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm">
            Upload Proof &amp; Mark Resolved
          </button>
        ` : `
          <span class="text-xs font-bold text-emerald-700 flex items-center gap-1">
            ✓ Proof-of-Work Verified
          </span>
        `}
      </div>
    </div>
  `).join('');
}

function authorityMarkInProgress(id) {
  const comp = AppState.complaints.find((c) => c.id === id);
  if (!comp) return;
  comp.status = 'in_progress';
  comp.timeline.push({
    status: 'In Progress',
    note: 'Field engineering team dispatched to site.',
    time: 'Just now',
    actor: 'Municipal Official (Demo)'
  });
  saveState();
  renderAuthorityView();
  showToast(`Updated ${id} to In Progress.`, 'info');
}

function authorityResolveWithProof(id) {
  const comp = AppState.complaints.find((c) => c.id === id);
  if (!comp) return;
  comp.status = 'resolved';
  comp.sla_remaining_hours = 0;
  comp.resolution_media.push({
    type: 'image',
    name: 'verified_repair_proof.jpg',
    url: makePlaceholderSvg('Verified Official Repair Proof: ' + id, '#064E3B', '#34D399'),
    timestamp: new Date().toLocaleString()
  });
  comp.timeline.push({
    status: 'Resolved (Proof Attached)',
    note: 'Work completed and geotagged after-repair photo uploaded.',
    time: 'Just now',
    actor: 'Municipal Official (Demo)'
  });
  saveState();
  renderAuthorityView();
  showToast(`Complaint ${id} marked Resolved with photo proof!`, 'success');
}

function updateNotificationBadge() {
  const badge = document.getElementById('notif-badge');
  if (!badge) return;
  const unread = AppState.notifications.filter((n) => !n.read).length;
  badge.textContent = unread;
  badge.classList.toggle('hidden', unread === 0);
}

function renderNotificationsView() {
  const listEl = document.getElementById('notifications-list');
  if (!listEl) return;

  listEl.innerHTML = AppState.notifications.map((n) => `
    <div class="p-4 rounded-2xl border ${n.read ? 'bg-white border-slate-200' : 'bg-teal-50/60 border-teal-300'} flex items-start justify-between gap-3">
      <div>
        <h4 class="font-bold text-sm text-navy-900">${n.title}</h4>
        <p class="text-xs text-slate-600 mt-0.5">${n.message}</p>
        <span class="text-[10px] text-slate-400 mt-1 block">${n.time}</span>
      </div>
      ${!n.read ? `<span class="w-2 h-2 rounded-full bg-teal-600 mt-1.5 shrink-0"></span>` : ''}
    </div>
  `).join('');
}

function markAllNotificationsRead() {
  AppState.notifications.forEach((n) => (n.read = true));
  saveState();
  updateNotificationBadge();
  renderNotificationsView();
}

function renderAll() {
  setUserRole(AppState.userRole);
  updateNotificationBadge();
  navigateTo(AppState.currentView || 'voice_home');
}