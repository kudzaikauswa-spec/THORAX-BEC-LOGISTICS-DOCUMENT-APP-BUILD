// State Management
const state = {
    view: 'dashboard',
    selectedService: null,
    bookingStep: 1,
    cargo: {
        type: '',
        weight: '',
        dimensions: ''
    },
    route: {
        origin: '',
        destination: '',
        distance: 0,
        eta: ''
    },
    documents: []
};

// Data Models
const services = [
    { id: 'clearing', title: 'Clearing & Forwarding', desc: 'Rapid customs clearance and documentation handling.', icon: 'documents-outline' },
    { id: 'regional', title: 'Regional Transport', desc: 'Reliable road freight logic across SADC.', icon: 'map-outline' },
    { id: 'abnormal', title: 'Abnormal Loads', desc: 'Specialized heavy haulage solutions.', icon: 'warning-outline' },
    { id: 'bonded', title: 'Bonded Warehousing', desc: 'Secure storage solutions.', icon: 'cube-outline' },
    { id: 'freight', title: 'International Freight', desc: 'Global sea and air freight coordination.', icon: 'airplane-outline' },
    { id: 'expert', title: 'Talk to an Expert', desc: 'Book a consultation.', icon: 'people-outline', action: 'consult' }
];

// --- SKILLS: AI SIMULATION ---

/* Skill: Logistics-Logic-Reasoner */
function calculateLeadTime(distance) {
    // Mock logic: 50km/h avg speed + 4h border delay per 500km
    const speed = 60;
    const hours = distance / speed;
    const borderDelays = Math.floor(distance / 500) * 4;
    const totalHours = Math.round(hours + borderDelays);
    return `${totalHours} Hours (${Math.ceil(totalHours / 24)} Days)`;
}

/* Skill: Secure-Doc-Handler */
function verifyDocument(file) {
    // Mock validation logic
    const validTypes = ['application/pdf', 'image/jpeg', 'image/png'];
    const isClean = Math.random() > 0.1; // 10% chance of "AI rejection" for demo

    if (!validTypes.includes(file.type)) {
        return { valid: false, reason: 'Invalid file format. Please upload PDF or Image.' };
    }
    if (!isClean) {
        return { valid: false, reason: 'AI Scan detected blur/obscured text. Please retake.' };
    }
    return { valid: true };
}

// --- VIEWS ---

function renderDashboard() {
    const app = document.getElementById('app');

    const serviceCards = services.map((service, index) => `
        <div class="service-card" onclick="selectService('${service.id}')" style="animation: fadeIn 0.4s ease-out ${index * 0.1}s backwards">
            <div class="card-icon"><ion-icon name="${service.icon}"></ion-icon></div>
            <h3>${service.title}</h3>
            <p>${service.desc}</p>
            <div class="card-action"><ion-icon name="arrow-forward-circle" style="font-size: 32px; color: var(--color-safety-amber)"></ion-icon></div>
        </div>
    `).join('');

    app.innerHTML = `
        <header class="hero">
            <h1>Logistics, Simplified.</h1>
            <p>Select a service to begin your high-velocity booking experience.</p>
        </header>
        <div class="service-grid">${serviceCards}</div>
    `;
}

function renderBookingWizard() {
    const app = document.getElementById('app');
    const step = state.bookingStep;

    let stepContent = '';

    if (step === 1) {
        stepContent = `
            <div class="glass-card">
                <h2><ion-icon name="cube-outline"></ion-icon> Cargo Specifications</h2>
                <div class="form-group" style="margin-top: 20px;">
                    <label>Cargo Type</label>
                    <select class="form-input" id="cargoType">
                        <option>General Freight</option>
                        <option>Hazardous Material</option>
                        <option>Perishables</option>
                        <option>Machinery</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Weight (kg)</label>
                    <input type="number" class="form-input" id="cargoWeight" placeholder="e.g. 5000" onchange="updateState('cargo', 'weight', this.value)">
                </div>
                 <div class="form-group">
                    <label>Dimensions (LxWxH m)</label>
                    <input type="text" class="form-input" id="cargoDim" placeholder="e.g. 2x2x2" onchange="updateState('cargo', 'dimensions', this.value)">
                </div>
                <button class="btn-primary" onclick="nextStep()">Next: Route <ion-icon name="arrow-forward-outline"></ion-icon></button>
            </div>
        `;
    } else if (step === 2) {
        stepContent = `
            <div class="glass-card">
                <h2><ion-icon name="map-outline"></ion-icon> Route Planning</h2>
                <div class="ai-badge"><ion-icon name="hardware-chip-outline"></ion-icon> AI Logistics Reasoner Active</div>
                
                <div class="map-placeholder">
                    <!-- Static Map Shim -->
                    <div style="text-align:center">
                        <ion-icon name="map" style="font-size: 64px; margin-bottom: 10px;"></ion-icon>
                        <p>Interactive Map Module</p>
                    </div>
                </div>
                
                <div class="form-group">
                    <label>Origin</label>
                    <input type="text" class="form-input" id="origin" placeholder="Johannesburg, ZA" onchange="calculateRoute()">
                </div>
                <div class="form-group">
                    <label>Destination</label>
                    <input type="text" class="form-input" id="destination" placeholder="Lusaka, ZM" onchange="calculateRoute()">
                </div>
                
                <div id="routeStats" class="hidden" style="margin: 20px 0; padding: 15px; background: rgba(0,0,0,0.3); border-radius: 8px;">
                    <p><strong>Est. Distance:</strong> <span id="distVal">--</span> km</p>
                    <p style="color: var(--color-safety-amber)"><strong>AI Lead Time:</strong> <span id="timeVal">--</span></p>
                </div>

                <div style="display:flex; gap: 10px;">
                    <button class="btn-primary" style="background: var(--color-steel-light)" onclick="prevStep()">Back</button>
                    <button class="btn-primary" onclick="nextStep()">Next: Docs <ion-icon name="arrow-forward-outline"></ion-icon></button>
                </div>
            </div>
        `;
    } else if (step === 3) {
        stepContent = `
            <div class="glass-card">
                <h2><ion-icon name="document-lock-outline"></ion-icon> Secure Document Vault</h2>
                <div class="ai-badge"><ion-icon name="scan-outline"></ion-icon> AI Document Verifier Active</div>

                <div class="upload-zone" id="dropZone" onclick="document.getElementById('fileInput').click()">
                    <ion-icon name="cloud-upload-outline" style="font-size: 48px; color: var(--color-logistics-blue)"></ion-icon>
                    <p>Click or Drag files here to upload</p>
                    <p style="font-size: 0.8rem; color: var(--color-text-muted)">Supports PDF, JPG, PNG</p>
                    <input type="file" id="fileInput" hidden onchange="handleFileUpload(this.files)">
                </div>

                <div id="fileList" style="margin-top: 20px;"></div>

                <div style="display:flex; gap: 10px; margin-top: 30px;">
                    <button class="btn-primary" style="background: var(--color-steel-light)" onclick="prevStep()">Back</button>
                    <button class="btn-primary" style="background: var(--color-safety-amber); color: black;" onclick="submitBooking()">Global Booking <ion-icon name="checkmark-circle-outline"></ion-icon></button>
                </div>
            </div>
        `;
    }

    app.innerHTML = `
        <div class="booking-container">
            <h1 style="margin-bottom: 20px;">New Booking: <span style="color: var(--color-safety-amber)">${state.selectedService.title}</span></h1>
            
            <div class="wizard-progress">
                <div class="step-indicator ${step >= 1 ? 'active' : ''} ${step > 1 ? 'completed' : ''}">1</div>
                <div class="step-indicator ${step >= 2 ? 'active' : ''} ${step > 2 ? 'completed' : ''}">2</div>
                <div class="step-indicator ${step >= 3 ? 'active' : ''} ${step > 3 ? 'completed' : ''}">3</div>
            </div>

            ${stepContent}
        </div>
    `;
}

// --- LOGIC ---

function selectService(serviceId) {
    const service = services.find(s => s.id === serviceId);
    if (service.action === 'consult') {
        alert('Opening Engagement Scheduler... (Demo: Call Scheduled)');
        return;
    }
    state.selectedService = service;
    state.bookingStep = 1;
    state.view = 'booking';
    renderBookingWizard();
}

function nextStep() {
    if (state.bookingStep < 3) {
        state.bookingStep++;
        renderBookingWizard();
    }
}

function prevStep() {
    if (state.bookingStep > 1) {
        state.bookingStep--;
        renderBookingWizard();
    }
}

function updateState(category, field, value) {
    if (category === 'cargo') state.cargo[field] = value;
}

function calculateRoute() {
    const origin = document.getElementById('origin').value;
    const dest = document.getElementById('destination').value;

    if (origin && dest) {
        // Mock distance calculation logic
        const mockDist = Math.floor(Math.random() * 1500) + 500; // 500 - 2000 km
        const time = calculateLeadTime(mockDist);

        document.getElementById('routeStats').classList.remove('hidden');
        document.getElementById('distVal').innerText = mockDist;
        document.getElementById('timeVal').innerText = time;
    }
}

function handleFileUpload(files) {
    const file = files[0];
    if (!file) return;

    // Simulate AI verification delay
    const list = document.getElementById('fileList');
    list.innerHTML = `<p style="color: var(--color-logistics-blue-light)"><ion-icon name="sync-outline" class="spin"></ion-icon> Verifying ${file.name}...</p>`;

    setTimeout(() => {
        const check = verifyDocument(file);
        if (check.valid) {
            list.innerHTML = `
                <div class="file-preview" style="border-left: 4px solid var(--color-safety-amber)">
                    <ion-icon name="document-text-outline" style="font-size: 24px;"></ion-icon>
                    <div>
                        <p>${file.name}</p>
                        <small style="color: #4CAF50">Verified: Valid Shipping Document</small>
                    </div>
                </div>
            `;
            state.documents.push(file);
        } else {
            list.innerHTML = `
                <div class="file-preview" style="border-left: 4px solid red">
                    <ion-icon name="alert-circle-outline" style="font-size: 24px; color: red"></ion-icon>
                    <div>
                        <p>${file.name}</p>
                        <small style="color: red">${check.reason}</small>
                    </div>
                </div>
            `;
        }
    }, 1500);
}

function submitBooking() {
    alert('Booking Confirmed! Dispatching confirmation email...');
    state.bookingStep = 1;
    state.view = 'dashboard';
    renderDashboard();
}

// Initialization
document.addEventListener('DOMContentLoaded', () => {
    console.log('Thorax BEC Logistics - System Online');
    renderDashboard();
});
