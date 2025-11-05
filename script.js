const view = document.getElementById('view');
const navLinks = document.querySelectorAll('nav a');

// ---------------- Toast Notification ----------------
function showToast(msg){
  const toast = document.getElementById('toast');
  toast.innerText = msg;
  toast.style.opacity = 1;
  setTimeout(()=>{toast.style.opacity=0}, 2500);
}

// ---------------- Highlight Active Navigation ----------------
function highlightNav(page){
  navLinks.forEach(a=>a.classList.remove('active'));
  document.querySelector(`nav a[onclick="nav('${page}')"]`)?.classList.add('active');
}

// ---------------- Navigation ----------------
function nav(page){
  highlightNav(page);
  if(page==='home') renderHome();
  else if(page==='services') renderServices();
  else if(page==='complaints') renderComplaints();
  else if(page==='notices') renderNotices();
  else if(page==='contact') renderContact();
  else if(page==='admin') renderAdmin();
  window.scrollTo(0,0);
}

// ---------------- Local Storage Helpers ----------------
function load(key, fallback){
  try{const v = JSON.parse(localStorage.getItem(key));return v||fallback}catch(e){return fallback}
}
function save(key, val){localStorage.setItem(key, JSON.stringify(val))}

// ---------------- Seed Demo Data ----------------
if(!localStorage.getItem('sn_demo_seeded')){
  save('complaints',[
    {id:'C-1001',name:'Ram Shrestha',category:'Road',message:'Deep pothole on Ward 3',status:'Pending',created:Date.now()-86400000, location:"Ward 3"},
    {id:'C-1002',name:'Sita K.C',category:'Water',message:'Low water pressure since 2 days',status:'In Progress',created:Date.now()-43200000, location:"Ward 2"}
  ]);
  save('services',[
    {id:'S-2001',name:'Birth Certificate',applicant:'Bishal',created:Date.now()-1000000,status:'Processed'}
  ]);
  save('notices',[
    {id:'N-9001',title:'Municipality Meeting',date:'2025-09-03',content:'General meeting at the municipal hall at 10:00 AM.'},
    {id:'N-9002',title:'Garbage Collection Schedule',date:'2025-09-01',content:'New schedule for ward 2 and 3.'}
  ]);
  localStorage.setItem('sn_demo_seeded','1');
}

// ---------------- Status Classes ----------------
function statusClass(s){
  if(!s) return 'pending';
  s = s.toLowerCase();
  return s.includes('pending')? 'pending' : s.includes('progress')? 'inprogress' : 'resolved';
}

// ---------------- Render Home ----------------
function renderHome(){
  const complaints = load('complaints',[]);
  const notices = load('notices',[]);
  const services = load('services',[]);
  view.innerHTML = `
    <div class="grid">
      <div>
        <div class="card">
          <div class="section-title">Welcome to Smart Nagarpalika Portal</div>
          <p class="muted">This demo portal showcases core e-governance features: complaints, digital services, notices, and contact information. Data is stored locally in your browser so your teacher can demo it offline.</p>

          <div class="top-stats">
            <div class="stat"><div class="muted small">Total Complaints</div><div style="font-size:20px;font-weight:800">${complaints.length}</div></div>
            <div class="stat"><div class="muted small">Active Services</div><div style="font-size:20px;font-weight:800">${services.length}</div></div>
            <div class="stat"><div class="muted small">Notices</div><div style="font-size:20px;font-weight:800">${notices.length}</div></div>
          </div>

          <hr style="margin:14px 0">
          <div class="section-title">Quick actions</div>
          <div class="quick-links">
            <div class="quick" onclick="nav('complaints')">Report a Problem</div>
            <div class="quick" onclick="nav('services')">Apply for Certificates</div>
            <div class="quick" onclick="nav('notices')">View Notices</div>
            <div class="quick" onclick="nav('contact')">Contact/Helpline</div>
          </div>
        </div>

        <div class="card" style="margin-top:16px">
          <div class="section-title">How it works (for evaluation)</div>
          <ol class="muted small">
            <li>Submit complaint or service request from the portal.</li>
            <li>A tracking ID is generated and stored locally.</li>
            <li>Admin (demo) can update status via Admin panel.</li>
            <li>Notices are displayed on the notice board.</li>
          </ol>
        </div>
      </div>

      <div>
        <div class="card">
          <div class="section-title">Important Contacts</div>
          <div class="item"><strong>Emergency (Hospital)</strong><div class="muted">+977-01-555000</div></div>
          <div class="item"><strong>Fire Brigade</strong><div class="muted">+977-01-555111</div></div>
          <div class="item"><strong>Ward Office (Ward 3)</strong><div class="muted">+977-01-555222</div></div>
        </div>

        <div class="card" style="margin-top:16px">
          <div class="section-title">Latest Notices</div>
          ${notices.slice(0,3).map(n=>`<div class="item"><strong>${n.title}</strong><div class="muted">${n.date}</div><div style="margin-top:6px">${n.content}</div></div>`).join('')}
        </div>
      </div>
    </div>
  `;
}

// ---------------- Render Services ----------------
function renderServices(){
  const services = load('services',[]);
  view.innerHTML = `
    <div class="card">
      <div class="section-title">E-Services — Apply for Certificates</div>
      <p class="muted">Choose a service, fill the form and submit. For demo purposes the request is stored locally.</p>

      <form id="serviceForm">
        <label>Service Type</label>
        <select id="serviceType">
          <option>Birth Certificate</option>
          <option>Death Certificate</option>
          <option>Recommendation Letter</option>
          <option>House Tax Clearance</option>
        </select>
        <label>Applicant Name</label>
        <input id="applicantName" type="text" required />
        <label>Details (reason / remarks)</label>
        <textarea id="serviceDetails" rows="3"></textarea>
        <div style="margin-top:12px"><button type="submit">Submit Application</button></div>
      </form>

      <hr style="margin:16px 0">
      <div class="section-title">Your Applications</div>
      <input type="text" id="serviceSearch" placeholder="Search by ID or Applicant" style="margin-bottom:8px;padding:6px;width:100%;border:1px solid #e6eefc;border-radius:6px" />
      <table>
        <thead><tr><th>ID</th><th>Service</th><th>Applicant</th><th>Status</th></tr></thead>
        <tbody id="servicesList"></tbody>
      </table>
    </div>
  `;

  const form = document.getElementById('serviceForm');
  form.addEventListener('submit', function(e){
    e.preventDefault();
    const type = document.getElementById('serviceType').value;
    const applicant = document.getElementById('applicantName').value.trim();
    if(!applicant){showToast("Please enter applicant name"); return;}
    const id = 'S-' + (Math.floor(Math.random()*9000)+1000);
    const rec = {id, name:type, applicant, details:document.getElementById('serviceDetails').value, created:Date.now(), status:'Received'};
    services.unshift(rec); save('services',services);
    showToast(`Application submitted — ID: ${id}`);
    renderServices();
  });

  const tbody = document.getElementById('servicesList');
  const search = document.getElementById('serviceSearch');
  search.addEventListener('input', ()=>{
    renderServiceList(search.value.toLowerCase());
  });

  function renderServiceList(filter=''){
    tbody.innerHTML='';
    services.filter(s=>s.id.toLowerCase().includes(filter) || s.applicant.toLowerCase().includes(filter))
            .forEach(s=>{
              const tr=document.createElement('tr');
              tr.innerHTML=`<td>${s.id}</td><td>${s.name}</td><td>${s.applicant}</td><td>${s.status}</td>`;
              tbody.appendChild(tr);
            });
  }
  renderServiceList();
}

// ---------------- Render Complaints ----------------
function renderComplaints(){
  const complaints = load('complaints',[]);
  view.innerHTML = `
    <div class="grid">
      <div>
        <div class="card">
          <div class="section-title">Report a Complaint</div>
          <form id="complaintForm">
            <label>Your Name</label>
            <input id="c_name" type="text" required />
            <label>Category</label>
            <select id="c_cat"><option>Road</option><option>Water</option><option>Sanitation</option><option>Electricity</option></select>
            <label>Location (Ward / Landmark)</label>
            <input id="c_loc" type="text" />
            <label>Describe the problem</label>
            <textarea id="c_msg" rows="3"></textarea>
            <div style="margin-top:12px"><button type="submit">Submit Complaint</button></div>
          </form>
        </div>

        <div class="card" style="margin-top:16px">
          <div class="section-title">Track Complaint</div>
          <form id="trackForm" class="muted small">
            <label>Enter Complaint ID</label>
            <input id="trackId" type="text" placeholder="C-1001" />
            <div style="margin-top:8px"><button type="submit">Track</button></div>
          </form>
          <div id="trackResult" style="margin-top:12px"></div>
        </div>
      </div>

      <div>
        <div class="card">
          <div class="section-title">Recent Complaints</div>
          <input type="text" id="complaintSearch" placeholder="Search by ID, Name or Category" style="margin-bottom:8px;padding:6px;width:100%;border:1px solid #e6eefc;border-radius:6px" />
          <div id="complaintsList"></div>
        </div>

        <div class="card">
          <div class="section-title">Map</div>
          <div id="map"></div>
        </div>
      </div>
    </div>
  `;

  // ---------------- Complaint Form ----------------
  document.getElementById('complaintForm').addEventListener('submit', function(e){
    e.preventDefault();
    const name = document.getElementById('c_name').value.trim();
    if(!name){showToast("Please enter your name"); return;}
    const id = 'C-' + (Math.floor(Math.random()*9000)+1000);
    const rec = {
      id, 
      name, 
      category:document.getElementById('c_cat').value, 
      location:document.getElementById('c_loc').value, 
      message:document.getElementById('c_msg').value, 
      status:'Pending', 
      created:Date.now()
    };
    complaints.unshift(rec); save('complaints',complaints);
    showToast(`Complaint submitted — ID: ${id}`);
    renderComplaints();
  });

  // ---------------- Track Complaint ----------------
  document.getElementById('trackForm').addEventListener('submit', function(e){
    e.preventDefault();
    const id = document.getElementById('trackId').value.trim();
    const found = complaints.find(x=>x.id===id);
    const el = document.getElementById('trackResult');
    if(!found) el.innerHTML = '<div class="muted">No complaint found with that ID.</div>';
    else el.innerHTML = `<div><strong>${found.id}</strong> — ${found.category}<div class="muted">Status: <span class="status ${statusClass(found.status)}">${found.status}</span></div><div style="margin-top:6px">${found.message}</div></div>`;
  });

  // ---------------- Render Complaint List with Search ----------------
  const complaintsDiv = document.getElementById('complaintsList');
  const search = document.getElementById('complaintSearch');
  function renderComplaintList(filter=''){
    complaintsDiv.innerHTML='';
    complaints.filter(c=>
      c.id.toLowerCase().includes(filter) || 
      c.name.toLowerCase().includes(filter) || 
      c.category.toLowerCase().includes(filter)
    ).forEach(c=>{
      const div = document.createElement('div');
      div.className='item';
      div.innerHTML=`<strong>${c.category} — ${c.id}</strong><div class="muted">${c.name} • ${new Date(c.created).toLocaleString()}</div><div style="margin-top:6px">${c.message}</div><div style="margin-top:8px"><span class="status ${statusClass(c.status)}">${c.status}</span></div>`;
      complaintsDiv.appendChild(div);
    });
  }
  search.addEventListener('input', ()=>renderComplaintList(search.value.toLowerCase()));
  renderComplaintList();

  // ---------------- Map ----------------
  if(window.L){
    const mapDiv = document.getElementById('map');
    mapDiv.style.height='200px';
    const map = L.map('map').setView([27.7,85.3], 12);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap contributors'}).addTo(map);
    complaints.forEach(c=>{
      if(c.location){
        L.marker([27.7+Math.random()*0.02,85.3+Math.random()*0.02]).addTo(map)
         .bindPopup(`<strong>${c.category}</strong><br>${c.name}<br>${c.message}`);
      }
    });
  }
}

// ---------------- Render Notices ----------------
function renderNotices(){
  const notices = load('notices',[]);
  view.innerHTML = `
    <div class="card">
      <div class="section-title">Notices & Events</div>
      <p class="muted">Municipality notices and upcoming events.</p>
      ${notices.map(n=>`<div class="item"><strong>${n.title}</strong><div class="muted">${n.date}</div><div style="margin-top:8px">${n.content}</div></div>`).join('')}
    </div>
  `;
}

// ---------------- Render Contact ----------------
function renderContact(){
  view.innerHTML = `
    <div class="grid">
      <div>
        <div class="card">
          <div class="section-title">Contact & Helpline</div>
          <p class="muted">Use the form to send a message to the municipality. This demo only displays a confirmation.</p>
          <form id="contactFormDemo">
            <label>Name</label>
            <input id="contact_name" type="text" required />
            <label>Email or Phone</label>
            <input id="contact_info" type="text" />
            <label>Message</label>
            <textarea id="contact_msg" rows="4"></textarea>
            <div style="margin-top:10px"><button type="submit">Send Message</button></div>
          </form>
        </div>

        <div class="card" style="margin-top:16px">
          <div class="section-title">Emergency Numbers</div>
          <div class="item"><strong>Hospital</strong><div class="muted">+977-01-555000</div></div>
          <div class="item"><strong>Police</strong><div class="muted">+977-01-555333</div></div>
        </div>
      </div>

      <div>
        <div class="card">
          <div class="section-title">Office Info</div>
          <div class="muted">Nagarpalika Office, Main Road<br/>Office Hours: 9:00 — 17:00</div>
          <hr style="margin:12px 0">
          <div class="muted small">Follow-up: For this demo, messages are not sent anywhere. To implement real messaging, we have to connect this form to a backend (Flask/Django/Node/PHP) or a service like Firebase.</div>
        </div>
      </div>
    </div>
  `;

  document.getElementById('contactFormDemo').addEventListener('submit', function(e){
    e.preventDefault();
    document.getElementById('contactFormDemo').reset();
    showToast('Thank you — your message was received (demo).');
  });
}

// ---------------- Admin ----------------
function showAdminLogin(){
  const pw = prompt('Admin access (demo). Enter password:');
  if(pw==='admin123') nav('admin'); else if(pw) showToast('Wrong password (demo: admin123)');
}

function renderAdmin(){
  const complaints = load('complaints',[]);
  const services = load('services',[]);
  view.innerHTML = `
    <div class="card">
      <div class="section-title">Admin Dashboard (Demo)</div>
      <p class="muted">You can view complaints and change their status or delete them. All changes are saved to browser localStorage.</p>

      <h3>Complaints</h3>
      <table>
        <thead><tr><th>ID</th><th>Category</th><th>Name</th><th>Created</th><th>Status</th><th>Action</th></tr></thead>
        <tbody id="admComps"></tbody>
      </table>

      <h3 style="margin-top:14px">Service Requests</h3>
      <table>
        <thead><tr><th>ID</th><th>Service</th><th>Applicant</th><th>Status</th></tr></thead>
        <tbody id="admServs"></tbody>
      </table>
    </div>
  `;

  const tbody = document.getElementById('admComps');
  complaints.forEach(c=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${c.id}</td>
      <td>${c.category}</td>
      <td>${c.name}</td>
      <td>${new Date(c.created).toLocaleString()}</td>
      <td><span class="status ${statusClass(c.status)}">${c.status}</span></td>
      <td>
        <select data-id="${c.id}">
          <option>Pending</option>
          <option>In Progress</option>
          <option>Resolved</option>
        </select>
        <button onclick="updateStatus('${c.id}')">Save</button>
        <button onclick="deleteComplaint('${c.id}')">Delete</button>
      </td>`;
    tbody.appendChild(tr);
    tr.querySelector('select').value = c.status;
  });

  const tbody2 = document.getElementById('admServs');
  services.forEach(s=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${s.id}</td><td>${s.name}</td><td>${s.applicant}</td><td>${s.status}</td>`;
    tbody2.appendChild(tr);
  });
}

function updateStatus(id){
  const sel = document.querySelector(`select[data-id="${id}"]`);
  if(!sel) return;
  const val = sel.value;
  const arr = load('complaints',[]);
  const idx = arr.findIndex(x=>x.id===id);
  if(idx===-1) return showToast('Complaint not found');
  arr[idx].status = val; save('complaints',arr);
  showToast('Status updated');
  renderAdmin();
}

// ---------------- New function ----------------
function deleteComplaint(id){
  if(!confirm('Are you sure you want to delete this complaint?')) return;
  const arr = load('complaints',[]);
  const idx = arr.findIndex(c=>c.id===id);
  if(idx!==-1){
    arr.splice(idx,1);
    save('complaints',arr);
    showToast('Complaint deleted');
    renderAdmin();
  }
}

// ---------------- Initial Render ----------------
renderHome();
