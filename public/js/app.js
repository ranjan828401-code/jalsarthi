/* ─── JalSarthi+ App.js ─── */
'use strict';

// ── State ──
let farmer = {};
let currentLang = 'hi';
let weatherData = null;
let synth = window.speechSynthesis;
let recognition = null;

// ── Init ──
document.addEventListener('DOMContentLoaded', () => {
    loadFarmerProfile();
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/js/sw.js').catch(() => { });
    }
    setupNav();
    setupLangToggle();
    setupOnboarding();
    setupMobileMenu();
});

// ── Farmer Profile ──
function loadFarmerProfile() {
    const saved = localStorage.getItem('jalsarthi_profile');
    if (saved) {
        farmer = JSON.parse(saved);
        showApp();
    } else {
        document.getElementById('onboarding-modal').classList.remove('hidden');
    }
}

function showApp() {
    document.getElementById('onboarding-modal').classList.add('hidden');
    document.getElementById('app').classList.remove('hidden');
    currentLang = farmer.lang || 'hi';
    populateFarmerUI();
    loadDashboard();
    loadSchemes();
}

function populateFarmerUI() {
    const name = farmer.name || 'किसान';
    document.getElementById('mini-name').textContent = name;
    document.getElementById('mini-detail').textContent = `${farmer.land || 2} एकड़ • ${getCropHindi(farmer.crop)}`;
    document.getElementById('dash-name').textContent = name;

    // Pre-fill irrigation form with profile
    const irrCrop = document.getElementById('irr-crop');
    if (irrCrop) irrCrop.value = farmer.crop || 'wheat';
    const irrSoil = document.getElementById('irr-soil');
    if (irrSoil) irrSoil.value = farmer.soil || 'loamy';
    const irrLand = document.getElementById('irr-land');
    if (irrLand) irrLand.value = farmer.land || 2;

    // Pre-fill sim
    const simLand = document.getElementById('sim-land');
    if (simLand) simLand.value = farmer.land || 2;
    const simMethod = document.getElementById('sim-method');
    if (simMethod) simMethod.value = farmer.method || 'flood';

    // Lang update
    document.querySelectorAll('.lang-btn, .lang-btn-sm').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.lang === currentLang);
    });
}

function getCropHindi(crop) {
    const map = { wheat: 'गेहूं', rice: 'धान', cotton: 'कपास', sugarcane: 'गन्ना', maize: 'मक्का', tomato: 'टमाटर' };
    return map[crop] || 'फसल';
}

// ── Onboarding ──
function setupOnboarding() {
    document.getElementById('profile-form').addEventListener('submit', (e) => {
        e.preventDefault();
        farmer = {
            name: document.getElementById('f-name').value.trim() || 'किसान',
            state: document.getElementById('f-state').value,
            district: document.getElementById('f-district').value.trim(),
            land: parseFloat(document.getElementById('f-land').value) || 2,
            crop: document.getElementById('f-crop').value,
            soil: document.getElementById('f-soil').value,
            method: document.getElementById('f-method').value,
            lang: document.getElementById('f-lang').value
        };
        localStorage.setItem('jalsarthi_profile', JSON.stringify(farmer));
        showApp();
    });
}

// ── Navigation ──
function setupNav() {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const section = item.dataset.section;
            navigateTo(section);
            // close sidebar on mobile
            document.getElementById('sidebar').classList.remove('open');
            document.getElementById('sidebar-overlay').classList.add('hidden');
        });
    });

    // Weather search
    document.getElementById('weather-search-btn').addEventListener('click', () => {
        const city = document.getElementById('weather-city').value.trim() || 'Lucknow';
        loadWeather(city);
    });
    document.getElementById('weather-city').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') document.getElementById('weather-search-btn').click();
    });

    // Irrigation submit
    document.getElementById('irr-submit-btn').addEventListener('click', loadIrrigation);

    // Sim submit
    document.getElementById('sim-submit-btn').addEventListener('click', loadSim);

    // Scheme filter
    document.getElementById('sch-filter-btn').addEventListener('click', loadSchemes);

    // Chat
    document.getElementById('chat-send-btn').addEventListener('click', sendChat);
    document.getElementById('chat-input').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') sendChat();
    });
    document.getElementById('voice-input-btn').addEventListener('click', startVoiceInput);
}

function navigateTo(section) {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    document.getElementById(`section-${section}`).classList.add('active');
    document.querySelector(`.nav-item[data-section="${section}"]`).classList.add('active');

    // Lazy load section content
    if (section === 'weather' && !weatherData) {
        loadWeather(farmer.district || farmer.state || 'Lucknow');
    }
}

function setupMobileMenu() {
    const hamburger = document.getElementById('hamburger');
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    hamburger.addEventListener('click', () => {
        sidebar.classList.toggle('open');
        overlay.classList.toggle('hidden');
    });
    overlay.addEventListener('click', () => {
        sidebar.classList.remove('open');
        overlay.classList.add('hidden');
    });
}

// ── Language Toggle ──
function setupLangToggle() {
    document.querySelectorAll('.lang-btn, .lang-btn-sm').forEach(btn => {
        btn.addEventListener('click', () => {
            currentLang = btn.dataset.lang;
            document.querySelectorAll('.lang-btn, .lang-btn-sm').forEach(b => {
                b.classList.toggle('active', b.dataset.lang === currentLang);
            });
            farmer.lang = currentLang;
            localStorage.setItem('jalsarthi_profile', JSON.stringify(farmer));
        });
    });
}

// ── DASHBOARD ──
function loadDashboard() {
    // Simulate monthly data
    const land = farmer.land || 2;
    const waterUsed = Math.round(land * 65000 + Math.random() * 20000);
    const waterSaved = Math.round(waterUsed * 0.3);
    const score = Math.round(70 + Math.random() * 20) + '%';

    animateNumber(document.getElementById('dash-water-used'), waterUsed, 'L');
    animateNumber(document.getElementById('dash-water-saved'), waterSaved, 'L');
    document.getElementById('dash-score').textContent = score;
    document.getElementById('crop-water-need').textContent = `अगली सिंचाई: ${Math.round(land * 45000).toLocaleString('hi-IN')} लीटर की जरूरत`;

    // Mini weather widget
    loadDashWeather();
}

async function loadDashWeather() {
    const city = farmer.district || farmer.state || 'Lucknow';
    try {
        const res = await fetch(`/api/weather?city=${encodeURIComponent(city)}`);
        const data = await res.json();
        if (data.success) {
            weatherData = data;
            renderDashWeatherWidget(data);
        }
    } catch {
        document.getElementById('dash-weather-widget').innerHTML = `<div style="color:var(--text-muted);font-size:0.85rem;">🌤 मौसम डेटा उपलब्ध नहीं</div>`;
    }
}

function renderDashWeatherWidget(data) {
    const c = data.current;
    const irr = data.irrigation;
    const iconMap = { '01d': '☀️', '02d': '⛅', '03d': '🌥', '04d': '☁️', '09d': '🌧', '10d': '🌦', '11d': '⛈', '13d': '🌨', '50d': '🌫' };
    const icon = iconMap[c.icon] || '🌤';

    document.getElementById('dash-weather-widget').innerHTML = `
    <h3>🌦 ${c.city} का मौसम</h3>
    <div class="w-widget-main">
      <div class="w-temp-big">${c.temp}°</div>
      <div>
        <div class="w-desc">${icon} ${c.description}</div>
        <div class="w-city">${c.city}, ${farmer.state || ''}</div>
      </div>
    </div>
    <div class="w-stats">
      <div class="w-stat-item">💧 <strong>${c.humidity}%</strong> नमी</div>
      <div class="w-stat-item">🌧 <strong>${c.rainProb}%</strong> बारिश</div>
      <div class="w-stat-item">💨 <strong>${c.windSpeed} km/h</strong></div>
    </div>
    <div style="margin-top:0.8rem;font-size:0.82rem;color:var(--green-200);font-family:var(--font-hindi)">${irr.adviceHindi}</div>
  `;
}

function animateNumber(el, target, suffix = '') {
    if (!el) return;
    let current = 0;
    const step = target / 50;
    const interval = setInterval(() => {
        current += step;
        if (current >= target) {
            current = target;
            clearInterval(interval);
        }
        el.textContent = Math.round(current).toLocaleString('hi-IN') + (suffix ? ' ' + suffix : '');
    }, 20);
}

// ── WEATHER ──
async function loadWeather(city) {
    const content = document.getElementById('weather-content');
    content.innerHTML = `<div class="weather-loading"><div class="spinner"></div><p>मौसम जानकारी लोड हो रही है...</p></div>`;

    try {
        const res = await fetch(`/api/weather?city=${encodeURIComponent(city)}`);
        const data = await res.json();
        if (data.success) {
            weatherData = data;
            renderWeatherPage(data);
        }
    } catch (err) {
        content.innerHTML = `<div class="weather-loading"><p style="color:#f87171">❌ मौसम डेटा लोड नहीं हो सका। पुनः प्रयास करें।</p></div>`;
    }
}

function getWeatherEmoji(icon) {
    const map = { '01d': '☀️', '01n': '🌙', '02d': '⛅', '02n': '☁️', '03d': '🌥', '03n': '🌥', '04d': '☁️', '04n': '☁️', '09d': '🌧', '09n': '🌧', '10d': '🌦', '10n': '🌦', '11d': '⛈', '11n': '⛈', '13d': '🌨', '13n': '🌨', '50d': '🌫', '50n': '🌫' };
    return map[icon] || '🌤';
}

function renderWeatherPage(data) {
    const c = data.current;
    const irr = data.irrigation;
    const fc = data.forecast;
    const icon = getWeatherEmoji(c.icon);
    const advisoryClass = { stop: 'irr-advisory-stop', reduce: 'irr-advisory-reduce', normal: 'irr-advisory-normal', morning: 'irr-advisory-morning' }[irr.urgency] || 'irr-advisory-normal';

    const forecastHtml = fc.map((d, i) => `
    <div class="forecast-day ${i === 0 ? 'today' : ''}">
      <div class="fc-day">${d.day}</div>
      <div class="fc-date">${d.date}</div>
      <div class="fc-icon">${getWeatherEmoji(d.icon)}</div>
      <div class="fc-temp">${d.temp}°C</div>
      <div class="fc-rain">🌧 ${d.rain}%</div>
    </div>
  `).join('');

    document.getElementById('weather-content').innerHTML = `
    <div class="weather-current-card">
      <div>
        <div class="weather-city-name">${c.city} ${farmer.state ? '• ' + farmer.state : ''}</div>
        <div class="weather-desc">${icon} ${c.description}</div>
        <div class="weather-temp-block">
          <div class="temp-main">${c.temp}°C</div>
          <div class="temp-range">↓ ${c.tempMin}° / ↑ ${c.tempMax}°</div>
        </div>
        <div class="weather-stats-row" style="margin-top:1rem">
          <div class="w-stat"><span class="w-stat-val">💧 ${c.humidity}%</span><span class="w-stat-name">आर्द्रता / Humidity</span></div>
          <div class="w-stat"><span class="w-stat-val">🌧 ${c.rainProb}%</span><span class="w-stat-name">बारिश / Rain Chance</span></div>
          <div class="w-stat"><span class="w-stat-val">💨 ${c.windSpeed} km/h</span><span class="w-stat-name">हवा / Wind</span></div>
        </div>
      </div>
      <div class="weather-voice-block">
        <button class="voice-weather-btn" id="voice-weather-btn" onclick="speakWeather()">
          <span class="voice-btn-icon">🎤</span>
          <span class="voice-btn-text">आज का मौसम सुनें</span>
        </button>
        <div style="margin-top:0.5rem;font-size:0.72rem;color:var(--text-muted)">Listen in Hindi</div>
      </div>
    </div>

    <div class="irrigation-advisory-banner ${advisoryClass}">
      <span style="font-size:1.5rem">${irr.urgency === 'stop' ? '🛑' : irr.urgency === 'reduce' ? '⚠️' : irr.urgency === 'morning' ? '🌅' : '✅'}</span>
      <div>
        <strong>${irr.adviceHindi}</strong><br>
        <span style="font-size:0.82rem;opacity:0.8">${irr.advice}</span>
        ${irr.waterSaved > 0 ? `<br><span style="color:var(--green-300);font-size:0.82rem">💧 ${irr.waterSaved.toLocaleString('hi-IN')} लीटर पानी की बचत होगी</span>` : ''}
      </div>
    </div>

    <h3 style="margin-bottom:1rem;font-size:1rem;color:var(--text-secondary)">📅 साप्ताहिक पूर्वानुमान / 7-Day Forecast</h3>
    <div class="forecast-grid">${forecastHtml}</div>
  `;
}

function speakWeather() {
    if (!weatherData) return;
    const btn = document.getElementById('voice-weather-btn');
    if (synth.speaking) { synth.cancel(); btn.classList.remove('speaking'); return; }

    const text = weatherData.voiceText;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'hi-IN';
    utter.rate = 0.9;
    utter.pitch = 1.0;

    // Try to use a Hindi voice
    const voices = synth.getVoices();
    const hindiVoice = voices.find(v => v.lang === 'hi-IN' || v.lang.startsWith('hi'));
    if (hindiVoice) utter.voice = hindiVoice;

    utter.onstart = () => btn.classList.add('speaking');
    utter.onend = () => btn.classList.remove('speaking');
    utter.onerror = () => btn.classList.remove('speaking');

    synth.speak(utter);
}

// ── IRRIGATION ──
async function loadIrrigation() {
    const btn = document.getElementById('irr-submit-btn');
    btn.disabled = true;
    btn.textContent = '⏳ गणना हो रही है...';

    const body = {
        crop: document.getElementById('irr-crop').value,
        soil: document.getElementById('irr-soil').value,
        stage: document.getElementById('irr-stage').value,
        landSize: parseFloat(document.getElementById('irr-land').value) || 1,
        rainProb: weatherData ? weatherData.current.rainProb : 20,
        temp: weatherData ? weatherData.current.temp : 30
    };

    try {
        const res = await fetch('/api/irrigation', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });
        const data = await res.json();
        if (data.success) renderIrrigation(data);
    } catch {
        document.getElementById('irr-result').innerHTML = `<div style="color:#f87171;padding:1rem">❌ सर्वर से कनेक्ट नहीं हो सका</div>`;
    }

    btn.disabled = false;
    btn.textContent = '🌿 सिंचाई सलाह लें';
    document.getElementById('irr-result').classList.remove('hidden');
}

function renderIrrigation(data) {
    const alertHtml = data.alert ? `
    <div class="alert-banner danger">⚠️ <strong>${data.alertHindi || data.alert}</strong></div>
  ` : '';

    document.getElementById('irr-result').innerHTML = `
    ${alertHtml}
    <div class="card-glass">
      <h3 style="margin-bottom:1rem">🌾 ${data.crop.nameHindi} — ${data.stage.label} अवस्था (${data.stage.days} दिन)</h3>
      <div class="irr-result-grid">
        <div class="irr-stat">
          <div class="irr-stat-val">${data.waterRequired.liters.toLocaleString('hi-IN')} L</div>
          <div class="irr-stat-lbl">💧 पानी आवश्यक<br>Water Required</div>
        </div>
        <div class="irr-stat">
          <div class="irr-stat-val">${data.waterRequired.inches} इंच</div>
          <div class="irr-stat-lbl">📏 प्रति एकड़<br>Inches per Acre</div>
        </div>
        <div class="irr-stat">
          <div class="irr-stat-val">${data.bestTimeHindi}</div>
          <div class="irr-stat-lbl">⏰ सर्वश्रेष्ठ समय<br>Best Time</div>
        </div>
      </div>
      <div class="drip-recommendation">
        <span class="drip-icon">💧</span>
        <div>
          <strong style="color:var(--green-200)">${data.dripRecommendation.messageHindi}</strong><br>
          <span style="font-size:0.82rem;color:var(--text-muted)">Drip irrigation saves ${data.dripRecommendation.savingsPercent}% water (${data.dripRecommendation.savingsLiters.toLocaleString()} L)</span>
        </div>
      </div>
      <div style="margin-top:1rem;padding:0.8rem;background:rgba(61,168,84,0.06);border-radius:var(--radius-sm)">
        <button onclick="speakText('${data.voiceText.replace(/'/g, "\\'")}', 'hi-IN')" class="btn-secondary" style="display:flex;align-items:center;gap:0.5rem">
          🎤 सलाह सुनें (Listen in Hindi)
        </button>
      </div>
    </div>
  `;
}

// ── WATER SIMULATOR ──
async function loadSim() {
    const btn = document.getElementById('sim-submit-btn');
    btn.disabled = true;
    btn.textContent = '⏳ गणना हो रही है...';

    const body = {
        duration: parseFloat(document.getElementById('sim-duration').value) || 2,
        pump: document.getElementById('sim-pump').value,
        method: document.getElementById('sim-method').value,
        landSize: parseFloat(document.getElementById('sim-land').value) || 1
    };

    try {
        const res = await fetch('/api/water-calc', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });
        const data = await res.json();
        if (data.success) renderSim(data);
    } catch {
        document.getElementById('sim-result').innerHTML = `<div style="color:#f87171;padding:1rem">❌ सर्वर से कनेक्ट नहीं हो सका</div>`;
    }

    btn.disabled = false;
    btn.textContent = '💧 गणना करें / Calculate';
    document.getElementById('sim-result').classList.remove('hidden');
}

function renderSim(data) {
    const r = data.results;
    const statusColor = { over: 'red', under: 'red', optimal: 'green' }[r.irrigationStatus] || 'green';
    const statusMsg = r.statusMessage[currentLang] || r.statusMessage.hi;
    const methodLabels = { flood: 'बाढ़ सिंचाई', sprinkler: 'स्प्रिंकलर', drip: 'ड्रिप सिंचाई' };

    document.getElementById('sim-result').innerHTML = `
    <div class="card-glass">
      <h3 style="margin-bottom:1rem">💧 ${methodLabels[r.irrigationStatus === 'optimal' ? data.input.method : data.input.method] || ''} — गणना परिणाम</h3>

      <div style="background:rgba(${statusColor === 'red' ? '239,68,68' : '61,168,84'},0.08);border:1px solid rgba(${statusColor === 'red' ? '239,68,68' : '61,168,84'},0.25);border-radius:var(--radius-sm);padding:1rem;margin-bottom:1rem;font-family:var(--font-hindi)">
        ${r.irrigationStatus === 'over' ? '🛑' : r.irrigationStatus === 'under' ? '⚠️' : '✅'} ${statusMsg}
      </div>

      <div class="sim-result-big">
        <div class="sim-big-card ${r.waterSavingVsDrip > 0 ? 'saving-highlight' : ''}">
          <div class="sim-big-num blue">${(r.waterUsed / 1000).toFixed(1)}K <span style="font-size:1.2rem">लीटर</span></div>
          <div class="sim-big-lbl">💧 उपयोग किया पानी / Water Used</div>
          <div style="margin-top:0.5rem;font-size:0.8rem;color:var(--text-muted)">पंप किया: ${(r.waterPumped / 1000).toFixed(1)}K L</div>
        </div>
        <div class="sim-big-card ${r.waterSavingVsDrip > 0 ? 'saving-highlight' : ''}">
          <div class="sim-big-num green">+${(r.waterSavingVsDrip / 1000).toFixed(1)}K <span style="font-size:1.2rem">लीटर</span></div>
          <div class="sim-big-lbl">✅ ड्रिप से बचत / Savings vs Drip</div>
          <div style="margin-top:0.5rem;font-size:0.8rem;color:var(--green-300)">${data.dripComparison.messageHindi}</div>
        </div>
      </div>

      <div class="sim-extra-grid">
        <div class="sim-extra-stat">
          <div class="sim-extra-val" style="color:var(--gold)">${r.energyUsed} kWh</div>
          <div class="sim-extra-lbl">⚡ बिजली उपयोग<br>Energy Used</div>
        </div>
        <div class="sim-extra-stat">
          <div class="sim-extra-val" style="color:#f87171">₹${r.electricityCost}</div>
          <div class="sim-extra-lbl">💸 बिजली लागत<br>Electricity Cost</div>
        </div>
        <div class="sim-extra-stat">
          <div class="sim-extra-val" style="color:var(--sky)">${r.co2Emitted} kg</div>
          <div class="sim-extra-lbl">🌍 CO₂ उत्सर्जन<br>CO₂ Emitted</div>
        </div>
      </div>

      <div style="background:linear-gradient(135deg,rgba(61,168,84,0.06),rgba(61,168,84,0.02));border:1px solid var(--green-700);border-radius:var(--radius-sm);padding:1rem;text-align:center">
        <div style="font-size:1.8rem;font-weight:800;color:var(--green-300)">${r.waterSavingPercent}%</div>
        <div style="font-size:0.88rem;color:var(--text-muted);font-family:var(--font-hindi)">ड्रिप सिंचाई अपनाने से वार्षिक पानी की बचत</div>
        <div style="font-size:0.78rem;color:var(--text-muted);margin-top:0.2rem">Annual water saving potential with drip irrigation</div>
      </div>
    </div>
  `;
}

// ── SCHEMES ──
async function loadSchemes() {
    const state = document.getElementById('sch-state')?.value || '';
    const category = document.getElementById('sch-category')?.value || '';

    try {
        const params = new URLSearchParams();
        if (state) params.set('state', state);
        if (category) params.set('category', category);

        const res = await fetch(`/api/schemes?${params}`);
        const data = await res.json();
        if (data.success) renderSchemes(data.schemes);
    } catch {
        document.getElementById('schemes-list').innerHTML = `<div style="color:#f87171">❌ योजना डेटा लोड नहीं हो सका</div>`;
    }
}

function renderSchemes(schemes) {
    const categoryIcons = { irrigation: '💧', income_support: '💰', solar_energy: '☀️', groundwater: '🌊', employment: '👷' };
    const categoryLabels = { irrigation: 'सिंचाई', income_support: 'आय सहायता', solar_energy: 'सोलर ऊर्जा', groundwater: 'भूजल', employment: 'रोजगार' };

    if (!schemes.length) {
        document.getElementById('schemes-list').innerHTML = `<div style="color:var(--text-muted);text-align:center;padding:2rem">कोई योजना नहीं मिली। फ़िल्टर बदलें।</div>`;
        return;
    }

    document.getElementById('schemes-list').innerHTML = schemes.map(s => `
    <div class="scheme-card">
      <div>
        <div class="scheme-badge">${categoryIcons[s.category] || '📋'} ${categoryLabels[s.category] || s.category}</div>
        <div class="scheme-name">${s.name}</div>
        <div class="scheme-name-hindi">${s.nameHindi}</div>
        <div class="scheme-subsidy">${currentLang === 'hi' ? s.subsidyHindi : s.subsidy}</div>
        <div class="scheme-desc">${currentLang === 'hi' ? s.descriptionHindi : s.description}</div>

        <div class="scheme-docs-title">📋 ${currentLang === 'hi' ? 'आवश्यक दस्तावेज' : 'Required Documents'}:</div>
        <div class="scheme-docs-list">
          ${(currentLang === 'hi' ? s.documentsHindi : s.documents).map(d => `<span class="scheme-doc-chip">${d}</span>`).join('')}
        </div>

        <div style="margin-top:0.8rem;font-size:0.8rem;color:var(--text-muted)">
          📞 ${currentLang === 'hi' ? 'हेल्पलाइन' : 'Helpline'}: <strong style="color:var(--green-300)">${s.helpline}</strong>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;align-items:center;gap:0.5rem;min-width:110px">
        <div style="text-align:center;margin-bottom:0.5rem">
          <div style="font-size:1.1rem;font-weight:700;color:var(--gold)">${currentLang === 'hi' ? s.amountHindi : s.amount}</div>
          <div style="font-size:0.72rem;color:var(--text-muted);margin-top:0.2rem">${currentLang === 'hi' ? 'सब्सिडी राशि' : 'Subsidy Amount'}</div>
        </div>
        <a href="${s.applyLink}" target="_blank" rel="noopener" class="scheme-apply-btn">
          ${currentLang === 'hi' ? 'आवेदन करें' : 'Apply Now'} ↗
        </a>
        <div style="font-size:0.72rem;color:var(--text-muted);text-align:center">${s.deadline}</div>
      </div>
    </div>
  `).join('');
}

// ── CHATBOT ──
async function sendChat() {
    const input = document.getElementById('chat-input');
    const message = input.value.trim();
    if (!message) return;

    input.value = '';
    addChatMsg(message, 'user');

    // Show typing indicator
    const typingId = addTypingIndicator();

    try {
        const res = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message, language: currentLang })
        });
        const data = await res.json();
        removeTypingIndicator(typingId);
        if (data.success) {
            addChatMsg(data.response, 'bot', true);
        }
    } catch {
        removeTypingIndicator(typingId);
        addChatMsg('माफ करें, सर्वर से कनेक्ट नहीं हो सका। कृपया पुनः प्रयास करें।', 'bot');
    }
}

function sendSuggestion(text) {
    document.getElementById('chat-input').value = text;
    sendChat();
}

function addChatMsg(text, role, speak = false) {
    const messages = document.getElementById('chat-messages');
    const div = document.createElement('div');
    div.className = `chat-msg ${role}`;
    div.innerHTML = `
    <div class="chat-avatar">${role === 'bot' ? '🤖' : '🧑‍🌾'}</div>
    <div class="chat-bubble">${text}</div>
  `;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;

    if (speak && role === 'bot') {
        speakText(text, currentLang === 'hi' ? 'hi-IN' : 'en-IN');
    }
}

function addTypingIndicator() {
    const id = 'typing-' + Date.now();
    const messages = document.getElementById('chat-messages');
    const div = document.createElement('div');
    div.id = id;
    div.className = 'chat-msg bot';
    div.innerHTML = `
    <div class="chat-avatar">🤖</div>
    <div class="chat-bubble chat-typing">
      <div class="typing-dot"></div>
      <div class="typing-dot"></div>
      <div class="typing-dot"></div>
    </div>
  `;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
    return id;
}

function removeTypingIndicator(id) {
    document.getElementById(id)?.remove();
}

// ── VOICE INPUT (Speech-to-Text) ──
function startVoiceInput() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
        alert('आपका ब्राउज़र वॉइस इनपुट सपोर्ट नहीं करता।\nYour browser does not support voice input.');
        return;
    }

    const btn = document.getElementById('voice-input-btn');
    const status = document.getElementById('voice-status');

    if (recognition && recognition.running) {
        recognition.stop();
        return;
    }

    recognition = new SpeechRecognition();
    recognition.lang = currentLang === 'hi' ? 'hi-IN' : 'en-IN';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.running = true;
    btn.classList.add('listening');
    status.style.display = 'flex';

    recognition.onresult = (e) => {
        const transcript = e.results[0][0].transcript;
        document.getElementById('chat-input').value = transcript;
        sendChat();
    };

    recognition.onend = () => {
        btn.classList.remove('listening');
        status.style.display = 'none';
        recognition.running = false;
    };

    recognition.onerror = () => {
        btn.classList.remove('listening');
        status.style.display = 'none';
        recognition.running = false;
    };

    recognition.start();
}

// ── TEXT-TO-SPEECH ──
function speakText(text, lang = 'hi-IN') {
    if (!synth) return;
    synth.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang;
    utter.rate = 0.88;
    utter.pitch = 1.0;

    const voices = synth.getVoices();
    const preferred = voices.find(v => v.lang === lang || v.lang.startsWith(lang.split('-')[0]));
    if (preferred) utter.voice = preferred;

    synth.speak(utter);
}

// Load voices asynchronously
if (synth) {
    synth.addEventListener('voiceschanged', () => { synth.getVoices(); });
}

// Make speakText globally accessible
window.speakText = speakText;
window.sendSuggestion = sendSuggestion;
window.speakWeather = speakWeather;
