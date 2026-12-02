(() => {
  'use strict'

  const STORAGE_KEY = 'pulseroute-demo-v2'
  const app = document.getElementById('app')
  const units = [
    { id: 'AMB-204', driver: 'Morgan Lee', vehicle: 'Ford Transit · 2022', station: 'Central Station · Bay 04', username: 'driver@pulseroute.demo' },
    { id: 'AMB-118', driver: 'Riley Chen', vehicle: 'Mercedes Sprinter · 2021', station: 'North Station · Bay 02', username: 'driver.north@pulseroute.demo' },
    { id: 'AMB-306', driver: 'Sam Rivera', vehicle: 'Ford Transit · 2023', station: 'East Station · Bay 01', username: 'driver.east@pulseroute.demo' },
  ]
  const routes = [
    { id: 'express', name: 'North Expressway', shortName: 'Expressway route', distance: 4.8, baseMinutes: 8, points: [[42, 278], [92, 250], [130, 224], [191, 224], [240, 178], [327, 190]] },
    { id: 'central', name: 'Central Avenue', shortName: 'Central avenue', distance: 5.2, baseMinutes: 11, points: [[42, 278], [83, 242], [143, 254], [191, 224], [248, 218], [327, 190]] },
    { id: 'riverside', name: 'Riverside Road', shortName: 'Riverside road', distance: 6.1, baseMinutes: 14, points: [[48, 282], [95, 309], [154, 304], [174, 266], [244, 260], [327, 190]] },
  ]
  const hospitals = [
    { id: 'HSP-01', name: 'Brookfield General Hospital', manager: 'Alex Carter', username: 'hospital@pulseroute.demo', distance: 2.4, eta: 14, normalBeds: 18, icuBeds: 4, facilities: ['Cardiac', 'Trauma', 'Emergency'], rating: '4.9' },
    { id: 'HSP-02', name: 'St. Catherine Medical Center', manager: 'Priya Shah', username: 'hospital.north@pulseroute.demo', distance: 3.1, eta: 18, normalBeds: 12, icuBeds: 3, facilities: ['Cardiac', 'Neurology', 'Respiratory', 'Emergency'], rating: '4.8' },
    { id: 'HSP-03', name: 'Northside Community Hospital', manager: 'Daniel Kim', username: 'hospital.east@pulseroute.demo', distance: 4.6, eta: 24, normalBeds: 9, icuBeds: 2, facilities: ['Trauma', 'Emergency'], rating: '4.6' },
  ]
  const facilityOptions = ['Emergency', 'Cardiac', 'Trauma', 'Neurology', 'Respiratory', 'General', 'Pediatrics', 'Orthopedics', 'Maternity', 'Burn care']
  const trafficCycle = [
    { express: 'heavy', central: 'low', riverside: 'moderate' },
    { express: 'moderate', central: 'heavy', riverside: 'low' },
    { express: 'low', central: 'moderate', riverside: 'heavy' },
  ]
  const AUTO_EMERGENCY_INTERVAL = 30000
  const HOSPITAL_SIMULATION_MS_PER_MINUTE = 10000
  const defaultRequest = {
    id: 'ER-2408',
    phone: '(555) 014-8820',
    location: '24 Park Lane, Brookfield',
    condition: 'Cardiac emergency',
    ambulance: 'AMB-204',
    status: 'pending',
    progress: 0,
    eta: 8,
    ambulanceEta: 8,
    hospital: '',
    hospitalId: '',
    hospitalDecision: '',
    declinedHospitalIds: [],
    route: 'express',
    routeDistance: 4.8,
    estimatedRouteMinutes: 8,
    hospitalEta: 0,
    vitalsHistory: [],
    patientDetails: null,
    workflowHospitalId: '',
    reportDelivery: '',
    createdAt: Date.now() - 8 * 60 * 1000,
    journeyStartedAt: 0,
    hospitalLegStartedAt: 0,
    completedAt: 0,
    familyNotified: false,
    trafficPoliceRequestLogged: false,
    trafficPoliceRequestLoggedAt: 0,
    trafficPoliceRoute: '',
    events: [{ title: 'Emergency request created', time: '10:42 AM', detail: 'Brookfield Medical' }],
  }
  const defaults = {
    role: '',
    userId: '',
    workflowStage: '',
    request: defaultRequest,
    completedTrips: 3,
    lastTrip: null,
    generationCount: 1,
    hospitalInventory: Object.fromEntries(hospitals.map((hospital) => [hospital.id, {
      normalBeds: hospital.normalBeds,
      icuBeds: hospital.icuBeds,
      facilities: hospital.facilities,
    }])),
    selectedRoute: 'express',
    traffic: { express: 'low', central: 'moderate', riverside: 'heavy' },
    trafficCycleIndex: 0,
  }
  const iconPaths = {
    activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    arrowDown: '<path d="m6 9 6 6 6-6"/>',
    arrowLeft: '<path d="m12 19-7-7 7-7M19 12H5"/>',
    arrowRight: '<path d="M5 12h14m-7-7 7 7-7 7"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    checkCircle: '<circle cx="12" cy="12" r="10"/><path d="m8 12 2.5 2.5L16 9"/>',
    chevronRight: '<path d="m9 18 6-6-6-6"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    close: '<path d="m18 6-12 12M6 6l12 12"/>',
    dashboard: '<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="5" rx="1.5"/><rect x="13" y="10" width="8" height="11" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/>',
    hospital: '<path d="M3 21V7l9-4 9 4v14M9 21v-6h6v6M12 7v6M9 10h6"/>',
    location: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4m7 14 5-5-5-5m5 5H9"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    navigation: '<path d="m3 11 18-8-8 18-2-8z"/><path d="m11 13 4-4"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7l.5 2.8a2 2 0 0 1-.6 1.8L7.7 9.6a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 1.8-.6l2.8.5a2 2 0 0 1 1.7 2Z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    route: '<circle cx="6" cy="19" r="3"/><path d="M9 19h8a4 4 0 0 0 0-8h-2a4 4 0 0 1 0-8h3"/><circle cx="18" cy="3" r="2"/>',
    shield: '<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/>',
    truck: '<path d="M10 17h4V5H2v12h3M14 9h4l4 4v4h-3"/><circle cx="7.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="17.5" r="2.5"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M5 21a7 7 0 0 1 14 0"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM20 8v6M23 11h-6"/>',
    warning: '<path d="m10.3 3.9-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3.1l-8-14a2 2 0 0 0-3.4 0ZM12 9v4M12 17h.01"/>',
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value))
  }

  function normalizeEmergencyCondition(value) {
    const condition = String(value || '')
    if (/cardiac|heart attack/i.test(condition)) return 'Cardiac Emergency'
    if (/accident|trauma/i.test(condition)) return 'Accident'
    if (/breath|respiratory/i.test(condition)) return 'Breathing Difficulty'
    if (/injury/i.test(condition)) return 'Injury'
    if (/stroke/i.test(condition)) return 'Stroke Symptoms'
    return 'Other'
  }

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (!saved) return clone(defaults)
      const parsed = JSON.parse(saved)
      const savedRequest = parsed.request || {}
      const savedPatientDetails = savedRequest.patientDetails
      const patientDetails = savedPatientDetails ? {
        patientLocation: String(savedPatientDetails.patientLocation || savedPatientDetails.pickupLocation || savedRequest.location || ''),
        condition: normalizeEmergencyCondition(savedPatientDetails.condition || savedPatientDetails.reason || savedRequest.condition),
        conditionDescription: String(savedPatientDetails.conditionDescription || '').slice(0, 500),
        estimatedAgeGroup: ['Infant', 'Child', 'Teen', 'Adult', 'Older adult'].includes(savedPatientDetails.estimatedAgeGroup)
          ? savedPatientDetails.estimatedAgeGroup
          : '',
      } : null
      return {
        ...clone(defaults),
        ...parsed,
        workflowStage: ['patient', 'hospitals', 'report', 'acknowledgement'].includes(parsed.workflowStage) ? parsed.workflowStage : '',
        request: {
          ...clone(defaultRequest),
          ...savedRequest,
          patient: '',
          condition: patientDetails?.condition || normalizeEmergencyCondition(savedRequest.condition || defaultRequest.condition),
          vitalsHistory: Array.isArray(savedRequest.vitalsHistory) ? savedRequest.vitalsHistory : [],
          declinedHospitalIds: Array.isArray(savedRequest.declinedHospitalIds)
            ? [...new Set(savedRequest.declinedHospitalIds.filter((id) => hospitals.some((hospital) => hospital.id === id)))]
            : [],
          patientDetails,
        },
        traffic: { ...defaults.traffic, ...(parsed.traffic || {}) },
        hospitalInventory: { ...clone(defaults.hospitalInventory), ...(parsed.hospitalInventory || {}) },
      }
    } catch (error) {
      console.warn('PulseRoute demo data could not be loaded. Starting with sample data.', error)
      return clone(defaults)
    }
  }

  let state = loadState()
  let loginRole = 'hospital'
  let movementTimer = null
  let emergencyTimer = null
  let toastTimer = null
  let mapSequence = 0

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
      return true
    } catch (error) {
      console.error('PulseRoute could not save demo data to local storage.', error)
      showToast('Browser storage is unavailable. Changes may not persist after closing this tab.', 'warning')
      return false
    }
  }

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (character) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[character]))
  }

  function icon(name, size = 18, extraClass = '') {
    return `<svg class="icon ${extraClass}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name] || iconPaths.activity}</svg>`
  }

  function brand() {
    return `<div class="brand"><div class="brand-mark"><img src="./assets/pulseroute-mark.svg" alt="" width="39" height="39"></div><div class="brand-copy"><strong>Pulse<span>Route</span></strong><small>EMERGENCY RESPONSE</small></div></div>`
  }

  function showToast(message, type = 'success') {
    let toast = document.querySelector('.toast-message')
    if (!toast) {
      toast = document.createElement('div')
      toast.className = 'toast-message'
      toast.setAttribute('role', 'status')
      document.body.appendChild(toast)
    }
    toast.innerHTML = `<span>${icon(type === 'warning' ? 'warning' : 'checkCircle', 19)}</span><span>${escapeHtml(message)}</span><button type="button" class="toast-close" aria-label="Dismiss notification" data-action="dismiss-toast">${icon('close', 15)}</button>`
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => toast?.remove(), 3800)
  }

  function saveAndRender(message = '') {
    saveState()
    render()
    if (message) showToast(message)
  }

  function navigate(page) {
    const target = `#${page}`
    if (location.hash === target) render()
    else location.hash = target
  }

  function currentPage() {
    return location.hash.replace(/^#/, '') || (state.role ? 'dashboard' : 'login')
  }

  function timeLabel(timestamp) {
    return new Date(timestamp || Date.now()).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  }

  function dateTimeLabel(timestamp) {
    return new Date(timestamp || Date.now()).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
  }

  function statusLabel(status) {
    const labels = {
      pending: 'Awaiting driver',
      accepted: 'Accepted',
      enroute: 'En route to patient',
      'at-patient': 'Patient reached',
      'hospital-pending': 'Awaiting hospital response',
      'hospital-selected': 'Hospital selected',
      transporting: 'Hospital journey',
      complete: 'Journey complete',
      rejected: 'Declined',
    }
    return labels[status] || 'Awaiting driver'
  }

  function statusTone(status) {
    if (status === 'enroute' || status === 'transporting') return 'en-route'
    if (status === 'at-patient' || status === 'hospital-selected') return 'at-patient'
    if (status === 'hospital-pending') return 'accepted'
    if (status === 'complete') return 'complete'
    if (status === 'rejected') return 'rejected'
    return status === 'accepted' ? 'accepted' : 'pending'
  }

  function badge(status, text = statusLabel(status)) {
    return `<span class="status-badge status-${statusTone(status)}">${escapeHtml(text)}</span>`
  }

  function requestIsActive() {
    return ['pending', 'accepted', 'enroute', 'at-patient', 'hospital-pending', 'hospital-selected', 'transporting'].includes(state.request.status)
  }

  function activeUnitCount() {
    return Math.max(0, units.length - (requestIsActive() ? 1 : 0))
  }

  function assignedUnit() {
    return units.find((unit) => unit.id === state.request.ambulance) || units[0]
  }

  function currentDriver() {
    return units.find((unit) => unit.id === state.userId) || units[0]
  }

  function currentHospital() {
    return hospitals.find((hospital) => hospital.id === state.userId) || hospitals[0]
  }

  function hospitalInventory(hospital) {
    return state.hospitalInventory[hospital.id] || {
      normalBeds: hospital.normalBeds,
      icuBeds: hospital.icuBeds,
      facilities: hospital.facilities,
    }
  }

  function requestIsForCurrentDriver() {
    return state.role !== 'driver' || state.request.ambulance === currentDriver().id
  }

  function requestIsForCurrentHospital() {
    return state.role !== 'hospital' || state.request.hospitalId === currentHospital().id
  }

  function trafficLabel(condition) {
    return ({ low: 'Low', moderate: 'Moderate', heavy: 'Heavy' })[condition] || 'Moderate'
  }

  function trafficTone(condition) {
    return condition === 'low' ? 'good' : condition === 'heavy' ? 'busy' : 'moderate'
  }

  function trafficChip(condition) {
    return `<span class="traffic-chip traffic-${trafficTone(condition)}"><i></i>${trafficLabel(condition)} traffic</span>`
  }

  function routeTime(route) {
    const penalty = { low: 0, moderate: 3, heavy: 9 }[state.traffic[route.id]] ?? 3
    return route.baseMinutes + penalty
  }

  function recommendedRoute() {
    return [...routes].sort((a, b) => routeTime(a) - routeTime(b))[0]
  }

  function addEvent(title, detail = '') {
    const events = state.request.events || []
    events.push({ title, detail, time: timeLabel(Date.now()), timestamp: Date.now() })
    state.request.events = events.slice(-8)
  }

  function unitTag() {
    const unit = currentDriver()
    return `<span class="unit-tag"><span class="unit-live-dot"></span>${escapeHtml(unit.id)} · On duty</span>`
  }

  function pageHeading(eyebrow, title, description, action = '') {
    return `<div class="page-heading"><div><div class="eyebrow page-eyebrow">${eyebrow}</div><h1>${title}</h1><p>${description}</p></div>${action ? `<div class="heading-action">${action}</div>` : ''}</div>`
  }

  function metric(label, value, note, iconName, tone = 'teal') {
    return `<div class="metric-card"><div class="metric-icon metric-${tone}">${icon(iconName, 19)}</div><div class="metric-label">${label}</div><strong>${value}</strong><small>${note}</small></div>`
  }

  function mapPoint(points, progress) {
    const scaled = Math.min(0.98, Math.max(0, progress / 100)) * (points.length - 1)
    const index = Math.floor(scaled)
    const amount = scaled - index
    const start = points[index]
    const end = points[Math.min(index + 1, points.length - 1)]
    return [start[0] + (end[0] - start[0]) * amount, start[1] + (end[1] - start[1]) * amount]
  }

  function mapMarkup({ progress = 0, routeId = state.selectedRoute, transfer = false, distance = '' } = {}) {
    const selected = routes.find((route) => route.id === routeId) || routes[0]
    const points = transfer ? [...selected.points].reverse() : selected.points
    const marker = mapPoint(points, progress)
    const patternId = `map-grid-${++mapSequence}`
    const routeLines = routes.filter((route) => route.id !== selected.id).map((route) =>
      `<polyline points="${route.points.map((point) => point.join(',')).join(' ')}" fill="none" stroke="#c3d1df" stroke-width="3" stroke-dasharray="4 8" stroke-linecap="round"/>`).join('')
    return `<div class="map-canvas" aria-label="Illustrated city map with simulated ambulance movement">
      <svg class="map-art" viewBox="0 0 420 350" role="img" aria-label="${transfer ? 'Simulated route from patient pickup to hospital' : 'Simulated route from ambulance to patient'}">
        <defs><pattern id="${patternId}" width="36" height="36" patternUnits="userSpaceOnUse"><path d="M36 0H0V36" fill="none" stroke="#e9eef4" stroke-width="1"/></pattern></defs>
        <rect width="420" height="350" fill="#f7faff"/><rect width="420" height="350" fill="url(#${patternId})"/>
        <path d="M-20 112C78 125 142 83 230 105s126 11 220-13M-8 165c89-11 138 23 212 11s137-35 235-17M-8 329c88-38 133-48 209-32s140 10 238-18" fill="none" stroke="#fff" stroke-width="15"/>
        <path d="M84-8c8 82 24 126 10 188s-7 108 11 182M206-8c-13 70-12 126 11 188s17 104 5 178M343-8c-20 76-5 134 8 189s-1 116-21 177" fill="none" stroke="#fff" stroke-width="13"/>
        <path d="M-20 112C78 125 142 83 230 105s126 11 220-13M-8 165c89-11 138 23 212 11s137-35 235-17M-8 329c88-38 133-48 209-32s140 10 238-18" fill="none" stroke="#dce5ef" stroke-width="1.5" stroke-dasharray="4 7"/>
        <path d="M84-8c8 82 24 126 10 188s-7 108 11 182M206-8c-13 70-12 126 11 188s17 104 5 178M343-8c-20 76-5 134 8 189s-1 116-21 177" fill="none" stroke="#dce5ef" stroke-width="1.5" stroke-dasharray="4 7"/>
        <path d="M28 34h40v26H28zM121 26h43v27h-43zM265 31h52v29h-52zM28 203h42v27H28zM268 120h38v27h-38zM338 247h50v25h-50zM134 327h43v20h-43z" fill="#edf2f7"/>
        <text x="110" y="146" class="map-label">NORTH PARK</text><text x="276" y="303" class="map-label">RIVERSIDE</text><text x="31" y="94" class="map-label">WEST END</text>
        ${routeLines}
        <polyline points="${points.map((point) => point.join(',')).join(' ')}" fill="none" stroke="#1f4e79" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="42" cy="278" r="13" fill="${transfer ? '#e5f1f8' : '#dceaf5'}"/><circle cx="42" cy="278" r="6" fill="${transfer ? '#4783a5' : '#1f4e79'}" stroke="#fff" stroke-width="2"/>
        ${transfer ? '<path d="M42 274v8M38 278h8" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>' : ''}
        <text x="20" y="310" class="map-place-label">${transfer ? 'HOSPITAL' : 'AMBULANCE'}</text>
        <circle cx="327" cy="190" r="17" fill="${transfer ? '#e9f4f8' : '#fff1ee'}"/><circle cx="327" cy="190" r="9" fill="${transfer ? '#4783a5' : '#e36b5f'}" stroke="#fff" stroke-width="3"/>
        <path d="M327 185v10M322 190h10" stroke="#fff" stroke-width="2" stroke-linecap="round"/><text x="338" y="184" class="map-place-label">${transfer ? 'PATIENT' : 'PICKUP'}</text>
        <g transform="translate(${marker[0]} ${marker[1]})"><circle r="16" fill="#0b2b45" opacity=".14"/><circle r="11" fill="#0b2b45" stroke="#fff" stroke-width="3"/><path d="M-5-3h10v7h-10zM-2-6h5v3h-5zM-3 0h6M0-3v6" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/></g>
      </svg>
      <div class="map-status-pill"><span class="pulse-dot"></span> Simulated GPS</div>
      <div class="map-zoom-controls" aria-label="Map controls"><button type="button" aria-label="Zoom in" data-action="zoom-in">+</button><button type="button" aria-label="Zoom out" data-action="zoom-out">−</button></div>
      <div class="map-compass">N</div><div class="map-distance">${icon('route', 15)} ${distance || `${selected.distance.toFixed(1)} mi`}</div>
    </div>`
  }

  function requestActions(role) {
    if (role !== 'driver') return `<button type="button" class="button button-outline" data-action="nav" data-page="tracking">Open live tracking ${icon('arrowRight', 16)}</button>`
    const request = state.request
    if (!requestIsForCurrentDriver()) return `<span class="assigned-driver-note">Assigned to ${escapeHtml(assignedUnit().driver)} · ${escapeHtml(assignedUnit().id)}</span>`
    if (request.status === 'pending') {
      return `<button type="button" class="button button-primary" data-action="accept">${icon('check', 16)} Accept request</button><button type="button" class="button button-outline-danger" data-action="reject">Decline</button>`
    }
    if (request.status === 'accepted') return `<button type="button" class="button button-primary" data-action="start-navigation">${icon('navigation', 16)} Start navigation</button>`
    if (request.status === 'enroute') return `<button type="button" class="button button-primary" data-action="reached-patient">${icon('check', 16)} Reached patient</button><button type="button" class="button button-outline" data-action="nav" data-page="tracking">View live tracking</button>`
    if (request.status === 'at-patient') return `<button type="button" class="button button-primary" data-action="nav" data-page="hospitals">${icon('hospital', 16)} Start hospital journey</button>`
    if (request.status === 'hospital-pending') return `<span class="assigned-driver-note">Waiting for ${escapeHtml(request.hospital || 'the selected hospital')} to respond.</span>`
    if (request.status === 'hospital-selected') return `<button type="button" class="button button-primary" data-action="start-hospital-journey">${icon('navigation', 16)} Start hospital journey</button>`
    if (request.status === 'transporting') return `<button type="button" class="button button-primary" data-action="complete-journey">${icon('check', 16)} Complete journey</button>`
    if (request.status === 'complete') return `<button type="button" class="button button-secondary" data-action="nav" data-page="summary">View trip summary ${icon('arrowRight', 16)}</button>`
    return `<button type="button" class="button button-secondary" data-action="reopen-request">Reopen demo request</button>`
  }

  function requestSummary(role = state.role, compact = false) {
    const request = state.request
    const progressText = request.status === 'pending' || request.status === 'accepted'
      ? `${request.ambulanceEta ?? request.eta} min`
      : request.status === 'hospital-pending'
        ? 'Awaiting hospital'
      : request.status === 'complete'
        ? 'Arrived'
        : request.eta > 0 ? `${request.eta} min` : 'Arrived'
    const patientDetails = request.patientDetails || {}
    const condition = patientDetails.condition || request.condition
    const location = patientDetails.patientLocation || request.location
    return `<div class="request-card ${compact ? 'request-card-compact' : ''}">
      <div class="request-card-top"><div class="request-id"><span class="request-pulse">${icon('activity', 16)}</span><div><strong>${escapeHtml(request.id)}</strong><small>Emergency request · ${escapeHtml(dateTimeLabel(request.createdAt))}</small></div></div>${badge(request.status)}</div>
      <div class="request-patient"><div class="patient-avatar">${icon('activity', 17)}</div><div><strong>${escapeHtml(condition)}</strong><small>Emergency condition</small></div><span class="urgency-tag"><i></i> Urgent</span></div>
      <div class="request-info-grid">
        <div><span>Patient location</span><strong>${icon('location', 15)}${escapeHtml(location)}</strong></div>
        ${patientDetails.conditionDescription ? `<div><span>Condition description</span><strong>${escapeHtml(patientDetails.conditionDescription)}</strong></div>` : ''}
        ${patientDetails.estimatedAgeGroup ? `<div><span>Estimated age group</span><strong>${escapeHtml(patientDetails.estimatedAgeGroup)}</strong></div>` : ''}
        <div><span>Assigned unit</span><strong>${icon('truck', 15)}${escapeHtml(request.ambulance)}</strong></div>
        <div><span>Estimated ambulance ETA</span><strong>${icon('clock', 15)}${progressText}</strong></div>
      </div>
      <div class="request-actions">${requestActions(role)}</div>
    </div>`
  }

  function vitalsMetric(label, value, unit = '') {
    return `<div class="vitals-metric"><span>${label}</span><strong>${value === null || value === undefined || value === '' ? '—' : escapeHtml(value)}${value === null || value === undefined || value === '' ? '' : `<small>${unit}</small>`}</strong></div>`
  }

  function vitalReading(value) {
    return value === null || value === undefined || value === '' ? '—' : value
  }

  function readVitalsFormData(data) {
    const fields = ['heartRate', 'systolic', 'diastolic', 'spo2', 'respiratoryRate', 'temperature']
    const values = Object.fromEntries(fields.map((field) => [field, String(data.get(field) ?? '').trim()]))
    const note = String(data.get('note') ?? '').trim()
    return { fields, values, note, hasReading: fields.some((field) => values[field] !== ''), hasEntry: fields.some((field) => values[field] !== '') || note !== '' }
  }

  function createVitalsObservation(values, note) {
    return {
      heartRate: values.heartRate === '' ? '' : Number(values.heartRate),
      systolic: values.systolic === '' ? '' : Number(values.systolic),
      diastolic: values.diastolic === '' ? '' : Number(values.diastolic),
      spo2: values.spo2 === '' ? '' : Number(values.spo2),
      respiratoryRate: values.respiratoryRate === '' ? '' : Number(values.respiratoryRate),
      temperature: values.temperature === '' ? '' : Number(values.temperature),
      note,
      recordedAt: Date.now(),
      recordedBy: `${currentDriver().driver} · ${currentDriver().id}`,
    }
  }

  function vitalsHistoryPanel() {
    const history = [...(state.request.vitalsHistory || [])].sort((a, b) => b.recordedAt - a.recordedAt)
    const latest = history[0] || state.request.patientDetails?.vitals || null
    return `<section class="panel vitals-panel vitals-readonly">
      <div class="vitals-panel-heading"><span class="vitals-icon">${icon('activity', 18)}</span><div><span class="section-kicker">PATIENT HANDOFF</span><h2>Patient vitals</h2></div><span class="simulated-tag">DRIVER-RECORDED</span></div>
      ${latest ? `<div class="vitals-record-meta"><span>Latest observation</span><strong>${escapeHtml(dateTimeLabel(latest.recordedAt))}</strong><small>Recorded by ${escapeHtml(latest.recordedBy || state.request.ambulance)}</small></div>
        <div class="vitals-metrics-grid">
          ${vitalsMetric('Heart rate', latest.heartRate, 'bpm')}
          ${vitalsMetric('Blood pressure', latest.systolic && latest.diastolic ? `${latest.systolic}/${latest.diastolic}` : latest.systolic || latest.diastolic, 'mmHg')}
          ${vitalsMetric('Oxygen saturation', latest.spo2, '%')}
          ${vitalsMetric('Respiratory rate', latest.respiratoryRate, '/min')}
          ${vitalsMetric('Temperature', latest.temperature, '°C')}
        </div>
        ${latest.note || latest.observations ? `<div class="vitals-note"><strong>Observation note</strong><p>${escapeHtml(latest.note || latest.observations)}</p></div>` : ''}
        ${history.length > 1 ? `<details class="vitals-history"><summary>Previous observations <span>${history.length - 1}</span></summary><div class="vitals-history-list">${history.slice(1).map((entry) => `<div class="vitals-history-row"><strong>${escapeHtml(dateTimeLabel(entry.recordedAt))}</strong><span>HR ${escapeHtml(vitalReading(entry.heartRate))} bpm</span><span>BP ${escapeHtml(entry.systolic && entry.diastolic ? `${entry.systolic}/${entry.diastolic}` : '—')}</span><span>SpO₂ ${escapeHtml(vitalReading(entry.spo2))}%</span></div>`).join('')}</div></details>` : ''}
      ` : `<div class="vitals-empty"><span>${icon('clock', 19)}</span><div><strong>No patient vitals recorded yet</strong><p>Readings entered by the ambulance driver will appear here for hospital staff.</p></div></div>`}
      <p class="vitals-disclaimer">${icon('shield', 14)} Demonstration record only · confirm clinical observations directly.</p>
    </section>`
  }

  function driverVitalsPanel() {
    const status = state.request.status
    const canRecord = ['at-patient', 'hospital-pending', 'hospital-selected', 'transporting'].includes(status)
    if (status === 'complete') return vitalsHistoryPanel()
    return `<section class="panel vitals-panel">
      <div class="vitals-panel-heading"><span class="vitals-icon">${icon('activity', 18)}</span><div><span class="section-kicker">PATIENT HANDOFF</span><h2>Record patient vitals</h2></div>${state.request.vitalsHistory?.length ? `<span class="vitals-count">${state.request.vitalsHistory.length} saved</span>` : ''}</div>
      ${canRecord ? `<p class="vitals-intro">Enter observed readings for the hospital team. Leave a field blank if it was not measured.</p>
        <form class="vitals-form" id="vitals-form">
          <label class="vitals-field">Heart rate <span>bpm</span><input name="heartRate" type="number" min="1" max="300" step="1" inputmode="numeric" placeholder="—"></label>
          <div class="vitals-bp-field"><span>Blood pressure <small>mmHg</small></span><div><label class="vitals-field"><span class="visually-hidden">Systolic blood pressure</span><input name="systolic" type="number" min="20" max="300" step="1" inputmode="numeric" placeholder="Systolic"></label><b>/</b><label class="vitals-field"><span class="visually-hidden">Diastolic blood pressure</span><input name="diastolic" type="number" min="10" max="200" step="1" inputmode="numeric" placeholder="Diastolic"></label></div></div>
          <label class="vitals-field">Oxygen saturation <span>%</span><input name="spo2" type="number" min="0" max="100" step="1" inputmode="numeric" placeholder="—"></label>
          <label class="vitals-field">Respiratory rate <span>/min</span><input name="respiratoryRate" type="number" min="1" max="100" step="1" inputmode="numeric" placeholder="—"></label>
          <label class="vitals-field">Temperature <span>°C</span><input name="temperature" type="number" min="25" max="45" step="0.1" inputmode="decimal" placeholder="—"></label>
          <label class="vitals-note-field">Observation note <span>Optional</span><textarea name="note" rows="2" maxlength="180" placeholder="Brief factual observation for the receiving team"></textarea></label>
          <p class="form-error vitals-error" id="vitals-error" hidden></p>
          <button type="submit" class="button button-primary vitals-save">${icon('check', 16)} Save vitals for hospital</button>
        </form>
        ${state.request.vitalsHistory?.length ? `<div class="vitals-saved-list"><strong>Saved observations</strong>${state.request.vitalsHistory.slice(-3).reverse().map((entry) => `<span>${escapeHtml(timeLabel(entry.recordedAt))} · HR ${escapeHtml(vitalReading(entry.heartRate))} · SpO₂ ${escapeHtml(vitalReading(entry.spo2))}%</span>`).join('')}</div>` : ''}
        <p class="vitals-disclaimer">${icon('shield', 14)} Local demo only · this prototype does not provide medical advice.</p>
      ` : `<div class="vitals-empty"><span>${icon('clock', 19)}</span><div><strong>Vitals entry opens after patient pickup</strong><p>Once you mark the patient reached, record the observed readings here for the hospital team.</p></div></div>`}
    </section>`
  }

  function fleetRow(unit) {
    const isAssigned = requestIsActive() && state.request.ambulance === unit.id
    const label = isAssigned ? statusLabel(state.request.status) : 'Available'
    const busy = isAssigned
    return `<div class="fleet-row"><span class="fleet-vehicle ${busy ? 'fleet-busy' : ''}">${icon('truck', 17)}</span><span class="fleet-person"><b>${unit.id}</b><small>${unit.driver} · ${unit.station.split(' · ')[0]}</small></span><span class="fleet-state ${busy ? 'fleet-enroute' : 'fleet-available'}"><i></i>${escapeHtml(label)}</span></div>`
  }

  function hospitalDecisionPanel() {
    const request = state.request
    const hospital = currentHospital()
    if (request.status !== 'hospital-pending') {
      return `<section class="panel hospital-inbox-panel"><div class="hospital-inbox-heading"><span class="hospital-context-icon">${icon('hospital', 18)}</span><div><span class="section-kicker">INCOMING TRANSFERS</span><strong>No transfer awaiting your decision</strong><small>Requests addressed to ${escapeHtml(hospital.name)} will appear here.</small></div></div></section>`
    }
    if (request.hospitalId !== hospital.id) {
      return `<section class="panel hospital-inbox-panel"><div class="hospital-inbox-heading"><span class="hospital-context-icon">${icon('clock', 18)}</span><div><span class="section-kicker">INCOMING TRANSFERS</span><strong>Awaiting another facility</strong><small>${escapeHtml(request.hospital || 'Selected hospital')} is reviewing this transfer request.</small></div></div></section>`
    }
    return `<section class="panel hospital-inbox-panel hospital-inbox-pending"><div class="hospital-inbox-heading"><span class="hospital-context-icon">${icon('activity', 18)}</span><div><span class="section-kicker">INCOMING TRANSFER REQUEST</span><strong>${escapeHtml(request.id)} · ${escapeHtml(request.patientDetails?.condition || request.condition)}</strong><small>${escapeHtml(request.ambulance)} · ${escapeHtml(request.patientDetails?.patientLocation || request.location)}</small></div>${badge(request.status)}</div>
      ${hospitalPatientReportSummary()}
      ${vitalsHistoryPanel()}
      <div class="hospital-decision-actions"><button type="button" class="button button-primary" data-action="accept-hospital">${icon('check', 16)} Accept transfer</button><button type="button" class="button button-outline-danger" data-action="deny-hospital">${icon('close', 16)} Deny request</button></div>
      <p class="form-caption">${icon('shield', 14)} Confirm this facility can receive the patient before accepting.</p>
    </section>`
  }

  function hospitalPatientReportSummary() {
    const request = state.request
    const details = request.patientDetails
    if (!details) return ''
    const fields = [
      ['Patient location', details.patientLocation || request.location],
      ['Patient condition', details.condition || request.condition],
      ...(details.conditionDescription ? [['Condition description', details.conditionDescription]] : []),
      ...(details.estimatedAgeGroup ? [['Estimated age group', details.estimatedAgeGroup]] : []),
      ['Estimated ambulance ETA', `${request.ambulanceEta ?? request.eta} min · demonstration estimate`],
      ['Estimated hospital arrival', `${request.hospitalEta || '—'} min · demonstration estimate`],
    ]
    return `<section class="hospital-transfer-report"><div class="hospital-transfer-report-heading"><span class="section-kicker">PATIENT REPORT · LOCAL DEMO</span><strong>${escapeHtml(request.id)} · ${escapeHtml(details.condition || request.condition)}</strong></div><div class="hospital-transfer-report-grid">${fields.map(([label, value]) => `<div><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></div>`).join('')}</div><p>Shared in this browser only · not an external hospital notification.</p></section>`
  }

  function facilityEditor() {
    const hospital = currentHospital()
    const inventory = hospitalInventory(hospital)
    return `<section class="panel facility-editor-panel"><div class="panel-heading"><div><span class="section-kicker">FACILITY PROFILE</span><h2>${escapeHtml(hospital.name)}</h2></div><span class="simulated-tag">DEMO DATA</span></div>
      <p class="facility-editor-intro">Update this demo facility's listed services and available beds. Changes are shared with the hospital recommendations screen in this browser.</p>
      <form class="facility-form" id="facility-form">
        <fieldset class="facility-options"><legend>Facilities available</legend><p>Select the services currently available at your hospital.</p><div>${facilityOptions.map((facility) => `<label class="facility-option"><input type="checkbox" name="facilities" value="${escapeHtml(facility)}" ${inventory.facilities.includes(facility) ? 'checked' : ''}><span>${escapeHtml(facility)}</span></label>`).join('')}</div></fieldset>
        <div class="form-row">
          <label>Normal beds available<input name="normalBeds" type="number" min="0" max="500" step="1" value="${inventory.normalBeds}" required></label>
          <label>ICU beds available<input name="icuBeds" type="number" min="0" max="100" step="1" value="${inventory.icuBeds}" required></label>
        </div>
        <button class="button button-primary" type="submit">${icon('check', 16)} Save facility availability</button>
      </form>
      <p class="vitals-disclaimer">${icon('shield', 14)} Availability is manually maintained demonstration data, not a live hospital feed.</p>
    </section>`
  }

  function facilitiesPage() {
    const hospital = currentHospital()
    const inventory = hospitalInventory(hospital)
    return `${pageHeading('HOSPITAL NETWORK', 'Facility profile', 'Keep your demo hospital services and bed availability up to date.', '<span class="simulated-tag">LOCAL DEMONSTRATION DATA</span>')}
      <div class="facility-page-grid">${facilityEditor()}
        <aside class="panel facility-preview"><span class="section-kicker">CURRENT LISTING</span><h2>${escapeHtml(hospital.name)}</h2><div class="facility-bed-counts"><div><strong>${inventory.normalBeds}</strong><span>Normal beds</span></div><div><strong>${inventory.icuBeds}</strong><span>ICU beds</span></div></div><h3>Available facilities</h3><div class="specialty-chips">${inventory.facilities.map((facility) => `<span>${escapeHtml(facility)}</span>`).join('') || '<span>No facilities listed</span>'}</div><p>Changes are visible to driver recommendations and this browser's demo hospital accounts.</p></aside>
      </div>`
  }

  function hospitalDashboard() {
    const activeCount = requestIsActive() ? '01' : '00'
    const hospital = currentHospital()
    return `${pageHeading('HOSPITAL COMMAND', `Good morning, ${escapeHtml(hospital.manager.split(' ')[0])}`, 'Coordinate incoming care and keep your facility information up to date.')}
      <div class="metrics-grid">
        ${metric('Active emergencies', activeCount, requestIsActive() ? '1 response in progress' : 'No active dispatches', 'activity')}
        ${metric('Available ambulances', String(activeUnitCount()).padStart(2, '0'), 'Ready for dispatch · 3 total', 'truck', 'blue')}
        ${metric('Completed trips', String(state.completedTrips).padStart(2, '0'), 'Today · demonstration data', 'checkCircle', 'orange')}
        ${metric('Network hospitals', String(hospitals.length).padStart(2, '0'), '3 demo facilities', 'hospital', 'purple')}
      </div>
      <div class="dashboard-grid">
        <section class="panel active-response-panel">
          <div class="panel-heading"><div><span class="section-kicker">RESPONSE OVERVIEW</span><h2>Current emergency</h2></div><a href="#requests" class="text-link">View requests ${icon('chevronRight', 16)}</a></div>
          ${requestSummary('hospital')}
          ${requestIsForCurrentHospital() && state.request.hospitalId && state.request.status !== 'hospital-pending' ? `${hospitalPatientReportSummary()}${vitalsHistoryPanel()}` : ''}
          ${hospitalDecisionPanel()}
          <div class="response-map-block"><div class="subpanel-heading"><strong>Response area</strong><span>Brookfield, USA · simulated</span></div>${mapMarkup({ progress: state.request.progress, routeId: state.request.route, transfer: state.request.status === 'transporting' })}<div class="map-footer-note"><span><i class="map-legend-route"></i> Preferred route</span><span><i class="map-legend-dot"></i> Patient pickup</span></div></div>
        </section>
        <aside class="dashboard-right">
          ${facilityEditor()}
          <section class="panel fleet-panel"><div class="panel-heading"><div><span class="section-kicker">FLEET STATUS</span><h2>Ambulance units</h2></div><button class="panel-icon-link" type="button" aria-label="Open requests" data-action="nav" data-page="requests">${icon('arrowRight', 17)}</button></div><div class="fleet-list">${units.map(fleetRow).join('')}</div>${requestIsActive() ? `<div class="fleet-live"><span class="pulse-dot"></span>${escapeHtml(state.request.ambulance)} · ${escapeHtml(statusLabel(state.request.status))} · ETA ${state.request.eta} min</div>` : ''}</section>
        </aside>
      </div>`
  }

  function driverDashboard() {
    const unit = currentDriver()
    const assigned = requestIsForCurrentDriver()
    const activeResponse = assigned && ['accepted', 'enroute', 'at-patient', 'hospital-pending', 'hospital-selected', 'transporting'].includes(state.request.status)
    const statusValue = !assigned ? 'Available' : state.request.status === 'enroute' || state.request.status === 'transporting'
      ? 'En route'
      : state.request.status === 'at-patient' || state.request.status === 'hospital-pending' || state.request.status === 'hospital-selected'
        ? 'At scene'
        : state.request.status === 'complete' || state.request.status === 'rejected'
          ? 'Available' : state.request.status === 'accepted' ? 'Dispatched' : 'Available'
    return `${pageHeading('FIELD OPERATIONS', `Good morning, ${escapeHtml(unit.driver.split(' ')[0])}`, 'Your response desk is ready. Demo emergencies are generated every 30 seconds when the current request is closed.', unitTag())}
      <div class="metrics-grid driver-metrics">
        ${metric('Unit status', statusValue, `Ambulance ${escapeHtml(unit.id)}`, 'truck')}
        ${metric('Open requests', !assigned || state.request.status === 'complete' || state.request.status === 'rejected' ? '00' : '01', assigned && state.request.status === 'pending' ? 'Awaiting your response' : 'Assigned to your unit', 'bell', 'orange')}
        ${metric('Today’s trips', String(state.completedTrips).padStart(2, '0'), 'Completed responses', 'route', 'blue')}
        ${metric('Shift status', 'On duty', 'Central response network', 'clock', 'purple')}
      </div>
      <div class="driver-content-grid">
        <section class="panel driver-request-panel">
          <div class="panel-heading"><div><span class="section-kicker">DISPATCH INBOX</span><h2>Emergency requests</h2></div><span class="inbox-count">${assigned && state.request.status === 'pending' ? '01 NEW' : assigned ? 'CURRENT' : 'ON DUTY'}</span></div>
          ${assigned && state.request.status === 'rejected' ? `<div class="empty-state"><span class="empty-icon">${icon('checkCircle', 25)}</span><h3>No active request</h3><p>This request was declined. A new demonstration dispatch will be generated automatically.</p></div>` : requestSummary('driver')}
          <div class="response-guidance"><span>${icon('shield', 17)}</span><p><strong>Response protocol</strong><br>Confirm patient and pickup details before departure. All location and movement data in this prototype is simulated.</p></div>
        </section>
        <aside class="panel unit-status-panel">
          <div class="panel-heading"><div><span class="section-kicker">YOUR VEHICLE</span><h2>Unit status</h2></div><span class="unit-live-dot"></span></div>
          <div class="vehicle-card"><div class="vehicle-illustration">${icon('truck', 43)}</div><div><span>AMBULANCE UNIT</span><strong>${escapeHtml(unit.id)}</strong><small>${escapeHtml(unit.vehicle)}</small></div></div>
          <div class="unit-detail-row"><span>Driver</span><strong>${escapeHtml(unit.driver)}</strong></div>
          <div class="unit-detail-row"><span>Current status</span>${badge(assigned ? state.request.status === 'pending' || state.request.status === 'accepted' ? 'accepted' : state.request.status : 'accepted', escapeHtml(statusValue))}</div>
          <div class="unit-detail-row"><span>Station</span><strong>${escapeHtml(unit.station)}</strong></div>
          <div class="unit-divider"></div><div class="readiness-title"><span>${icon('checkCircle', 16)}</span>Vehicle readiness</div><div class="readiness-meter"><i></i></div><div class="readiness-foot"><span>Pre-trip inspection complete</span><b>100%</b></div>
          ${activeResponse ? trafficAssistancePanel() : ''}
          <button type="button" class="button button-secondary generate-emergency-button" data-action="generate-emergency">${icon('plus', 16)} Generate emergency</button>
          <a href="#navigation" class="secondary-link">Open navigation ${icon('arrowRight', 16)}</a>
        </aside>
      </div>`
  }

  function trafficAssistancePanel() {
    const request = state.request
    const route = routes.find((item) => item.id === request.trafficPoliceRoute)
      || routes.find((item) => item.id === state.selectedRoute)
      || routes[0]
    const logged = Boolean(request.trafficPoliceRequestLogged)
    return `<div class="traffic-assistance-request"><button class="button ${logged ? 'button-secondary' : 'button-outline'}" type="button" data-action="request-traffic-assistance" ${logged ? 'disabled' : ''}>${icon(logged ? 'checkCircle' : 'bell', 16)} ${logged ? 'Traffic request logged (demo)' : 'Notify nearby traffic police'}</button><p>${logged ? `Local demo request logged for the ${escapeHtml(route.shortName)}. No police were contacted.` : 'Demo only: this logs a traffic-clearance request here; no live police dispatch or notification is connected.'}</p></div>`
  }

  function requestsPage() {
    if (state.role === 'driver') {
      const assigned = requestIsForCurrentDriver()
      return `${pageHeading('RESPONSE MANAGEMENT', 'Emergency requests', 'Review incoming dispatches and manage your current response.', unitTag())}
        <section class="panel requests-page-panel"><div class="panel-heading"><div><span class="section-kicker">ACTIVE QUEUE</span><h2>Current dispatch</h2></div><span class="queue-count"><i></i> ${requestIsActive() ? '1 request' : 'No active request'}</span></div>
          ${assigned && state.request.status === 'rejected' ? `<div class="empty-state"><span class="empty-icon">${icon('checkCircle', 25)}</span><h3>No active request</h3><p>A new demonstration dispatch will be generated automatically.</p></div>` : requestSummary('driver')}
        </section>
        <div class="requests-info-grid">${infoTile('shield', 'Prototype data', 'Records and updates stay in this browser.')}${infoTile('activity', 'Shared request status', 'Driver, tracking and dispatch screens are connected.')}${infoTile('clock', 'Simulated updates', 'GPS movement and arrival estimates are illustrative.')}</div>`
    }
    return `${pageHeading('RESPONSE MANAGEMENT', 'Emergency requests', 'Monitor incoming response requests and update your hospital availability.', `<span class="simulated-tag">${icon('activity', 15)} DEMONSTRATION DATA</span>`)}
      <div class="dashboard-grid requests-layout">
        <section class="panel requests-page-panel"><div class="panel-heading"><div><span class="section-kicker">ACTIVE QUEUE</span><h2>Current dispatch</h2></div><span class="queue-count"><i></i> ${requestIsActive() ? '1 request' : 'No active requests'}</span></div>${requestSummary('hospital')}
          ${requestIsForCurrentHospital() && state.request.hospitalId && state.request.status !== 'hospital-pending' ? vitalsHistoryPanel() : ''}
          ${hospitalDecisionPanel()}
          <div class="request-next-step"><div><strong>Track your assigned ambulance</strong><span>View progress, ETA and route status for this request.</span></div><a class="button button-secondary" href="#tracking">Open live tracking ${icon('arrowRight', 16)}</a></div>
        </section>
        ${facilityEditor()}
      </div>
      <div class="requests-info-grid">${infoTile('shield', 'Local prototype', 'Patient data is stored in this browser only.')}${infoTile('truck', 'Fleet coordination', 'Three demonstration ambulance units are available.')}${infoTile('clock', 'Simulated updates', 'GPS movement and arrival estimates are illustrative.')}</div>`
  }

  function infoTile(iconName, title, text) {
    return `<div class="info-tile"><span>${icon(iconName, 18)}</span><div><strong>${title}</strong><p>${text}</p></div></div>`
  }

  function navigationPage() {
    const selected = routes.find((route) => route.id === state.selectedRoute) || recommendedRoute()
    const best = recommendedRoute()
    const transfer = state.request.status === 'transporting'
    const currentJourney = state.request.status === 'enroute' || transfer
    const activeResponse = ['accepted', 'enroute', 'at-patient', 'hospital-pending', 'hospital-selected', 'transporting'].includes(state.request.status)
    const action = state.request.status === 'accepted'
      ? `<button class="button button-primary" type="button" data-action="start-navigation">${icon('navigation', 17)} Start navigation</button>`
      : `<button class="button button-secondary" type="button" data-action="traffic-update">${icon('activity', 17)} Simulate traffic update</button>`
    return `${pageHeading('SMART NAVIGATION', 'Route intelligence', 'Compare routes and adapt to changing simulated traffic.', action)}
      <div class="navigation-layout">
        <section class="panel navigation-map-panel"><div class="navigation-map-heading"><div><span class="section-kicker">BROOKFIELD RESPONSE AREA</span><h2>${transfer ? escapeHtml(state.request.hospital || 'Hospital destination') : 'Ambulance → patient pickup'}</h2></div><span class="simulated-tag"><span class="pulse-dot"></span> SIMULATED GPS</span></div>
          ${mapMarkup({ progress: currentJourney ? state.request.progress : 0, routeId: state.selectedRoute, transfer, distance: `${selected.distance.toFixed(1)} mi` })}
          <div class="map-key"><span><i class="key-line"></i> Selected route</span><span><i class="key-dot key-start"></i> Ambulance</span><span><i class="key-dot key-end"></i> ${transfer ? 'Hospital' : 'Pickup point'}</span><span class="map-refresh-note">${icon('clock', 14)} Updated just now</span></div>
        </section>
        <aside class="navigation-side">
          <section class="panel route-panel"><div class="panel-heading"><div><span class="section-kicker">AVAILABLE ROUTES</span><h2>Choose your route</h2></div><span class="route-count">3 options</span></div>
            <div class="traffic-overview"><div><span class="traffic-overview-icon">${icon('activity', 17)}</span><span><b>Traffic overview</b><small>Simulated conditions · just now</small></span></div>${trafficChip(state.traffic[state.selectedRoute])}</div>
            <div class="route-list">${routes.map((route) => {
              const isSelected = route.id === state.selectedRoute
              const isBest = route.id === best.id
              return `<button type="button" class="route-option ${isSelected ? 'route-selected' : ''}" data-action="select-route" data-route="${route.id}"><span class="route-radio ${isSelected ? 'route-radio-selected' : ''}"></span><span class="route-option-copy"><b>${escapeHtml(route.shortName)} ${isBest ? '· Recommended' : ''}</b><small>${isBest ? 'Fastest with current traffic' : 'Alternative route'}</small>${trafficChip(state.traffic[route.id])}</span><span class="route-meta"><b>${routeTime(route)} min</b><small>${route.distance.toFixed(1)} mi</small></span></button>`
            }).join('')}</div>
            <div class="route-selected-summary"><span>${icon('checkCircle', 17)}</span><div><b>${selected.id === best.id ? 'Recommended for this response' : 'Selected alternative'}</b><small>${escapeHtml(selected.shortName)} · ${routeTime(selected)} min${selected.id === best.id ? ' · fastest available' : ` · ${routeTime(selected) - routeTime(best)} min slower than recommended`}</small></div></div>
            <button type="button" class="button button-primary navigation-start" data-action="${state.request.status === 'at-patient' ? 'nav' : state.request.status === 'accepted' ? 'start-navigation' : 'nav'}" ${state.request.status === 'at-patient' ? 'data-page="hospitals"' : state.request.status !== 'accepted' ? 'data-page="tracking"' : ''}>${state.request.status === 'at-patient' ? 'Recommend a hospital' : state.request.status === 'accepted' ? 'Start this route' : 'Open live tracking'} ${icon('arrowRight', 17)}</button>
          </section>
          <section class="panel traffic-panel"><div class="panel-heading"><div><span class="section-kicker">TRAFFIC MONITOR</span><h2>Route conditions</h2></div><button type="button" class="refresh-icon" aria-label="Simulate traffic update" data-action="traffic-update">${icon('activity', 16)}</button></div>
            ${routes.map((route) => `<div class="traffic-road"><span>${escapeHtml(route.name)}</span>${trafficChip(state.traffic[route.id])}</div>`).join('')}
            ${state.role === 'driver' && requestIsForCurrentDriver() && activeResponse ? trafficAssistancePanel() : ''}
            <button class="simulate-update" type="button" data-action="traffic-update">Simulate traffic update ${icon('arrowRight', 14)}</button>
          </section>
        </aside>
      </div>
      <div class="navigation-disclaimer">${icon('shield', 16)} Map, traffic, route and arrival information is simulated for this prototype. Not for real-world emergency use.</div>`
  }

  function journeySteps() {
    const request = state.request
    if (request.status === 'transporting' || request.status === 'complete') {
      return [
        { label: 'Dispatch accepted', done: true, detail: 'Confirmed' },
        { label: 'Patient pickup', done: true, detail: 'Patient reached' },
        { label: 'Hospital journey', done: request.status === 'complete' || request.progress > 0, detail: request.status === 'complete' ? 'Complete' : 'Simulated movement in progress' },
        { label: 'Hospital arrival', done: request.status === 'complete', detail: request.status === 'complete' ? 'Transfer complete' : 'Pending' },
      ]
    }
    return [
      { label: 'Dispatch accepted', done: request.status !== 'pending' && request.status !== 'rejected', detail: request.status === 'pending' ? 'Awaiting driver' : 'Confirmed' },
      { label: 'En route to patient', done: ['at-patient', 'hospital-pending', 'hospital-selected', 'transporting', 'complete'].includes(request.status), detail: request.status === 'enroute' ? 'In progress · simulated' : request.status === 'pending' || request.status === 'accepted' ? 'Pending' : 'Complete' },
      { label: 'Patient reached', done: ['at-patient', 'hospital-pending', 'hospital-selected', 'transporting', 'complete'].includes(request.status), detail: ['at-patient', 'hospital-pending', 'hospital-selected', 'transporting', 'complete'].includes(request.status) ? 'Arrival confirmed' : 'Pending' },
    ]
  }

  function trackingAction() {
    const status = state.request.status
    if (state.role === 'hospital' && status === 'hospital-selected') {
      return `<span class="assigned-driver-note">Transfer accepted · awaiting the assigned driver to start the hospital journey.</span>`
    }
    if (status === 'pending') return `<button class="button button-secondary" type="button" data-action="nav" data-page="requests">Review dispatch ${icon('arrowRight', 16)}</button>`
    if (status === 'accepted') return `<button class="button button-primary" type="button" data-action="start-navigation">Start navigation ${icon('arrowRight', 16)}</button>`
    if (status === 'enroute') return `<button class="button button-primary" type="button" data-action="reached-patient">${icon('check', 16)} Reached patient</button>`
    if (status === 'at-patient') return `<button class="button button-primary" type="button" data-action="nav" data-page="hospitals">Choose a suitable hospital ${icon('arrowRight', 16)}</button>`
    if (status === 'hospital-pending') return `<button class="button button-secondary" type="button" disabled>Waiting for hospital acceptance</button>`
    if (status === 'hospital-selected') return `<button class="button button-primary" type="button" data-action="start-hospital-journey">${icon('navigation', 16)} Start hospital journey</button>`
    if (status === 'transporting') return `<button class="button button-primary" type="button" data-action="complete-journey">${icon('check', 16)} Complete journey</button>`
    if (status === 'complete') return `<button class="button button-secondary" type="button" data-action="nav" data-page="summary">View trip summary ${icon('arrowRight', 16)}</button>`
    return `<button class="button button-secondary" type="button" data-action="reopen-request">Reopen demo request</button>`
  }

  function trackingPage() {
    const request = state.request
    const transfer = request.status === 'transporting' || request.status === 'complete'
    const active = request.status === 'enroute' || request.status === 'transporting'
    const activeRouteId = request.status === 'complete' ? request.route : state.selectedRoute
    const route = routes.find((item) => item.id === activeRouteId) || routes[0]
    const progress = active ? request.progress : ['at-patient', 'hospital-pending', 'hospital-selected', 'complete'].includes(request.status) ? 100 : 0
    const steps = journeySteps()
    const events = [...(request.events || [])].reverse()
    return `${pageHeading('LIVE JOURNEY', 'Response tracking', 'Follow simulated ambulance progress and keep the family informed.', '<span class="simulated-tag"><span class="pulse-dot"></span> SIMULATED GPS</span>')}
      <div class="tracking-grid">
        <section class="panel tracking-map-panel">
          <div class="tracking-map-top"><div><span class="section-kicker">${transfer ? 'PATIENT TRANSFER' : 'ACTIVE RESPONSE'}</span><h2>${escapeHtml(request.ambulance)} <span>·</span> ${escapeHtml(transfer ? request.hospital || 'Hospital destination' : request.condition)}</h2><p>${icon('location', 15)} ${escapeHtml(transfer ? request.hospital || 'Selected hospital' : request.patientDetails?.patientLocation || request.location)}</p></div>${badge(request.status)}</div>
          ${mapMarkup({ progress, routeId: state.selectedRoute, transfer, distance: transfer ? `${(hospitals.find((hospital) => hospital.name === request.hospital)?.distance || 2.4).toFixed(1)} mi` : `${route.distance.toFixed(1)} mi` })}
          <div class="tracking-progress"><div class="progress-copy"><span>Journey progress</span><b>${progress}%</b></div><div class="progress-track"><i style="width:${progress}%"></i></div><div class="progress-meta"><span>${transfer ? 'Patient onboard' : 'Central Station'}</span><span>${escapeHtml(transfer ? request.hospital || 'Hospital' : request.location)}</span></div></div>
          <div class="tracking-stats"><div><span>Estimated arrival</span><b>${request.status === 'complete' ? escapeHtml(timeLabel(request.completedAt)) : request.status === 'hospital-pending' ? 'Awaiting hospital' : request.status === 'at-patient' || request.status === 'hospital-selected' ? 'Arrived' : active ? `${request.eta} min` : '—'}</b></div><div><span>Route distance</span><b>${transfer ? `${(hospitals.find((hospital) => hospital.name === request.hospital)?.distance || 2.4).toFixed(1)} mi` : `${route.distance.toFixed(1)} mi`}</b></div><div><span>Assigned unit</span><b>${escapeHtml(request.ambulance)}</b></div></div>
        </section>
        <aside class="tracking-side">
          <section class="panel journey-panel"><div class="panel-heading"><div><span class="section-kicker">JOURNEY STATUS</span><h2>Response timeline</h2></div></div>
            <div class="timeline">${steps.map((step, index) => `<div class="timeline-step ${step.done ? 'step-done' : ''} ${index === 1 && active ? 'step-current' : ''}"><span class="timeline-marker">${step.done ? icon('check', 13) : index + 1}</span><div><b>${escapeHtml(step.label)}</b><small>${escapeHtml(step.detail)}</small></div></div>`).join('')}</div>
            <div class="journey-actions">${trackingAction()}</div>
          </section>
          <section class="panel family-panel"><span class="family-icon">${icon('users', 19)}</span><div class="family-heading"><strong>Patient family updates</strong><p>Share a reassuring status update. No external message is sent.</p></div>
            <div class="family-contact"><span class="family-person-icon">${icon('user', 17)}</span><div><b>Family contact</b><small>${escapeHtml(request.phone)}</small></div><span class="contact-verified">${icon('checkCircle', 15)}</span></div>
            <button type="button" class="button ${request.familyNotified ? 'button-secondary' : 'button-outline'} notify-button" data-action="notify-family">${request.familyNotified ? `${icon('checkCircle', 16)} Update logged` : `${icon('bell', 16)} Send family update`}</button><p class="notification-caption">Demonstration notification · no SMS will be sent</p>
            <div class="family-event-list">${events.map((event) => `<div class="family-event"><i></i><span><b>${escapeHtml(event.title)}</b><small>${escapeHtml(event.time)}${event.detail ? ` · ${escapeHtml(event.detail)}` : ''}</small></span></div>`).join('')}</div>
          </section>
          ${state.role === 'driver' ? driverVitalsPanel() : requestIsForCurrentHospital() && request.hospitalId ? vitalsHistoryPanel() : ''}
        </aside>
      </div>`
  }

  function conditionRequirements(condition) {
    let requirements
    if (/cardiac|heart attack/i.test(condition)) requirements = { facilities: ['Emergency', 'Cardiac'], bedType: 'icu' }
    else if (/trauma|accident|injury/i.test(condition)) requirements = { facilities: ['Emergency', 'Trauma'], bedType: 'icu' }
    else if (/stroke/i.test(condition)) requirements = { facilities: ['Emergency', 'Neurology'], bedType: 'icu' }
    else if (/respiratory|breathing/i.test(condition)) requirements = { facilities: ['Emergency', 'Respiratory'], bedType: 'icu' }
    else if (/unconscious/i.test(condition)) requirements = { facilities: ['Emergency'], bedType: 'icu' }
    else requirements = { facilities: ['Emergency'], bedType: 'normal' }
    return requirements
  }

  function hospitalConditionFit(hospital, condition) {
    const inventory = hospitalInventory(hospital)
    const requirements = conditionRequirements(condition)
    const missingFacilities = requirements.facilities.filter((facility) => !inventory.facilities.includes(facility))
    const bedCount = requirements.bedType === 'icu' ? inventory.icuBeds : inventory.normalBeds
    return {
      requirements,
      missingFacilities,
      bedCount,
      eligible: missingFacilities.length === 0 && bedCount > 0,
    }
  }

  function hospitalRecommendations() {
    const request = state.request
    const canChoose = request.status === 'at-patient'
    const patientReached = ['at-patient', 'hospital-pending', 'hospital-selected', 'transporting', 'complete'].includes(request.status)
    const requirements = conditionRequirements(request.condition)
    const ordered = hospitals.map((hospital) => ({
      hospital,
      fit: hospitalConditionFit(hospital, request.condition),
    })).sort((a, b) => {
      return Number(b.fit.eligible) - Number(a.fit.eligible)
        || a.fit.missingFacilities.length - b.fit.missingFacilities.length
        || b.fit.bedCount - a.fit.bedCount
        || a.hospital.distance - b.hospital.distance
    })
    const hasEligibleHospital = ordered.some(({ fit }) => fit.eligible)
    const bedLabel = requirements.bedType === 'icu' ? 'ICU' : 'normal'
    return `${pageHeading('CARE COORDINATION', 'Hospital recommendations', `Facilities ranked by condition-specific services, ${bedLabel} bed availability and distance for ${escapeHtml(request.condition)}.`, '<span class="simulated-tag">SAMPLE NETWORK DATA</span>')}
      <div class="hospital-context"><div class="hospital-context-icon">${icon('activity', 20)}</div><div><strong>${escapeHtml(request.condition)}</strong><span>${patientReached ? 'Patient reached · ' : 'Recommendations unlock after pickup · '}Request ${escapeHtml(request.id)}</span></div>${badge(request.status)}</div>
      ${!canChoose ? `<div class="hospital-gate panel"><div class="hospital-context-icon">${icon('shield', 19)}</div><div><strong>Hospital selection is available after patient pickup.</strong><p>Continue the current response from the driver dashboard or live tracking.</p></div><a class="button button-secondary" href="#tracking">Open live tracking ${icon('arrowRight', 16)}</a></div>` : ''}
      ${request.hospital && request.status === 'hospital-pending' ? `<div class="hospital-context"><div class="hospital-context-icon">${icon('clock', 20)}</div><div><strong>${escapeHtml(request.hospital)} is reviewing the transfer</strong><span>The hospital must accept before the ambulance can start the transfer.</span></div>${badge(request.status)}</div>` : ''}
      ${request.hospital && request.status === 'hospital-selected' ? `<div class="hospital-context"><div class="hospital-context-icon">${icon('checkCircle', 20)}</div><div><strong>${escapeHtml(request.hospital)} accepted the transfer</strong><span>Start the hospital journey from the driver dashboard or live tracking.</span></div>${badge(request.status)}</div>` : ''}
      ${canChoose && !hasEligibleHospital ? `<div class="recommendation-alert"><strong>No suitable hospital currently available.</strong><span>Each option is missing a required facility or ${bedLabel} bed. Hospital inventory is demonstration data; update it in Facility profile.</span></div>` : ''}
      <div class="recommendation-title"><div><span class="section-kicker">NEARBY CARE</span><h2>Recommended facilities</h2></div><span class="recommendation-caption">${icon('location', 15)} Within 6 mi · simulated data</span></div>
      <div class="hospital-cards">${ordered.map(({ hospital, fit }, index) => {
        const selected = request.hospital === hospital.name
        const inventory = hospitalInventory(hospital)
        const totalBeds = inventory.normalBeds + inventory.icuBeds
        const bedStatus = fit.bedCount === 0 ? `No ${bedLabel} beds` : `${fit.bedCount} ${bedLabel} beds available`
        const missing = [...fit.missingFacilities.map((facility) => `missing ${facility}`), ...(fit.bedCount === 0 ? [`no ${bedLabel} beds`] : [])]
        const recommendationText = fit.eligible
          ? `${fit.bedCount} ${bedLabel} beds available for this condition`
          : `Unavailable: ${missing.join(' · ')}`
        const isBestMatch = fit.eligible && !ordered.slice(0, index).some((entry) => entry.fit.eligible)
        return `<article class="hospital-card ${isBestMatch ? 'hospital-best' : ''}"><div class="hospital-card-top"><div class="hospital-emblem">${icon('hospital', 22)}</div><div class="hospital-open ${fit.bedCount === 0 || !fit.eligible ? 'hospital-limited' : ''}"><i></i>${bedStatus}</div></div>${isBestMatch ? `<span class="best-match-label">${icon('checkCircle', 13)} BEST MATCH</span>` : ''}<h3>${escapeHtml(hospital.name)}</h3><div class="hospital-rating"><span>★</span> ${hospital.rating} <span class="rating-divider">·</span> ${fit.eligible ? 'Meets condition requirements' : 'Does not meet all requirements'}</div><div class="hospital-meta-grid"><div>${icon('location', 15)}<span><b>${hospital.distance.toFixed(1)} mi</b><small>from patient</small></span></div><div>${icon('clock', 15)}<span><b>${hospital.eta} min</b><small>estimated drive</small></span></div><div>${icon('activity', 15)}<span><b>${inventory.normalBeds} normal · ${inventory.icuBeds} ICU</b><small>demo beds available</small></span></div></div><div class="hospital-fit ${fit.eligible ? 'fit-eligible' : 'fit-unavailable'}">${escapeHtml(recommendationText)}</div><div class="specialties-label">AVAILABLE FACILITIES</div><div class="specialty-chips">${inventory.facilities.map((facility) => `<span class="${requirements.facilities.includes(facility) ? 'specialty-match' : ''}">${escapeHtml(facility)}</span>`).join('') || '<span>No facilities listed</span>'}</div><button type="button" class="button ${selected ? 'button-secondary' : isBestMatch ? 'button-primary' : 'button-outline'} hospital-select" data-action="select-hospital" data-hospital="${escapeHtml(hospital.name)}" ${canChoose && fit.eligible ? '' : 'disabled'}>${selected ? 'Selected destination' : !canChoose ? 'Available after pickup' : fit.eligible ? 'Request hospital acceptance' : 'Unavailable for condition'} ${icon(selected ? 'check' : 'arrowRight', 16)}</button></article>`
      }).join('')}</div>
      <div class="hospital-note">${icon('shield', 16)} Condition-to-facility and bed matching are simple demonstration rules, not clinical advice. Availability, distance and ETA are sample data.</div>`
  }

  const workflowStages = [
    ['patient', 'Patient details'],
    ['hospitals', 'Hospital selection'],
    ['report', 'Report preview'],
    ['acknowledgement', 'Acknowledgement'],
  ]
  const emergencyConditions = [
    'Accident',
    'Cardiac Emergency',
    'Breathing Difficulty',
    'Injury',
    'Stroke Symptoms',
    'Other',
  ]
  const estimatedAgeGroups = [
    'Infant',
    'Child',
    'Teen',
    'Adult',
    'Older adult',
  ]

  function workflowShell(stage, title, description, content) {
    const activeIndex = workflowStages.findIndex(([id]) => id === stage)
    const previousStages = {
      patient: [],
      hospitals: ['patient'],
      report: ['hospitals'],
      acknowledgement: state.request.hospitalDecision === 'denied' ? ['hospitals'] : [],
    }[stage] || []
    return `<main class="workflow-screen">
      <header class="workflow-header">
        <div class="workflow-header-top"><div class="workflow-brand-wrap"><button type="button" class="workflow-menu-toggle" aria-label="Toggle workflow navigation" aria-expanded="false" aria-controls="workflow-menu" data-action="toggle-workflow-menu">${icon('menu', 20)}</button><div class="workflow-brand">${brand()}</div></div><span class="workflow-request-id">${icon('activity', 15)} ${escapeHtml(state.request.id)} · ${escapeHtml(state.request.ambulance)}</span></div>
        <nav class="workflow-menu" id="workflow-menu" aria-label="Emergency workflow navigation" hidden>${workflowStages.map(([id, label], index) => {
          const current = id === stage
          const canGoBack = previousStages.includes(id)
          return `<button type="button" class="workflow-menu-step ${current ? 'is-current' : ''}" data-action="workflow-menu-stage" data-stage="${id}" ${current || !canGoBack ? 'disabled' : ''}><span>${index + 1}</span>${escapeHtml(label)}${current ? '<small>Current</small>' : !canGoBack ? '<small>Locked</small>' : ''}</button>`
        }).join('')}</nav>
        <div class="workflow-progress" aria-label="Emergency workflow progress">${workflowStages.map(([id, label], index) => `<div class="workflow-progress-step ${index < activeIndex ? 'is-complete' : ''} ${index === activeIndex ? 'is-current' : ''}" ${index === activeIndex ? 'aria-current="step"' : ''}><span>${index < activeIndex ? icon('check', 13) : index + 1}</span><b>${label}</b></div>`).join('')}</div>
      </header>
      <section class="workflow-main">
        <div class="workflow-heading"><div><span class="eyebrow page-eyebrow">EMERGENCY HANDOFF · STEP ${activeIndex + 1} OF ${workflowStages.length}</span><h1>${title}</h1><p>${description}</p></div></div>
        ${content}
        ${state.role === 'driver' && stage !== 'patient' ? driverVitalsPanel() : ''}
      </section>
      <footer class="workflow-footer"><span>PulseRoute · Emergency response coordination</span><span>${icon('shield', 14)} Local demonstration workflow · not a live emergency service</span></footer>
    </main>`
  }

  function patientInformationForm() {
    const request = state.request
    const details = request.patientDetails || {}
    const condition = details.condition || normalizeEmergencyCondition(request.condition)
    const location = details.patientLocation || request.location || ''
    const eta = request.status === 'enroute' ? request.eta : request.ambulanceEta ?? request.eta
    const latestVitals = [...(request.vitalsHistory || [])].sort((a, b) => b.recordedAt - a.recordedAt)[0] || {}
    return workflowShell('patient', 'Patient information', 'Enter the patient’s location and emergency condition. Optionally add an estimated age group, condition description, and observed vitals before submitting.', `
      <form class="workflow-form" id="patient-details-form">
        <section class="workflow-card">
          <div class="workflow-card-heading"><span class="workflow-card-icon">${icon('location', 19)}</span><div><h2>Patient information</h2><p>Enter location and emergency condition, plus optional age group, manually entered condition description, and observed vitals.</p></div></div>
          <div class="workflow-field-grid">
            <label class="workflow-field workflow-field-wide">Patient location
              <input id="patient-location" name="patientLocation" autocomplete="street-address" value="${escapeHtml(location)}" required maxlength="180" placeholder="Enter or paste an address or place">
              <span class="workflow-location-tools"><button type="button" class="button button-outline workflow-maps-button" data-action="open-google-maps">${icon('location', 15)} Search in Google Maps</button><small>Open Maps to find the place, then enter or paste the selected address here.</small></span>
            </label>
            <label class="workflow-field">Patient condition <select name="condition" required>${emergencyConditions.map((option) => `<option value="${escapeHtml(option)}" ${condition === option ? 'selected' : ''}>${escapeHtml(option)}</option>`).join('')}</select></label>
            <label class="workflow-field">Estimated age group <span class="field-unit">Optional</span><select name="estimatedAgeGroup"><option value="" ${!details.estimatedAgeGroup ? 'selected' : ''}>Not provided</option>${estimatedAgeGroups.map((option) => `<option ${details.estimatedAgeGroup === option ? 'selected' : ''}>${escapeHtml(option)}</option>`).join('')}</select></label>
            <label class="workflow-field workflow-field-wide">Patient condition description <span class="field-unit">Optional · entered manually</span><textarea name="conditionDescription" rows="3" maxlength="500" placeholder="Add a brief description of the condition or observed symptoms">${escapeHtml(details.conditionDescription || '')}</textarea></label>
          </div>
          <div class="workflow-vitals-entry">
            <div class="workflow-vitals-entry-heading"><div><h3>Patient vitals</h3><p>Optional · leave readings blank if they were not measured.</p></div></div>
            <div class="workflow-vitals-entry-grid">
              <label class="workflow-field">Heart rate <span class="field-unit">bpm · optional</span><input name="heartRate" type="number" min="1" max="300" step="1" inputmode="numeric" placeholder="—" value="${escapeHtml(latestVitals.heartRate ?? '')}"></label>
              <div class="workflow-vitals-bp"><span>Blood pressure <small>mmHg · optional</small></span><div>
                <label class="workflow-field">Systolic<input name="systolic" type="number" min="20" max="300" step="1" inputmode="numeric" placeholder="—" value="${escapeHtml(latestVitals.systolic ?? '')}"></label>
                <b>/</b>
                <label class="workflow-field">Diastolic<input name="diastolic" type="number" min="10" max="200" step="1" inputmode="numeric" placeholder="—" value="${escapeHtml(latestVitals.diastolic ?? '')}"></label>
              </div></div>
              <label class="workflow-field">Oxygen saturation <span class="field-unit">% · optional</span><input name="spo2" type="number" min="0" max="100" step="1" inputmode="numeric" placeholder="—" value="${escapeHtml(latestVitals.spo2 ?? '')}"></label>
              <label class="workflow-field">Respiratory rate <span class="field-unit">/min · optional</span><input name="respiratoryRate" type="number" min="1" max="100" step="1" inputmode="numeric" placeholder="—" value="${escapeHtml(latestVitals.respiratoryRate ?? '')}"></label>
              <label class="workflow-field">Temperature <span class="field-unit">°C · optional</span><input name="temperature" type="number" min="25" max="45" step="0.1" inputmode="decimal" placeholder="—" value="${escapeHtml(latestVitals.temperature ?? '')}"></label>
              <label class="workflow-field workflow-field-wide">Observation note <span class="field-unit">Optional</span><textarea name="note" rows="2" maxlength="180" placeholder="Brief factual observation for the receiving team">${escapeHtml(latestVitals.note || '')}</textarea></label>
            </div>
            <p class="workflow-form-error" id="patient-vitals-error" hidden></p>
          </div>
        </section>
        <div class="workflow-eta-panel"><span class="workflow-eta-icon">${icon('clock', 19)}</span><div><span>Estimated ambulance arrival (ETA)</span><strong>${eta} min · demonstration estimate</strong></div></div>
        <p class="workflow-data-note">${icon('shield', 14)} This emergency form does not request a name, exact age, date of birth, gender, or contact details.</p>
        <div class="workflow-actions"><span></span><button type="submit" class="button button-primary workflow-primary-action">Submit patient details ${icon('arrowRight', 17)}</button></div>
      </form>`)
  }

  function workflowHospitalEta(hospital) {
    const traffic = state.traffic[state.selectedRoute] || 'moderate'
    const penalty = { low: 0, moderate: 3, heavy: 9 }[traffic]
    return hospital.eta + penalty
  }

  function rankedWorkflowHospitals() {
    const request = state.request
    const requirements = conditionRequirements(request.condition)
    const traffic = state.traffic[state.selectedRoute] || 'moderate'
    return hospitals.map((hospital) => ({
      hospital,
      inventory: hospitalInventory(hospital),
      fit: hospitalConditionFit(hospital, request.condition),
      eta: workflowHospitalEta(hospital),
      traffic,
    })).sort((a, b) => Number(b.fit.eligible) - Number(a.fit.eligible)
      || a.fit.missingFacilities.length - b.fit.missingFacilities.length
      || a.hospital.distance - b.hospital.distance
      || a.eta - b.eta
      || b.fit.bedCount - a.fit.bedCount)
  }

  function workflowHospitalSelection() {
    const request = state.request
    const selected = hospitals.find((hospital) => hospital.id === request.workflowHospitalId)
    const requirements = conditionRequirements(request.condition)
    const ranked = rankedWorkflowHospitals()
    const declinedHospitalIds = request.declinedHospitalIds || []
    const best = ranked.find((entry) => entry.fit.eligible && !declinedHospitalIds.includes(entry.hospital.id))?.hospital
    const hospitalCards = ranked.map(({ hospital, inventory, fit, eta, traffic }, index) => {
      const declined = declinedHospitalIds.includes(hospital.id)
      const isBest = fit.eligible && hospital.id === best?.id
      const chosen = hospital.id === request.workflowHospitalId
      const facilitySummary = inventory.facilities.join(', ') || 'No facilities listed'
      const reason = declined
        ? 'This facility already declined this transfer request.'
        : fit.eligible
        ? `Matches ${request.condition.toLowerCase()} care requirements (${requirements.facilities.join(', ')}). ${isBest ? 'Best overall fit among the demo facilities by service match and distance.' : 'Ranked by service match, demo distance and estimated travel time.'}`
        : `Not currently suitable in the demo listing: ${fit.missingFacilities.length ? `missing ${fit.missingFacilities.join(', ')}` : `no ${requirements.bedType} bed listed`}.`
      const availability = declined
        ? 'Previously declined'
        : fit.eligible
        ? `Demo-listed: ${fit.bedCount} ${requirements.bedType} bed${fit.bedCount === 1 ? '' : 's'}`
        : `Not eligible · ${fit.bedCount} ${requirements.bedType} beds listed`
      return `<article class="workflow-hospital-card ${isBest ? 'workflow-hospital-best' : ''} ${chosen ? 'workflow-hospital-chosen' : ''}">
        <div class="workflow-hospital-card-top"><span class="workflow-hospital-icon">${icon('hospital', 22)}</span><div class="workflow-hospital-labels">${isBest ? '<span class="workflow-best-label">BEST SUITABLE · DEMO RANKING</span>' : ''}<span class="workflow-availability ${fit.eligible && !declined ? '' : 'is-unavailable'}">${escapeHtml(availability)}</span></div></div>
        <h2>${escapeHtml(hospital.name)}</h2>        <div class="workflow-hospital-stats"><div><span>From ambulance</span><strong>${hospital.distance.toFixed(1)} mi</strong></div><div><span>Est. arrival</span><strong>${eta} min</strong></div><div><span>Traffic</span><strong>${trafficLabel(traffic)} · demo</strong></div></div>
        <div class="workflow-hospital-detail"><b>Listed facilities</b><span>${escapeHtml(facilitySummary)}</span></div>
        <p class="workflow-reason">${escapeHtml(reason)}</p>
        <button type="button" class="button ${chosen ? 'button-secondary' : 'button-outline'} workflow-select-hospital" data-action="workflow-select-hospital" data-hospital-id="${escapeHtml(hospital.id)}" ${fit.eligible && !declined ? '' : 'disabled'}>${chosen ? `${icon('check', 16)} Selected hospital` : declined ? 'Previously declined' : 'Select hospital'}</button>
        <span class="visually-hidden">Recommendation rank ${index + 1}</span>
      </article>`
    }).join('')
    const selectedFit = selected ? hospitalConditionFit(selected, request.condition) : null
    const details = request.patientDetails || {}
    return workflowShell('hospitals', 'Recommended hospitals', `Ranked using the selected emergency condition, listed services, and demonstration distance and travel time.`, `
      <div class="workflow-context-strip"><span class="workflow-context-icon">${icon('activity', 18)}</span><div><b>${escapeHtml(details.condition || request.condition)}</b><span>Patient location: ${escapeHtml(details.patientLocation || request.location)}${details.estimatedAgeGroup ? ` · Estimated age group: ${escapeHtml(details.estimatedAgeGroup)}` : ''} · Required services: ${escapeHtml(requirements.facilities.join(', '))}</span>${details.conditionDescription ? `<span>Manually entered description: ${escapeHtml(details.conditionDescription)}</span>` : ''}</div><span class="workflow-demo-label">DEMO NETWORK</span></div>
      <div class="workflow-demo-notice">${icon('warning', 16)} Traffic, distance, travel times, listed facilities and bed counts are demonstration data—not live traffic, verified capacity, or hospital availability.</div>
      <div class="workflow-hospital-grid">${hospitalCards}</div>
      <div class="workflow-actions workflow-hospital-actions"><button type="button" class="button button-outline" data-action="workflow-back-patient">${icon('arrowLeft', 16)} Back to patient details</button><span class="workflow-data-note">No hospital is selected without authorised staff confirmation.</span><button type="button" class="button button-primary workflow-primary-action" data-action="workflow-confirm-hospital" ${selected && selectedFit?.eligible ? '' : 'disabled'}>Confirm ${selected ? escapeHtml(selected.name) : 'hospital'} ${icon('arrowRight', 17)}</button></div>`)
  }

  function workflowReportPreview() {
    const request = state.request
    const details = request.patientDetails
    const selected = hospitals.find((hospital) => hospital.id === request.workflowHospitalId)
    if (!details || !selected) return ''
    const rows = [
      ['Patient location', details.patientLocation],
      ['Patient condition', details.condition],
      ...(details.conditionDescription ? [['Condition description', details.conditionDescription]] : []),
      ...(details.estimatedAgeGroup ? [['Estimated age group', details.estimatedAgeGroup]] : []),
      ['Estimated ambulance arrival', `${request.ambulanceEta ?? request.eta} min · demonstration estimate`],
    ]
    const eta = workflowHospitalEta(selected)
    const reportDelivery = request.reportDelivery === 'local-demo' ? 'Local demo handoff recorded' : 'Not sent'
    return workflowShell('report', 'Review patient report', 'Check the prepared handoff report and confirm the destination before sending it to the selected hospital’s local demo inbox.', `
      <div class="workflow-report-card">
        <div class="workflow-report-heading"><div><span class="section-kicker">EMERGENCY PATIENT REPORT</span><h2>${escapeHtml(details.condition)}</h2><span>${escapeHtml(request.id)} · Prepared ${escapeHtml(dateTimeLabel(Date.now()))}</span></div><span class="workflow-demo-label">PREVIEW</span></div>
        <div class="workflow-report-destination"><span>${icon('hospital', 18)}</span><div><small>CONFIRMED DESTINATION</small><strong>${escapeHtml(selected.name)}</strong></div><span class="workflow-destination-check">${icon('checkCircle', 18)}</span></div>
        <div class="workflow-report-section"><h3>Patient information</h3><div class="workflow-report-grid">${rows.map(([label, value]) => `<div><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></div>`).join('')}</div></div>
        <div class="workflow-report-section workflow-report-last"><h3>Ambulance and destination</h3><div class="workflow-report-grid"><div><span>Ambulance location</span><strong>${escapeHtml(assignedUnit().station)} · simulated</strong></div><div><span>Selected hospital</span><strong>${escapeHtml(selected.name)}</strong></div><div><span>Estimated hospital arrival</span><strong>${eta} min · demonstration estimate</strong></div><div><span>Current local handoff</span><strong>${escapeHtml(reportDelivery)}</strong></div></div></div>
      </div>
      <div class="workflow-demo-notice">${icon('warning', 16)} Sending records this report to the hospital account in this browser only. No external notification or live hospital connection is configured.</div>
      <div class="workflow-actions"><button type="button" class="button button-outline" data-action="workflow-back-hospitals">${icon('arrowLeft', 16)} Back to recommendations</button><button type="button" class="button button-primary workflow-primary-action" data-action="workflow-send-report">${icon('bell', 17)} Send to hospital</button></div>`)
  }

  function workflowConditionUpdateForm() {
    const details = state.request.patientDetails || {}
    return `<details class="workflow-update-details"><summary>Update patient location or condition</summary><form class="workflow-update-form" id="workflow-update-form">
      <div class="workflow-field-grid">
        <label class="workflow-field workflow-field-wide">Patient location<input name="patientLocation" value="${escapeHtml(details.patientLocation || '')}" required maxlength="180"></label>
        <label class="workflow-field">Patient condition<select name="condition" required>${emergencyConditions.map((option) => `<option value="${escapeHtml(option)}" ${details.condition === option ? 'selected' : ''}>${escapeHtml(option)}</option>`).join('')}</select></label>
        <label class="workflow-field">Estimated age group <span class="field-unit">Optional</span><select name="estimatedAgeGroup"><option value="" ${!details.estimatedAgeGroup ? 'selected' : ''}>Not provided</option>${estimatedAgeGroups.map((option) => `<option ${details.estimatedAgeGroup === option ? 'selected' : ''}>${escapeHtml(option)}</option>`).join('')}</select></label>
        <label class="workflow-field workflow-field-wide">Patient condition description <span class="field-unit">Optional · entered manually</span><textarea name="conditionDescription" rows="3" maxlength="500">${escapeHtml(details.conditionDescription || '')}</textarea></label>
      </div><button type="submit" class="button button-secondary">${icon('check', 15)} Save update to local hospital handoff</button></form></details>`
  }

  function workflowAcknowledgement() {
    const request = state.request
    const selected = hospitals.find((hospital) => hospital.id === request.workflowHospitalId)
    const acknowledged = request.status === 'hospital-selected' && request.hospitalDecision === 'accepted'
    const denied = request.hospitalDecision === 'denied'
    const deliveryFailed = request.reportDelivery === 'failed'
    const acknowledgementText = deliveryFailed
      ? 'The report could not be saved to browser storage, so no hospital demo inbox request was created. Retry after resolving the storage issue.'
      : acknowledged
      ? 'Hospital staff acknowledged and accepted this transfer in the local demo.'
      : denied
        ? 'The hospital declined this transfer. Choose another recommendation to continue.'
        : 'No hospital acknowledgement has been received yet. Hospital staff can review the request from their demo account.'
    return workflowShell('acknowledgement', 'Hospital handoff status', 'The selected hospital and delivery status are shown below. This browser-only prototype cannot send external notifications.', `
      <section class="workflow-ack-card">
        <div class="workflow-ack-icon ${acknowledged ? 'is-accepted' : denied ? 'is-failed' : ''}">${icon(acknowledged ? 'checkCircle' : denied ? 'warning' : 'clock', 26)}</div>
        <span class="section-kicker">SELECTED HOSPITAL</span><h2>${escapeHtml(selected?.name || request.hospital || 'No hospital selected')}</h2>
        <div class="workflow-status-list"><div><span>Notification delivery</span><strong class="${deliveryFailed ? 'workflow-status-failed' : 'workflow-status-demo'}">${deliveryFailed ? 'Failed · browser storage unavailable' : `Local demo inbox · ${request.reportDelivery === 'local-demo' ? 'recorded' : 'not recorded'}`}</strong></div><div><span>Hospital acknowledgement</span><strong class="${acknowledged ? 'workflow-status-success' : denied || deliveryFailed ? 'workflow-status-failed' : ''}">${acknowledged ? 'Accepted by hospital staff' : denied ? 'Declined by hospital staff' : deliveryFailed ? 'Not sent' : 'Awaiting hospital staff'}</strong></div></div>
        <p>${escapeHtml(acknowledgementText)}</p>
      </section>
      <div class="workflow-demo-notice">${icon('warning', 16)} Delivery is only to the hospital account stored in this browser. No SMS, email, push notification, or backend hospital integration is connected; acknowledgement requires a hospital demo account.</div>
      ${workflowConditionUpdateForm()}
      <div class="workflow-actions"><div class="workflow-ack-actions">${denied ? `<button type="button" class="button button-outline" data-action="workflow-return-hospitals">${icon('arrowLeft', 16)} Choose another hospital</button>` : !acknowledged ? `<button type="button" class="button button-outline" data-action="workflow-retry-report">${icon('activity', 16)} Retry local demo handoff</button>` : ''}<button type="button" class="button button-primary" data-action="workflow-finish">${acknowledged ? 'Continue to driver dashboard' : 'Return to driver dashboard'} ${icon('arrowRight', 17)}</button></div></div>`)
  }

  function emergencyWorkflowPage() {
    if (state.workflowStage === 'patient') return patientInformationForm()
    if (state.workflowStage === 'hospitals') return workflowHospitalSelection()
    if (state.workflowStage === 'report') return workflowReportPreview()
    if (state.workflowStage === 'acknowledgement') return workflowAcknowledgement()
    return ''
  }

  function tripSummary() {
    const request = state.request.status === 'pending' && state.lastTrip ? state.lastTrip : state.request
    const route = routes.find((item) => item.id === request.route) || routes[0]
    const hospital = hospitals.find((item) => item.name === request.hospital)
    const totalDistance = request.hospital ? route.distance + (hospital?.distance || 2.4) : route.distance
    const actualMinutes = request.completedAt && request.journeyStartedAt
      ? Math.max(1, Math.round((request.completedAt - request.journeyStartedAt) / 60000))
      : null
    const totalEstimate = (request.estimatedRouteMinutes || routeTime(route)) + (request.hospitalEta || hospital?.eta || 0)
    const complete = request.status === 'complete'
    const events = request.events || []
    const eventTime = (keyword, fallback) => events.find((event) => event.title.toLowerCase().includes(keyword))?.time || fallback
    return `${pageHeading('RESPONSE RECORD', 'Trip summary', 'A clear record of the emergency response, from dispatch through hospital handoff.', badge(request.status))}
      <div class="summary-banner"><span class="summary-banner-icon">${icon(complete ? 'checkCircle' : 'activity', 22)}</span><div><strong>${complete ? 'Patient transfer completed' : 'Response summary in progress'}</strong><p>${complete ? `Trip ${escapeHtml(request.id)} completed at ${escapeHtml(timeLabel(request.completedAt))}.` : 'Complete the response to finalize this trip record.'}</p></div>${!complete ? `<a class="button button-secondary" href="#${request.status === 'at-patient' ? 'hospitals' : 'tracking'}">${request.status === 'at-patient' ? 'Choose hospital' : 'Continue response'} ${icon('arrowRight', 16)}</a>` : ''}</div>
      <div class="summary-layout"><section class="panel summary-details">
        <div class="panel-heading"><div><span class="section-kicker">TRIP DETAILS</span><h2>${escapeHtml(request.id)}</h2></div><span class="summary-date">${escapeHtml(dateTimeLabel(request.createdAt))}</span></div>
        <div class="summary-person"><div class="patient-avatar">${icon('activity', 17)}</div><div><strong>${escapeHtml(request.condition)}</strong><small>Emergency condition</small></div>${badge(request.status)}</div>
        <div class="summary-detail-list">${summaryRow('location', 'Starting location', 'Central Station, Brookfield')}${summaryRow('location', 'Patient location', request.patientDetails?.patientLocation || request.location)}${request.patientDetails?.conditionDescription ? summaryRow('activity', 'Condition description', request.patientDetails.conditionDescription) : ''}${request.patientDetails?.estimatedAgeGroup ? summaryRow('user', 'Estimated age group', request.patientDetails.estimatedAgeGroup) : ''}${summaryRow('truck', 'Ambulance ID', request.ambulance)}${summaryRow('route', 'Selected route', `${route.shortName} · ${route.distance.toFixed(1)} mi`)}${summaryRow('hospital', 'Selected hospital', request.hospital || 'Not selected yet')}${summaryRow('clock', 'Estimated journey time', `${totalEstimate} min`)}${summaryRow('clock', 'Actual simulated journey time', complete ? `${actualMinutes || 1} min` : 'In progress')}${summaryRow('checkCircle', 'Journey status', complete ? `Completed · ${timeLabel(request.completedAt)}` : statusLabel(request.status))}</div>
        <div class="summary-distance"><span>${icon('route', 17)} Total journey distance</span><strong>${complete ? `${totalDistance.toFixed(1)} mi` : 'In progress'}</strong></div>
      </section><aside class="summary-side"><section class="panel trip-timeline-panel"><div class="panel-heading"><div><span class="section-kicker">TRIP ACTIVITY</span><h2>Response timeline</h2></div></div><div class="summary-timeline">
        ${summaryTimelineItem('Emergency request created', eventTime('created', 'Demo request'), true)}
        ${summaryTimelineItem('Driver accepted dispatch', eventTime('accepted', 'Awaiting acceptance'), request.status !== 'pending' && request.status !== 'rejected')}
        ${summaryTimelineItem('Patient reached', eventTime('reached', 'Awaiting pickup'), ['at-patient', 'hospital-pending', 'hospital-selected', 'transporting', 'complete'].includes(request.status))}
        ${summaryTimelineItem('Hospital handoff complete', request.completedAt ? timeLabel(request.completedAt) : 'Awaiting transfer', complete, true)}
      </div></section><section class="summary-next panel"><span class="summary-next-icon">${icon('shield', 18)}</span><div><strong>Prototype trip record</strong><p>Times, distances, route information and arrival estimates are simulated for demonstration.</p></div></section><button class="button button-outline print-button" type="button" data-action="print-summary">${icon('activity', 16)} Print / save summary</button></aside></div>`
  }

  function summaryRow(iconName, label, value) {
    return `<div class="summary-row"><span class="summary-row-icon">${icon(iconName, 17)}</span><span class="summary-row-label">${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></div>`
  }

  function summaryTimelineItem(title, time, done, last = false) {
    return `<div class="summary-timeline-item ${done ? 'summary-event-done' : ''} ${last ? 'summary-event-last' : ''}"><span class="summary-event-marker">${done ? icon('check', 12) : '<i></i>'}</span><span><b>${escapeHtml(title)}</b><small>${escapeHtml(time)}</small></span></div>`
  }

  function navigationItems(page) {
    const items = [
      ['dashboard', 'Overview', 'dashboard'],
      ['requests', 'Emergency requests', 'bell'],
      ['navigation', 'Smart navigation', 'navigation'],
      ['tracking', 'Live tracking', 'activity'],
      ['hospitals', 'Hospital network', 'hospital'],
      ['summary', 'Trip summary', 'route'],
      ...(state.role === 'hospital' ? [['facilities', 'Facility profile', 'hospital']] : []),
    ]
    return `<nav class="side-nav" aria-label="Main navigation"><div class="nav-section-label">OPERATIONS</div>${items.map(([id, label, iconName]) => `<a href="#${id}" class="nav-link ${page === id || (page === 'tracking' && id === 'requests') ? 'nav-active' : ''}">${icon(iconName, 19)}<span>${label}</span>${id === 'requests' && requestIsActive() ? '<span class="nav-count">1</span>' : ''}</a>`).join('')}</nav>`
  }

  function appShell(page, content) {
    const isDriver = state.role === 'driver'
    const name = isDriver ? currentDriver().driver : currentHospital().manager
    const roleLabel = isDriver ? 'Ambulance driver' : 'Hospital coordinator'
    const workspace = isDriver ? 'Field Operations' : 'Hospital Command'
    const unitLabel = isDriver ? currentDriver().id : currentHospital().name
    const title = ({
      dashboard: isDriver ? 'Field Operations' : 'Hospital Command',
      requests: 'Emergency requests',
      navigation: 'Smart navigation',
      tracking: 'Live tracking',
      hospitals: 'Hospital network',
      facilities: 'Facility profile',
      summary: 'Trip summary',
    })[page] || 'Operations'
    return `<div class="app-shell">
      <button class="mobile-nav-scrim" type="button" aria-label="Close navigation" data-action="close-sidebar"></button>
      <aside class="sidebar" id="sidebar">
        <div class="sidebar-brand">${brand()}</div>
        <div class="workspace-label">WORKSPACE</div>
        <div class="workspace-switch"><span class="workspace-symbol">${icon(isDriver ? 'truck' : 'hospital', 17)}</span><span><b>${workspace}</b><small>${unitLabel}</small></span>${icon('arrowDown', 15)}</div>
        ${navigationItems(page)}
        <div class="sidebar-bottom">
          <div class="support-card"><span class="support-icon">${icon('shield', 17)}</span><strong>Response network</strong><p>All systems are ready for your next response.</p><span class="network-live"><i></i> Prototype environment</span><button class="reset-sidebar-button" type="button" data-action="reset-demo">Reset demo data</button></div>
          <div class="profile-button"><span class="avatar ${isDriver ? 'avatar-teal' : ''}">${name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('')}</span><span class="profile-copy"><b>${escapeHtml(name)}</b><small>${roleLabel}</small></span><button type="button" class="logout-button" aria-label="Sign out" data-action="logout">${icon('logout', 17)}</button></div>
        </div>
      </aside>
      <div class="main-column">
        <header class="topbar"><button type="button" class="mobile-menu" aria-label="Toggle navigation" aria-expanded="true" aria-controls="sidebar" data-action="open-sidebar">${icon('menu', 20)}</button>
          <div class="topbar-context"><span>Brookfield, USA</span><span class="topbar-separator">/</span><strong>${title}</strong></div>
          <div class="topbar-right"><span class="system-status"><i></i> Demo systems active</span><button class="topbar-bell" type="button" aria-label="View emergency requests" data-action="nav" data-page="requests">${icon('bell', 19)}${requestIsActive() ? '<i></i>' : ''}</button><div class="topbar-avatar">${name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('')}</div></div>
        </header>
        <main class="page-content">${content}</main>
        <footer class="app-footer"><span>PulseRoute <span class="footer-dot">·</span> Emergency response coordination</span><span>Prototype mode <i></i></span></footer>
      </div>
    </div>`
  }

  function loginPage() {
    const accounts = loginRole === 'driver' ? units : hospitals
    return `<main class="login-page">
      <section class="login-story"><div class="login-story-content">${brand()}
        <div class="story-copy"><div class="eyebrow"><span class="eyebrow-dot"></span> EMERGENCY RESPONSE, COORDINATED</div><h1>Every second.<br><span>Every decision.</span></h1><p>One connected view for ambulance teams and the hospitals ready to receive them.</p><div class="story-stats"><div><strong>24/7</strong><span>response coordination</span></div><div><strong>1 view</strong><span>from dispatch to arrival</span></div></div></div>
        <div class="login-quote"><div class="quote-line"></div><span>Built for the moments that matter most.</span></div>
      </div><div class="story-grid" aria-hidden="true"></div><div class="story-orb story-orb-one" aria-hidden="true"></div><div class="story-orb story-orb-two" aria-hidden="true"></div></section>
      <section class="login-panel"><div class="login-panel-inner"><div class="mobile-brand">${brand()}</div>
        <div class="login-heading"><span class="eyebrow light-eyebrow">WELCOME TO PULSEROUTE</span><h2>Sign in to your workspace</h2><p>Select your role to continue to the right dashboard.</p></div>
        <div class="role-picker" role="group" aria-label="Choose account type">
          <button type="button" class="role-choice ${loginRole === 'driver' ? 'is-selected' : ''}" data-action="choose-role" data-role="driver"><span class="role-icon">${icon('truck', 19)}</span><span><strong>Ambulance Driver</strong><small>Field response & navigation</small></span><span class="role-radio">${loginRole === 'driver' ? '<i></i>' : ''}</span></button>
          <button type="button" class="role-choice ${loginRole === 'hospital' ? 'is-selected' : ''}" data-action="choose-role" data-role="hospital"><span class="role-icon">${icon('hospital', 19)}</span><span><strong>Hospital Management</strong><small>Dispatch & patient coordination</small></span><span class="role-radio">${loginRole === 'hospital' ? '<i></i>' : ''}</span></button>
        </div>
        <form class="login-form" id="login-form"><label for="username">Username / work email</label><div class="input-wrap">${icon('user', 18)}<input id="username" name="username" autocomplete="username" value="${loginRole === 'driver' ? 'driver@pulseroute.demo' : 'hospital@pulseroute.demo'}" required></div>
          <div class="password-label"><label for="password">Password</label><span>Demo access</span></div><div class="input-wrap">${icon('shield', 18)}<input id="password" name="password" type="password" autocomplete="current-password" value="pulse123" required></div>
          <p class="form-error login-error" id="login-error" hidden></p><button class="button button-primary login-submit" type="submit">Continue to dashboard ${icon('arrowRight', 18)}</button>
        </form>
        <div class="demo-access"><span class="demo-lock">${icon('shield', 16)}</span><div><strong>Prototype demo access · ${accounts.length} accounts</strong><p>${accounts.map((account) => `<b>${escapeHtml(account.username)}</b> · <span>${escapeHtml(loginRole === 'driver' ? account.driver : account.name)}</span>`).join('<br>')}<br>Password: <b>pulse123</b></p></div></div>
        <p class="login-footnote">For demonstration only · All GPS, traffic and hospital data is simulated.</p>
      </div></section>
    </main>`
  }

  function render() {
    if (!state.role && currentPage() !== 'login') {
      location.hash = '#login'
      return
    }
    if (state.role && currentPage() === 'login') {
      location.hash = '#dashboard'
      return
    }
    const page = currentPage()
    if (page === 'login') {
      app.innerHTML = loginPage()
      return
    }
    const workflowActive = state.role === 'driver'
      && requestIsForCurrentDriver()
      && workflowStages.some(([stage]) => stage === state.workflowStage)
      && ['accepted', 'at-patient', 'hospital-pending', 'hospital-selected'].includes(state.request.status)
    if (workflowActive && page !== 'emergency') {
      location.hash = '#emergency'
      return
    }
    if (page === 'emergency') {
      if (state.role !== 'driver' || !workflowActive) {
        location.hash = '#dashboard'
        return
      }
      app.innerHTML = emergencyWorkflowPage()
      return
    }
    if (page === 'facilities' && state.role !== 'hospital') {
      location.hash = '#dashboard'
      return
    }
    let content
    if (page === 'dashboard') content = state.role === 'driver' ? driverDashboard() : hospitalDashboard()
    else if (page === 'requests') content = requestsPage()
    else if (page === 'navigation') content = navigationPage()
    else if (page === 'tracking') content = trackingPage()
    else if (page === 'hospitals') content = hospitalRecommendations()
    else if (page === 'facilities' && state.role === 'hospital') content = facilitiesPage()
    else if (page === 'summary') content = tripSummary()
    else content = state.role === 'driver' ? driverDashboard() : hospitalDashboard()
    app.innerHTML = appShell(page, content)
  }

  function setRole(role) {
    loginRole = role
    const cards = document.querySelectorAll('.role-choice')
    cards.forEach((card) => {
      const selected = card.dataset.role === role
      card.classList.toggle('is-selected', selected)
      card.querySelector('.role-radio').innerHTML = selected ? '<i></i>' : ''
    })
    const username = document.getElementById('username')
    if (username) username.value = (role === 'driver' ? units : hospitals)[0].username
    const password = document.getElementById('password')
    if (password) password.value = 'pulse123'
    const credentials = document.querySelector('.demo-access p')
    if (credentials) credentials.innerHTML = `${(role === 'driver' ? units : hospitals).map((account) => `<b>${escapeHtml(account.username)}</b> · ${escapeHtml(role === 'driver' ? account.driver : account.name)}`).join('<br>')}<br>Password: <b>pulse123</b>`
  }

  function logIn(form) {
    const data = new FormData(form)
    const username = String(data.get('username') || '').trim().toLowerCase()
    const password = String(data.get('password') || '')
    const accounts = loginRole === 'driver' ? units : hospitals
    const account = accounts.find((item) => item.username === username)
    const error = document.getElementById('login-error')
    if (!account || password !== 'pulse123') {
      error.textContent = 'Those details do not match the demo credentials shown below.'
      error.hidden = false
      return
    }
    state.role = loginRole
    state.userId = account.id
    saveState()
    location.hash = '#dashboard'
    showToast(`Welcome, ${loginRole === 'driver' ? account.driver : account.manager}.`)
  }

  function submitPatientDetails(form) {
    if (state.role !== 'driver' || !requestIsForCurrentDriver() || state.workflowStage !== 'patient') {
      showToast('Patient details can only be submitted during the assigned emergency workflow.', 'warning')
      return
    }
    const data = new FormData(form)
    const patientLocation = String(data.get('patientLocation') || '').trim()
    const condition = String(data.get('condition') || '')
    const estimatedAgeGroup = String(data.get('estimatedAgeGroup') || '')
    const conditionDescription = String(data.get('conditionDescription') || '').trim()
    const vitals = readVitalsFormData(data)
    if (!patientLocation || !emergencyConditions.includes(condition)
      || (estimatedAgeGroup && !estimatedAgeGroups.includes(estimatedAgeGroup))
      || conditionDescription.length > 500) {
      showToast('Enter a patient location and choose a valid emergency condition.', 'warning')
      return
    }
    if ((vitals.values.systolic === '') !== (vitals.values.diastolic === '')) {
      const error = document.getElementById('patient-vitals-error')
      error.textContent = 'Enter both systolic and diastolic values for blood pressure, or leave both blank.'
      error.hidden = false
      return
    }
    if (vitals.hasEntry) {
      const observation = createVitalsObservation(vitals.values, vitals.note)
      const latestObservation = [...(state.request.vitalsHistory || [])].sort((a, b) => b.recordedAt - a.recordedAt)[0]
      const unchanged = latestObservation && [...vitals.fields, 'note'].every((field) => String(latestObservation[field] ?? '') === String(observation[field] ?? ''))
      if (!unchanged) {
        state.request.vitalsHistory = [...(state.request.vitalsHistory || []), observation]
        addEvent('Patient vitals recorded', `Shared with ${state.request.hospital || 'receiving hospital'} · demonstration record`)
      }
    }
    state.request.patientDetails = {
      patientLocation,
      condition,
      conditionDescription,
      estimatedAgeGroup,
      submittedAt: Date.now(),
    }
    state.request.patient = ''
    state.request.condition = condition
    state.request.location = patientLocation
    state.request.workflowHospitalId = ''
    state.request.reportDelivery = ''
    state.workflowStage = 'hospitals'
    addEvent('Patient details submitted', `${state.request.condition} · local demo record`)
    saveState()
    render()
    window.scrollTo(0, 0)
  }

  function toggleWorkflowMenu(forceOpen) {
    const menu = document.getElementById('workflow-menu')
    const button = document.querySelector('.workflow-menu-toggle')
    if (!menu || !button) return
    const open = typeof forceOpen === 'boolean' ? forceOpen : menu.hidden
    menu.hidden = !open
    button.setAttribute('aria-expanded', String(open))
  }

  function selectWorkflowHospital(hospitalId) {
    if (state.role !== 'driver' || state.workflowStage !== 'hospitals') return
    const hospital = hospitals.find((item) => item.id === hospitalId)
    if (!hospital || !hospitalConditionFit(hospital, state.request.condition).eligible) {
      showToast('This facility does not meet the listed demo requirements for this emergency.', 'warning')
      return
    }
    state.request.workflowHospitalId = hospital.id
    saveState()
    render()
  }

  function confirmWorkflowHospital() {
    const hospital = hospitals.find((item) => item.id === state.request.workflowHospitalId)
    if (state.role !== 'driver' || state.workflowStage !== 'hospitals' || !state.request.patientDetails || !hospital || !hospitalConditionFit(hospital, state.request.condition).eligible) {
      showToast('Select an eligible hospital and confirm it before preparing the report.', 'warning')
      return
    }
    state.request.hospital = hospital.name
    state.request.hospitalId = hospital.id
    state.request.hospitalEta = workflowHospitalEta(hospital)
    state.request.hospitalDecision = ''
    state.request.reportDelivery = ''
    state.workflowStage = 'report'
    saveState()
    render()
    window.scrollTo(0, 0)
  }

  function sendWorkflowReport(retry = false) {
    const request = state.request
    const hospital = hospitals.find((item) => item.id === request.workflowHospitalId)
    if (state.role !== 'driver'
      || (retry ? state.workflowStage !== 'acknowledgement' : state.workflowStage !== 'report')
      || (retry && request.status !== 'hospital-pending' && request.reportDelivery !== 'failed')
      || !request.patientDetails
      || !hospital
      || !hospitalConditionFit(hospital, request.condition).eligible) {
      showToast('The emergency report is incomplete or has no confirmed eligible hospital.', 'warning')
      return
    }
    const previousStatus = request.status
    const previousDecision = request.hospitalDecision
    request.hospital = hospital.name
    request.hospitalId = hospital.id
    request.hospitalEta = workflowHospitalEta(hospital)
    request.hospitalDecision = 'pending'
    request.reportDelivery = 'local-demo'
    request.status = 'hospital-pending'
    addEvent(retry ? 'Local demo handoff retried' : 'Patient report sent to local demo inbox', `${hospital.name} · no external notification`)
    state.workflowStage = 'acknowledgement'
    if (!saveState()) {
      request.status = previousStatus
      request.hospitalDecision = previousDecision
      request.reportDelivery = 'failed'
      render()
      window.scrollTo(0, 0)
      showToast('Local handoff could not be saved to browser storage. Check storage and retry.', 'warning')
      return
    }
    render()
    window.scrollTo(0, 0)
    showToast(retry ? 'Local demo handoff recorded again. No external notification was sent.' : `Report recorded in ${hospital.name}'s local demo inbox. No external notification was sent.`)
  }

  function saveWorkflowConditionUpdate(form) {
    if (state.role !== 'driver' || state.workflowStage !== 'acknowledgement' || !state.request.patientDetails) return
    const data = new FormData(form)
    const patientLocation = String(data.get('patientLocation') || '').trim()
    const condition = String(data.get('condition') || '')
    const estimatedAgeGroup = String(data.get('estimatedAgeGroup') || '')
    const conditionDescription = String(data.get('conditionDescription') || '').trim()
    if (!patientLocation || !emergencyConditions.includes(condition)
      || (estimatedAgeGroup && !estimatedAgeGroups.includes(estimatedAgeGroup))
      || conditionDescription.length > 500) {
      showToast('Enter a patient location and choose a valid emergency condition.', 'warning')
      return
    }
    state.request.patientDetails = {
      patientLocation,
      condition,
      conditionDescription,
      estimatedAgeGroup,
      submittedAt: state.request.patientDetails.submittedAt,
      updatedAt: Date.now(),
    }
    state.request.condition = condition
    state.request.location = patientLocation
    addEvent('Updated patient information shared to local hospital handoff', `${condition} · ${patientLocation}`)
    if (!saveState()) {
      render()
      return
    }
    render()
    showToast('Patient information update saved to the local hospital handoff. No external message was sent.')
  }

  function acceptRequest() {
    if (state.role !== 'driver' || !requestIsForCurrentDriver() || state.request.status !== 'pending') return
    state.request.status = 'accepted'
    state.workflowStage = 'patient'
    addEvent('Driver accepted dispatch', assignedUnit().driver)
    saveState()
    navigate('emergency')
    showToast('Emergency request accepted. Enter patient details to continue.')
  }

  function rejectRequest() {
    if (state.role !== 'driver' || !requestIsForCurrentDriver() || state.request.status !== 'pending') return
    state.request.status = 'rejected'
    addEvent('Driver declined dispatch', 'Hospital can reassign the response')
    saveAndRender('Dispatch declined. A new demo emergency will be generated automatically.')
  }

  function reopenRequest() {
    state.request.status = 'pending'
    state.request.progress = 0
    state.request.eta = 8
    state.request.ambulanceEta = 8
    addEvent('Demo request reopened')
    saveAndRender('The sample request is back in the driver inbox.')
  }

  function startMovement() {
    if (state.role !== 'driver' || !requestIsForCurrentDriver() || state.request.status !== 'accepted') {
      showToast('Accept the emergency request before starting navigation.', 'warning')
      return
    }
    const chosen = routes.find((route) => route.id === state.selectedRoute) || recommendedRoute()
    const selected = state.traffic[chosen.id] === 'heavy' ? recommendedRoute() : chosen
    state.selectedRoute = selected.id
    state.request.route = selected.id
    state.request.routeDistance = selected.distance
    state.request.estimatedRouteMinutes = routeTime(selected)
    state.request.status = 'enroute'
    state.request.progress = 2
    state.request.eta = routeTime(selected)
    state.request.journeyStartedAt = Date.now()
    state.request.completedAt = 0
    addEvent('Ambulance dispatched', `${state.request.ambulance} · ${selected.shortName}`)
    saveState()
    navigate('tracking')
    startMovementTimer()
    showToast(`Journey started on the ${selected.shortName}. Simulated GPS is active.`)
  }

  function markPatientReached() {
    if (state.role !== 'driver' || !requestIsForCurrentDriver() || state.request.status !== 'enroute') return
    state.request.progress = 100
    state.request.eta = 0
    state.request.status = 'at-patient'
    addEvent('Patient reached', state.request.location)
    stopMovementTimer()
    saveAndRender('Patient reached. Review nearby hospital recommendations.')
  }

  function selectHospital(name) {
    if (state.role !== 'driver' || !requestIsForCurrentDriver() || state.request.status !== 'at-patient') {
      showToast('Hospital selection unlocks after the patient is reached.', 'warning')
      return
    }
    const hospital = hospitals.find((item) => item.name === name)
    if (!hospital) return
    if (state.request.status !== 'at-patient') return
    if (!hospitalConditionFit(hospital, state.request.condition).eligible) {
      showToast('This hospital does not currently list the required facility and bed availability.', 'warning')
      return
    }
    state.request.hospital = hospital.name
    state.request.hospitalId = hospital.id
    state.request.hospitalDecision = 'pending'
    state.request.status = 'hospital-pending'
    state.request.eta = hospital.eta
    state.request.hospitalEta = hospital.eta
    state.request.progress = 0
    addEvent('Hospital selected', `${hospital.name} · ${hospital.distance.toFixed(1)} mi`)
    saveState()
    navigate('tracking')
    showToast(`Transfer request sent to ${hospital.name}. Waiting for hospital acceptance.`)
  }

  function acceptHospitalRequest() {
    const request = state.request
    if (state.role !== 'hospital' || request.status !== 'hospital-pending' || request.hospitalId !== currentHospital().id) {
      showToast('This transfer request is not awaiting your hospital.', 'warning')
      return
    }
    if (!hospitalConditionFit(currentHospital(), request.condition).eligible) {
      showToast('This facility no longer meets the listed condition and bed requirements.', 'warning')
      return
    }
    request.status = 'hospital-selected'
    request.hospitalDecision = 'accepted'
    addEvent('Hospital accepted transfer', currentHospital().name)
    saveAndRender(`${currentHospital().name} accepted the transfer request.`)
  }

  function denyHospitalRequest() {
    const request = state.request
    if (state.role !== 'hospital' || request.status !== 'hospital-pending' || request.hospitalId !== currentHospital().id) {
      showToast('This transfer request is not awaiting your hospital.', 'warning')
      return
    }
    const previousRequest = clone(request)
    const previousWorkflowStage = state.workflowStage
    const deniedHospital = request.hospital
    const declinedHospitalIds = [...new Set([...(request.declinedHospitalIds || []), currentHospital().id])]
    request.declinedHospitalIds = declinedHospitalIds
    request.hospitalDecision = 'denied'
    addEvent('Hospital declined transfer', deniedHospital)
    const nextRecommendation = rankedWorkflowHospitals().find(({ hospital, fit }) => fit.eligible && !declinedHospitalIds.includes(hospital.id))
    if (nextRecommendation) {
      const { hospital, eta } = nextRecommendation
      request.hospital = hospital.name
      request.hospitalId = hospital.id
      request.workflowHospitalId = hospital.id
      request.hospitalDecision = 'pending'
      request.hospitalEta = eta
      request.reportDelivery = 'local-demo'
      request.eta = eta
      request.progress = 0
      request.hospitalLegStartedAt = 0
      request.status = 'hospital-pending'
      state.workflowStage = 'acknowledgement'
      addEvent('Patient report automatically sent to next recommended hospital', `${hospital.name} · local demo inbox only`)
    } else {
      request.status = 'at-patient'
      request.hospital = ''
      request.hospitalId = ''
      request.workflowHospitalId = ''
      request.hospitalEta = 0
      request.reportDelivery = ''
      request.eta = 0
      request.progress = 100
      state.workflowStage = 'hospitals'
    }
    if (!saveState()) {
      state.request = previousRequest
      state.workflowStage = previousWorkflowStage
      render()
      return
    }
    render()
    showToast(nextRecommendation
      ? `Transfer declined. The request was sent to ${nextRecommendation.hospital.name}'s local demo inbox.`
      : 'Transfer declined. No eligible recommended hospital remains; review the recommendations.')
  }

  function startHospitalJourney() {
    if (state.role !== 'driver' || !requestIsForCurrentDriver() || state.request.status !== 'hospital-selected' || !state.request.hospital) {
      showToast('The selected hospital must accept the transfer before it can begin.', 'warning')
      return
    }
    const destination = hospitals.find((hospital) => hospital.name === state.request.hospital)
    state.request.status = 'transporting'
    state.request.progress = 2
    state.request.hospitalEta = state.request.hospitalEta || destination?.eta || 14
    state.request.eta = state.request.hospitalEta
    state.request.hospitalLegStartedAt = Date.now()
    state.request.journeyStartedAt = state.request.journeyStartedAt || Date.now()
    addEvent('Hospital journey started', destination?.name || state.request.hospital)
    saveState()
    navigate('tracking')
    startMovementTimer()
    showToast('Hospital journey started. Transfer progress is simulated.')
  }

  function completeJourney() {
    if (state.request.status !== 'transporting') return
    finishJourney()
    saveAndRender('Journey complete. The trip summary is ready.')
  }

  function finishJourney() {
    if (state.request.status === 'complete') return
    state.request.status = 'complete'
    state.request.progress = 100
    state.request.eta = 0
    state.request.completedAt = Date.now()
    state.completedTrips += 1
    addEvent('Hospital arrival confirmed', state.request.hospital || 'Hospital handoff complete')
    state.request.familyNotified = true
    state.lastTrip = clone(state.request)
    stopMovementTimer()
  }

  function savePatientVitals(form) {
    if (state.role !== 'driver' || !requestIsForCurrentDriver() || !['at-patient', 'hospital-pending', 'hospital-selected', 'transporting'].includes(state.request.status)) {
      showToast('Patient vitals can be recorded after pickup by the assigned driver.', 'warning')
      return
    }
    const vitals = readVitalsFormData(new FormData(form))
    if (!vitals.hasReading) {
      showToast('Enter at least one observed reading before saving.', 'warning')
      return
    }
    if ((vitals.values.systolic === '') !== (vitals.values.diastolic === '')) {
      const error = document.getElementById('vitals-error')
      error.textContent = 'Enter both systolic and diastolic values for blood pressure, or leave both blank.'
      error.hidden = false
      return
    }
    const observation = createVitalsObservation(vitals.values, vitals.note)
    state.request.vitalsHistory = [...(state.request.vitalsHistory || []), observation]
    addEvent('Patient vitals recorded', `Shared with ${state.request.hospital || 'receiving hospital'} · demonstration record`)
    saveAndRender('Vitals saved to this request for hospital staff.')
  }

  function saveFacilityProfile(form) {
    if (state.role !== 'hospital') return
    const data = new FormData(form)
    const facilities = [...new Set(data.getAll('facilities').map(String).filter((facility) => facilityOptions.includes(facility)))]
    if (!facilities.length) {
      showToast('Enter at least one available facility.', 'warning')
      return
    }
    state.hospitalInventory[currentHospital().id] = {
      facilities,
      normalBeds: Number(data.get('normalBeds')),
      icuBeds: Number(data.get('icuBeds')),
    }
    saveAndRender('Hospital facilities and bed availability updated.')
  }

  function generateEmergency(manual = false) {
    if (!manual && !['complete', 'rejected'].includes(state.request.status)) return
    if (state.role !== 'driver' && manual) return
    if (state.request.status === 'complete') state.lastTrip = clone(state.request)
    const now = Date.now()
    const generation = state.generationCount || 0
    const driver = manual ? currentDriver() : units[generation % units.length]
    const examples = [
      { location: '18 Willow Street, Brookfield', condition: 'Respiratory distress' },
      { location: '6 North Park Road, Brookfield', condition: 'Trauma / accident' },
      { location: '42 Riverside Avenue, Brookfield', condition: 'Stroke symptoms' },
    ]
    const sample = examples[generation % examples.length]
    const route = recommendedRoute()
    state.request = {
      ...clone(defaultRequest),
      ...sample,
      id: `ER-${String(now).slice(-5)}`,
      ambulance: driver.id,
      status: 'pending',
      progress: 0,
      eta: routeTime(route),
      ambulanceEta: routeTime(route),
      route: route.id,
      routeDistance: route.distance,
      createdAt: now,
      events: [{ title: manual ? 'Emergency generated from driver desk' : 'Automatic demo emergency generated', time: timeLabel(now), detail: `Assigned to ${driver.id}`, timestamp: now }],
    }
    state.workflowStage = ''
    state.selectedRoute = route.id
    state.generationCount = generation + 1
    saveState()
    if (state.role) render()
    showToast(`New demo emergency ${state.request.id} sent to ${driver.driver}.`)
  }

  function startEmergencyGenerator() {
    if (emergencyTimer) clearInterval(emergencyTimer)
    emergencyTimer = setInterval(() => generateEmergency(false), AUTO_EMERGENCY_INTERVAL)
  }

  function sendFamilyUpdate() {
    state.request.familyNotified = true
    addEvent('Family update logged', `Status: ${statusLabel(state.request.status)} · no message sent`)
    saveAndRender('Family update logged in the demo. No SMS was sent.')
  }

  function requestTrafficAssistance() {
    const request = state.request
    const activeResponse = ['accepted', 'enroute', 'at-patient', 'hospital-pending', 'hospital-selected', 'transporting'].includes(request.status)
    if (state.role !== 'driver' || !requestIsForCurrentDriver() || !activeResponse) {
      showToast('Traffic assistance is available to the assigned driver during an active response.', 'warning')
      return
    }
    if (request.trafficPoliceRequestLogged) {
      showToast('A traffic-clearance request is already logged for this response.', 'warning')
      return
    }
    const previousEvents = (request.events || []).slice()
    request.trafficPoliceRequestLogged = true
    request.trafficPoliceRequestLoggedAt = Date.now()
    request.trafficPoliceRoute = state.selectedRoute
    addEvent('Traffic assistance request logged (demo)', `${routes.find((route) => route.id === state.selectedRoute)?.shortName || 'Selected route'} · no police were contacted`)
    if (!saveState()) {
      request.trafficPoliceRequestLogged = false
      request.trafficPoliceRequestLoggedAt = 0
      request.trafficPoliceRoute = ''
      request.events = previousEvents
      render()
      return
    }
    render()
    showToast('Traffic-clearance request logged in the demo. No police were contacted.')
  }

  function updateTraffic() {
    const nextIndex = state.trafficCycleIndex % trafficCycle.length
    state.traffic = { ...trafficCycle[nextIndex] }
    state.trafficCycleIndex += 1
    const oldRoute = state.selectedRoute
    const best = recommendedRoute()
    state.selectedRoute = best.id
    if (state.request.status !== 'complete' && state.request.status !== 'rejected') {
      state.request.route = best.id
      state.request.routeDistance = best.distance
      if (state.request.status === 'enroute' || state.request.status === 'transporting') {
        state.request.eta = Math.max(1, Math.ceil(routeTime(best) * (100 - state.request.progress) / 100))
      }
    }
    const routeMessage = oldRoute === best.id
      ? `${best.shortName} remains the fastest option at ${routeTime(best)} min.`
      : `${routes.find((route) => route.id === oldRoute)?.shortName} is congested. Recommending ${best.shortName} at ${routeTime(best)} min.`
    saveAndRender(`Traffic refreshed. ${routeMessage}`)
  }

  function chooseRoute(routeId) {
    if (!routes.some((route) => route.id === routeId)) return
    state.selectedRoute = routeId
    if (state.request.status !== 'complete' && state.request.status !== 'rejected') {
      state.request.route = routeId
      state.request.routeDistance = routes.find((route) => route.id === routeId).distance
      if (state.request.status === 'enroute') state.request.eta = Math.max(1, Math.ceil(routeTime(routes.find((route) => route.id === routeId)) * (100 - state.request.progress) / 100))
    }
    saveAndRender(`${routes.find((route) => route.id === routeId).shortName} selected.`)
  }

  function resetDemo() {
    if (!window.confirm('Reset all PulseRoute demo data and return to the sign-in page?')) return
    stopMovementTimer()
    state = clone(defaults)
    localStorage.removeItem(STORAGE_KEY)
    loginRole = 'hospital'
    location.hash = '#login'
    render()
    showToast('Demo data reset. The sample emergency is ready.')
  }

  function startMovementTimer() {
    stopMovementTimer()
    movementTimer = setInterval(() => {
      if (state.request.status !== 'enroute' && state.request.status !== 'transporting') {
        stopMovementTimer()
        return
      }
      if (state.request.status === 'transporting') {
        const duration = Math.max(1, state.request.hospitalEta || state.request.eta || 14) * HOSPITAL_SIMULATION_MS_PER_MINUTE
        if (!state.request.hospitalLegStartedAt) state.request.hospitalLegStartedAt = Date.now()
        const elapsed = Date.now() - state.request.hospitalLegStartedAt
        state.request.progress = Math.min(100, 2 + Math.floor(elapsed / duration * 98))
        state.request.eta = Math.max(0, Math.ceil((duration - elapsed) / HOSPITAL_SIMULATION_MS_PER_MINUTE))
      } else {
        state.request.progress = Math.min(100, state.request.progress + 6)
        state.request.eta = Math.max(0, Math.ceil((100 - state.request.progress) / 12))
      }
      if (state.request.progress >= 100 && state.request.status === 'enroute') {
        state.request.status = 'at-patient'
        state.request.eta = 0
        addEvent('Patient reached', state.request.location)
        stopMovementTimer()
        showToast('Ambulance reached the patient pickup location.')
      } else if (state.request.progress >= 100 && state.request.status === 'transporting') {
        finishJourney()
        stopMovementTimer()
        showToast('Hospital arrival confirmed. Journey complete.')
      }
      saveState()
      const editingVitals = document.activeElement?.closest?.('#vitals-form')
      if (!editingVitals || state.request.status === 'complete') render()
    }, 1400)
  }

  function stopMovementTimer() {
    if (movementTimer) clearInterval(movementTimer)
    movementTimer = null
  }

  function toggleSidebar(open) {
    const sidebar = document.getElementById('sidebar')
    if (window.matchMedia('(max-width: 700px)').matches) {
      if (!sidebar) return
      const shouldOpen = typeof open === 'boolean' ? open : !sidebar.classList.contains('sidebar-open')
      sidebar.classList.toggle('sidebar-open', shouldOpen)
      document.querySelector('.mobile-nav-scrim')?.classList.toggle('scrim-visible', shouldOpen)
      document.querySelector('.mobile-menu')?.setAttribute('aria-expanded', String(shouldOpen))
      return
    }
    const shell = document.querySelector('.app-shell')
    if (!shell) return
    const shouldCollapse = typeof open === 'boolean' ? !open : !shell.classList.contains('sidebar-collapsed')
    shell.classList.toggle('sidebar-collapsed', shouldCollapse)
    document.querySelector('.mobile-menu')?.setAttribute('aria-expanded', String(!shouldCollapse))
  }

  function zoomMap(button, zoomIn) {
    const map = button.closest('.map-canvas')
    const svg = map?.querySelector('.map-art')
    if (!map || !svg) return
    const current = Number(map.dataset.zoom || 1)
    const next = Math.max(0.9, Math.min(1.25, current + (zoomIn ? 0.1 : -0.1)))
    map.dataset.zoom = String(next)
    svg.style.transform = `scale(${next})`
  }

  function moveWorkflowBack(stage) {
    if (state.role !== 'driver') return
    const allowed = {
      patient: ['hospitals'],
      hospitals: ['report', 'acknowledgement'],
      report: ['hospitals'],
    }
    if (!allowed[stage]?.includes(state.workflowStage)) return
    state.workflowStage = stage
    saveState()
    render()
    window.scrollTo(0, 0)
  }

  function openGoogleMaps() {
    const locationInput = document.getElementById('patient-location')
    const query = String(locationInput?.value || '').trim()
    if (!query) {
      showToast('Enter a location to search for it in Google Maps.', 'warning')
      locationInput?.focus()
      return
    }
    window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`, '_blank', 'noopener,noreferrer')
  }

  function finishWorkflow() {
    if (state.role !== 'driver' || state.workflowStage !== 'acknowledgement') return
    if (state.request.reportDelivery === 'failed') {
      showToast('Retry the local handoff before leaving this workflow.', 'warning')
      return
    }
    state.workflowStage = ''
    saveState()
    navigate('dashboard')
  }

  document.addEventListener('click', (event) => {
    const actionElement = event.target.closest('[data-action]')
    if (!actionElement) return
    const action = actionElement.dataset.action
    if (action !== 'nav') event.preventDefault()
    if (action === 'choose-role') setRole(actionElement.dataset.role)
    else if (action === 'nav') navigate(actionElement.dataset.page)
    else if (action === 'open-google-maps') openGoogleMaps()
    else if (action === 'accept') acceptRequest()
    else if (action === 'reject') rejectRequest()
    else if (action === 'accept-hospital') acceptHospitalRequest()
    else if (action === 'deny-hospital') denyHospitalRequest()
    else if (action === 'reopen-request') reopenRequest()
    else if (action === 'generate-emergency') generateEmergency(true)
    else if (action === 'start-navigation') startMovement()
    else if (action === 'reached-patient') markPatientReached()
    else if (action === 'start-hospital-journey') startHospitalJourney()
    else if (action === 'complete-journey') completeJourney()
    else if (action === 'select-hospital') selectHospital(actionElement.dataset.hospital)
    else if (action === 'workflow-select-hospital') selectWorkflowHospital(actionElement.dataset.hospitalId)
    else if (action === 'workflow-confirm-hospital') confirmWorkflowHospital()
    else if (action === 'workflow-send-report') sendWorkflowReport()
    else if (action === 'workflow-retry-report') sendWorkflowReport(true)
    else if (action === 'workflow-back-patient') moveWorkflowBack('patient')
    else if (action === 'workflow-back-hospitals') moveWorkflowBack('hospitals')
    else if (action === 'workflow-return-hospitals') {
      if (state.workflowStage === 'acknowledgement' && state.request.hospitalDecision === 'denied') moveWorkflowBack('hospitals')
    } else if (action === 'workflow-finish') finishWorkflow()
    else if (action === 'select-route') chooseRoute(actionElement.dataset.route)
    else if (action === 'traffic-update') updateTraffic()
    else if (action === 'request-traffic-assistance') requestTrafficAssistance()
    else if (action === 'notify-family') sendFamilyUpdate()
    else if (action === 'logout') {
      state.role = ''
      saveState()
      loginRole = 'hospital'
      navigate('login')
      showToast('You have signed out.')
    } else if (action === 'reset-demo') resetDemo()
    else if (action === 'open-sidebar') toggleSidebar()
    else if (action === 'close-sidebar') toggleSidebar(false)
    else if (action === 'toggle-workflow-menu') toggleWorkflowMenu()
    else if (action === 'workflow-menu-stage') {
      if (['patient', 'hospitals', 'report', 'acknowledgement'].includes(actionElement.dataset.stage)) {
        moveWorkflowBack(actionElement.dataset.stage)
        toggleWorkflowMenu(false)
      }
    }
    else if (action === 'zoom-in') zoomMap(actionElement, true)
    else if (action === 'zoom-out') zoomMap(actionElement, false)
    else if (action === 'dismiss-toast') document.querySelector('.toast-message')?.remove()
    else if (action === 'print-summary') window.print()
  })

  document.addEventListener('submit', (event) => {
    if (event.target.id === 'login-form') {
      event.preventDefault()
      logIn(event.target)
    } else if (event.target.id === 'vitals-form') {
      event.preventDefault()
      if (!event.target.reportValidity()) return
      savePatientVitals(event.target)
    } else if (event.target.id === 'patient-details-form') {
      event.preventDefault()
      if (!event.target.reportValidity()) return
      submitPatientDetails(event.target)
    } else if (event.target.id === 'workflow-update-form') {
      event.preventDefault()
      if (!event.target.reportValidity()) return
      saveWorkflowConditionUpdate(event.target)
    } else if (event.target.id === 'facility-form') {
      event.preventDefault()
      if (!event.target.reportValidity()) return
      saveFacilityProfile(event.target)
    }
  })

  window.addEventListener('hashchange', () => {
    render()
    const page = currentPage()
    if (page === 'login' && state.role) {
      state.role = ''
      saveState()
      render()
    }
  })

  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY || !event.newValue) return
    const previousRequest = state.request
    const previouslyDeclined = previousRequest.declinedHospitalIds || []
    state = loadState()
    render()
    if (state.role !== 'driver' || state.userId !== state.request.ambulance || state.request.id !== previousRequest.id) return
    const newlyDeclinedId = (state.request.declinedHospitalIds || []).find((hospitalId) => !previouslyDeclined.includes(hospitalId))
    if (!newlyDeclinedId) return
    const declinedHospital = hospitals.find((hospital) => hospital.id === newlyDeclinedId)
    if (state.request.status === 'hospital-pending' && state.request.hospitalId) {
      showToast(`${declinedHospital?.name || 'The selected hospital'} declined. The request was sent to ${state.request.hospital}.`, 'warning')
    } else {
      showToast(`${declinedHospital?.name || 'The selected hospital'} declined. No eligible recommended hospital remains; choose another recommendation.`, 'warning')
    }
  })

  if (!state.role && location.hash !== '#login') location.hash = '#login'
  else if (state.role && (!location.hash || location.hash === '#login')) location.hash = '#dashboard'
  render()
  if (state.request.status === 'enroute' || state.request.status === 'transporting') startMovementTimer()
  startEmergencyGenerator()
})()
