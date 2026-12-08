let allProjectsCache = [];

const TAB_META = {
  projects: ['AI Projects Marketplace', 'Browse client requirements, filter by AI domain, and submit proposals.'],
  talent: ['AI Freelancers & Packaged Services', 'Explore top-rated AI engineers, verified skills, and ready-to-book services.'],
  'post-project': ['Post AI Project & Talent Matcher', 'Create a project via stored procedure and match ranked freelancers by skill.'],
  proposals: ['Proposals & Assignment Workflow', 'Submit bids and accept proposals to automatically trigger project assignment.'],
  payments: ['Payments & Client Reviews', 'Record milestone transactions, calculate 10% platform fees, and update ratings.'],
  reports: ['Executive Reports & Database Views', 'Live analytics powered by SQL Views and User Defined Functions.']
};

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  setTimeout(() => el.classList.add('hidden'), 3200);
}

function statusBadge(status) {
  const s = (status || '').toLowerCase();
  if (s === 'open') return `<span class="badge badge-open">${status}</span>`;
  if (s === 'assigned' || s === 'pending') return `<span class="badge badge-assigned">${status}</span>`;
  if (s === 'in progress') return `<span class="badge badge-progress">${status}</span>`;
  if (s === 'completed' || s === 'accepted') return `<span class="badge badge-completed">${status}</span>`;
  if (s === 'rejected' || s === 'failed') return `<span class="badge badge-rejected">${status}</span>`;
  return `<span class="badge">${status}</span>`;
}

// Sidebar navigation
document.querySelectorAll('.nav-item').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nav-item').forEach((b) => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
    btn.classList.add('active');

    const tab = btn.dataset.tab;
    document.getElementById(`tab-${tab}`).classList.add('active');
    const [title, sub] = TAB_META[tab] || ['NexusAI Hub', ''];
    document.getElementById('pageHeading').textContent = title;
    document.getElementById('pageSubheading').textContent = sub;

    if (tab === 'projects') loadProjects();
    if (tab === 'talent') loadTalentDirectory();
    if (tab === 'proposals') loadProposals();
    if (tab === 'payments') loadPaymentsTab();
    if (tab === 'reports') loadReports();
  });
});

async function loadMetaOptions() {
  const res = await fetch('/api/projects/meta/options');
  const data = await res.json();

  document.getElementById('projClientId').innerHTML = data.clients
    .map((c) => `<option value="${c.client_id}">${c.organization_name} (${c.industry || 'General'})</option>`)
    .join('');

  const skillOptions = data.skills
    .map((s) => `<option value="${s.skill_id}">${s.category} — ${s.skill_name}</option>`)
    .join('');
  document.getElementById('projSkillId').innerHTML = `<option value="">-- Optional Skill --</option>${skillOptions}`;
  document.getElementById('matchSkillSelect').innerHTML = skillOptions;

  const freelancerOpts = data.freelancers
    .map((f) => `<option value="${f.freelancer_id}">${f.full_name} ($${f.hourly_rate}/hr • ★${f.avg_rating})</option>`)
    .join('');
  document.getElementById('propFreelancerId').innerHTML = freelancerOpts;
  document.getElementById('modalFreelancerId').innerHTML = freelancerOpts;
}

function renderProjects(list) {
  const grid = document.getElementById('projectsGrid');
  if (!list.length) {
    grid.innerHTML = '<div class="card"><p class="muted">No projects match your search or filter criteria.</p></div>';
    return;
  }

  grid.innerHTML = list
    .map((p) => {
      const skillsHtml = p.required_skills
        ? p.required_skills.split(', ').map((sk) => `<span class="skill-tag">${sk}</span>`).join('')
        : '<span class="skill-tag">General AI</span>';

      return `
        <div class="card project-card">
          <div>
            <div class="card-header">
              <span class="muted" style="font-weight:600;">${p.organization_name}</span>
              ${statusBadge(p.status)}
            </div>
            <h3>${p.title}</h3>
            <p class="muted" style="margin-top:8px;line-height:1.5;">${p.description}</p>
            <div class="skill-tags">${skillsHtml}</div>
          </div>
          <div class="card-footer">
            <div>
              <div class="muted-xs">Estimated Budget</div>
              <div class="price-tag">$${Number(p.budget).toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
            </div>
            ${p.status === 'Open'
              ? `<button class="btn btn-primary btn-sm" onclick="openBidModal(${p.project_id})">Submit Bid</button>`
              : `<span class="muted-xs">Project #${p.project_id}</span>`}
          </div>
        </div>
      `;
    })
    .join('');
}

function applySearchFilter() {
  const q = document.getElementById('searchProjectInput').value.trim().toLowerCase();
  if (!q) return renderProjects(allProjectsCache);
  const filtered = allProjectsCache.filter((p) =>
    p.title.toLowerCase().includes(q) ||
    p.organization_name.toLowerCase().includes(q) ||
    (p.required_skills || '').toLowerCase().includes(q)
  );
  renderProjects(filtered);
}

async function loadProjects() {
  const category = document.getElementById('filterCategory').value;
  const status = document.getElementById('filterStatus').value;
  const params = new URLSearchParams();
  if (category) params.set('category', category);
  if (status) params.set('status', status);

  const res = await fetch(`/api/projects?${params.toString()}`);
  allProjectsCache = await res.json();
  applySearchFilter();

  const openCount = allProjectsCache.filter((p) => p.status === 'Open').length;
  document.getElementById('headerStats').innerHTML = `
    <div class="mini-stat">Showing: <strong>${allProjectsCache.length}</strong> Projects</div>
    <div class="mini-stat">Open Bids: <strong>${openCount}</strong></div>
  `;

  document.getElementById('propProjectId').innerHTML = allProjectsCache
    .map((p) => `<option value="${p.project_id}">${p.title} (${p.status})</option>`)
    .join('');
}

document.getElementById('btnLoadProjects').addEventListener('click', loadProjects);
document.getElementById('filterCategory').addEventListener('change', loadProjects);
document.getElementById('filterStatus').addEventListener('change', loadProjects);
document.getElementById('searchProjectInput').addEventListener('input', applySearchFilter);

// Quick Bid Modal
function openBidModal(projectId) {
  const proj = allProjectsCache.find((p) => p.project_id === projectId);
  if (!proj) return;
  document.getElementById('modalProjectId').value = proj.project_id;
  document.getElementById('modalProjectTitle').textContent = `Bid on: ${proj.title}`;
  document.getElementById('modalProjectMeta').textContent = `${proj.organization_name} • Client Budget: $${Number(proj.budget).toFixed(2)}`;
  document.getElementById('modalAmount').value = Math.round(Number(proj.budget) * 0.95);
  document.getElementById('bidModal').classList.remove('hidden');
}

function closeBidModal() {
  document.getElementById('bidModal').classList.add('hidden');
}

document.getElementById('closeModalBtn').addEventListener('click', closeBidModal);
document.getElementById('cancelModalBtn').addEventListener('click', closeBidModal);

document.getElementById('modalProposalForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const payload = {
    project_id: document.getElementById('modalProjectId').value,
    freelancer_id: document.getElementById('modalFreelancerId').value,
    proposed_amount: document.getElementById('modalAmount').value,
    estimated_days: document.getElementById('modalDays').value,
    cover_letter: document.getElementById('modalCover').value
  };
  const res = await fetch('/api/proposals', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) return showToast(data.error || 'Could not submit proposal');
  showToast('Proposal submitted successfully!');
  closeBidModal();
  e.target.reset();
});

// Talent & Services Directory
async function loadTalentDirectory() {
  const res = await fetch('/api/projects/directory/talent');
  const data = await res.json();

  document.getElementById('freelancersGrid').innerHTML = data.freelancers
    .map((f) => {
      const initials = f.full_name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
      const skillsHtml = f.skills
        ? f.skills.split(', ').map((s) => `<span class="skill-tag">${s}</span>`).join('')
        : '<span class="skill-tag">AI Specialist</span>';

      return `
        <div class="card project-card">
          <div>
            <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;">
              <div class="avatar">${initials}</div>
              <div>
                <h3>${f.full_name}</h3>
                <div class="muted-xs">${f.email}</div>
              </div>
            </div>
            <p class="muted" style="line-height:1.45;">${f.bio || 'Experienced AI practitioner.'}</p>
            <div class="skill-tags">${skillsHtml}</div>
          </div>
          <div class="card-footer">
            <span class="price-tag">$${Number(f.hourly_rate).toFixed(2)}<span class="muted-xs">/hr</span></span>
            <span class="badge badge-completed">★ ${Number(f.avg_rating).toFixed(2)}</span>
          </div>
        </div>
      `;
    })
    .join('');

  document.getElementById('servicesGrid').innerHTML = data.services
    .map((s) => `
      <div class="card project-card">
        <div>
          <div class="card-header">
            <span class="muted-xs">By ${s.freelancer_name} (★${s.avg_rating})</span>
            <span class="chip">Fixed Package</span>
          </div>
          <h3>${s.title}</h3>
          <p class="muted" style="margin-top:8px;line-height:1.45;">${s.description}</p>
        </div>
        <div class="card-footer">
          <span class="muted-xs">Starting from</span>
          <span class="price-tag">$${Number(s.base_price).toFixed(2)}</span>
        </div>
      </div>
    `)
    .join('');
}

// Create Project
document.getElementById('createProjectForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const payload = {
    client_id: document.getElementById('projClientId').value,
    title: document.getElementById('projTitle').value,
    skill_id: document.getElementById('projSkillId').value,
    budget: document.getElementById('projBudget').value,
    description: document.getElementById('projDescription').value
  };
  const res = await fetch('/api/projects', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) return showToast(data.error || 'Failed to create project');
  showToast(data.message || 'Project published!');
  e.target.reset();
  loadProjects();
});

// Stored Procedure Talent Match
document.getElementById('btnFindFreelancers').addEventListener('click', async () => {
  const skillId = document.getElementById('matchSkillSelect').value;
  const res = await fetch(`/api/projects/matching-freelancers/${skillId}`);
  const list = await res.json();
  const container = document.getElementById('matchingFreelancersList');
  if (!list.length) {
    container.innerHTML = '<p class="muted">No freelancers found for this skill.</p>';
    return;
  }
  container.innerHTML = list
    .map((f) => `
      <div class="list-item">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong>${f.full_name}</strong>
          <span class="badge badge-completed">${f.proficiency_level}</span>
        </div>
        <div class="muted" style="margin-top:4px;">Rate: $${f.hourly_rate}/hr • Rating: ★${f.avg_rating} • ${f.email}</div>
      </div>
    `)
    .join('');
});

// Proposals
async function loadProposals() {
  const res = await fetch('/api/proposals');
  const rows = await res.json();
  document.getElementById('proposalsBody').innerHTML = rows
    .map((r) => {
      const canAccept = r.proposal_status === 'Pending' && r.project_status === 'Open';
      return `
        <tr>
          <td><strong>${r.project_title}</strong></td>
          <td>${r.freelancer_name}</td>
          <td>$${Number(r.proposed_amount).toFixed(2)}</td>
          <td>${r.estimated_days} days</td>
          <td>${statusBadge(r.proposal_status)}</td>
          <td>
            ${canAccept
              ? `<button class="btn btn-primary btn-sm" onclick="acceptProposal(${r.proposal_id})">Accept & Assign</button>`
              : '<span class="muted-xs">—</span>'}
          </td>
        </tr>
      `;
    })
    .join('');
}

async function acceptProposal(id) {
  const res = await fetch(`/api/proposals/${id}/accept`, { method: 'POST' });
  const data = await res.json();
  if (!res.ok) return showToast(data.error || 'Error accepting proposal');
  showToast(data.message || 'Assigned! Trigger updated project status.');
  loadProposals();
  loadProjects();
}

document.getElementById('proposalForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const payload = {
    project_id: document.getElementById('propProjectId').value,
    freelancer_id: document.getElementById('propFreelancerId').value,
    proposed_amount: document.getElementById('propAmount').value,
    estimated_days: document.getElementById('propDays').value,
    cover_letter: document.getElementById('propCover').value
  };
  const res = await fetch('/api/proposals', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) return showToast(data.error || 'Failed to submit proposal');
  showToast(data.message || 'Proposal submitted!');
  e.target.reset();
  loadProposals();
});

// Payments & Reviews
async function loadPaymentsTab() {
  const [aRes, pRes] = await Promise.all([
    fetch('/api/payments/assignments'),
    fetch('/api/payments')
  ]);
  const assignments = await aRes.json();
  const payments = await pRes.json();

  const assignOpts = assignments
    .map((a) => `<option value="${a.assignment_id}">#${a.assignment_id} — ${a.project_title} (${a.freelancer_name})</option>`)
    .join('');
  document.getElementById('payAssignmentId').innerHTML = assignOpts;
  document.getElementById('revAssignmentId').innerHTML = assignOpts;

  document.getElementById('assignmentsBody').innerHTML = assignments
    .map((a) => {
      const agreed = Number(a.agreed_amount);
      const paid = Number(a.paid_amount);
      const pct = agreed > 0 ? Math.min(100, Math.round((paid / agreed) * 100)) : 0;
      return `
        <tr>
          <td><strong>${a.project_title}</strong></td>
          <td>${a.freelancer_name} <span class="muted-xs">(★${a.avg_rating})</span></td>
          <td>$${agreed.toFixed(2)}</td>
          <td>
            <div>$${paid.toFixed(2)} <span class="muted-xs">(${pct}%)</span></div>
            <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
          </td>
          <td>$${Number(a.platform_fee_10pct).toFixed(2)}</td>
        </tr>
      `;
    })
    .join('');

  document.getElementById('paymentsBody').innerHTML = payments
    .map((p) => `
      <tr>
        <td>#${p.payment_id}</td>
        <td>${p.project_title}</td>
        <td>$${Number(p.amount).toFixed(2)}</td>
        <td>$${Number(p.fee_10pct).toFixed(2)}</td>
        <td>${statusBadge(p.payment_status)}</td>
      </tr>
    `)
    .join('');
}

document.getElementById('paymentForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const payload = {
    assignment_id: document.getElementById('payAssignmentId').value,
    amount: document.getElementById('payAmount').value,
    payment_status: document.getElementById('payStatus').value
  };
  const res = await fetch('/api/payments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) return showToast(data.error || 'Error recording payment');
  showToast(data.message || 'Payment recorded!');
  e.target.reset();
  loadPaymentsTab();
});

document.getElementById('reviewForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const payload = {
    assignment_id: document.getElementById('revAssignmentId').value,
    reviewer_user_id: document.getElementById('revUserId').value,
    rating: document.getElementById('revRating').value,
    comment: document.getElementById('revComment').value
  };
  const res = await fetch('/api/payments/reviews', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) return showToast(data.error || 'Error submitting review');
  showToast(data.message || 'Review submitted! Trigger updated freelancer rating.');
  e.target.reset();
  loadPaymentsTab();
});

// Reports
async function loadReports() {
  const res = await fetch('/api/reports/summary');
  const data = await res.json();

  const totalContracts = data.freelancerSummary.reduce((acc, f) => acc + Number(f.total_contract_value), 0);

  document.getElementById('kpiRow').innerHTML = `
    <div class="kpi-box">
      <div class="muted">Total Contract Volume</div>
      <div class="kpi-val">$${totalContracts.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
    </div>
    <div class="kpi-box">
      <div class="muted">Completed Revenue (UDF)</div>
      <div class="kpi-val">$${Number(data.totals.total_completed_revenue).toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
    </div>
    <div class="kpi-box">
      <div class="muted">Platform Service Fees (10% UDF)</div>
      <div class="kpi-val">$${Number(data.totals.estimated_platform_fees).toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
    </div>
  `;

  document.getElementById('freelancerSummaryBody').innerHTML = data.freelancerSummary
    .map((f) => `
      <tr>
        <td><strong>${f.freelancer_name}</strong></td>
        <td>$${Number(f.hourly_rate).toFixed(2)}/hr</td>
        <td>★ ${Number(f.avg_rating).toFixed(2)}</td>
        <td>${f.total_assignments}</td>
        <td>$${Number(f.total_contract_value).toFixed(2)}</td>
        <td>$${Number(f.total_paid_amount).toFixed(2)}</td>
      </tr>
    `)
    .join('');

  document.getElementById('paymentSummaryBody').innerHTML = data.paymentSummary
    .map((p) => `
      <tr>
        <td><strong>${p.project_title}</strong></td>
        <td>${p.client_organization}</td>
        <td>${statusBadge(p.project_status)}</td>
        <td>$${Number(p.project_budget).toFixed(2)}</td>
        <td>$${Number(p.agreed_amount).toFixed(2)}</td>
        <td>$${Number(p.amount_paid).toFixed(2)}</td>
        <td>$${Number(p.outstanding_balance).toFixed(2)}</td>
      </tr>
    `)
    .join('');
}

loadMetaOptions();
loadProjects();