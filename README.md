# PulseRoute — Smart Ambulance Route System

PulseRoute is a local, browser-only emergency response prototype made with HTML, CSS and vanilla JavaScript. No server, npm install, paid API, map key or build step is required.

## Run the demo

Open `index.html` directly in a modern browser.

### Demo accounts

All accounts use password `pulse123`.

| Role | Username | Demo profile |
| --- | --- | --- |
| Ambulance Driver | `driver@pulseroute.demo` | Morgan Lee · AMB-204 |
| Ambulance Driver | `driver.north@pulseroute.demo` | Riley Chen · AMB-118 |
| Ambulance Driver | `driver.east@pulseroute.demo` | Sam Rivera · AMB-306 |
| Hospital Management | `hospital@pulseroute.demo` | Brookfield General Hospital |
| Hospital Management | `hospital.north@pulseroute.demo` | St. Catherine Medical Center |
| Hospital Management | `hospital.east@pulseroute.demo` | Northside Community Hospital |

## Exhibition workflow

1. Sign in as the assigned Ambulance Driver and accept the incoming request.
2. Enter the patient's location, select an emergency condition, and optionally add an estimated age group, condition description, and observed vitals in the same form before submitting. The Google Maps control opens an external search; copy the chosen location back into the form. No Maps API or automatic address selection is configured.
3. Review the condition-matched hospital recommendations, select a facility, and explicitly confirm the choice.
4. Review the generated patient report and send it to the selected hospital's local demo inbox.
5. Sign in to that hospital's management account to accept or deny the transfer. If denied, the request is automatically forwarded to the next eligible recommendation in the local demo inbox. The driver acknowledgement screen updates when the shared browser data changes.
6. After the hospital accepts, continue to the existing driver dashboard to use navigation, tracking, and trip-summary features.

The demo has three driver accounts and three hospital accounts. New sample emergencies are generated every 30 seconds after the current request is completed or declined, then assigned to the next demo driver. Hospital staff do not create dispatches in this prototype; they can update available normal/ICU beds and select facilities from the hospital dashboard or **Facility profile**. These values are stored locally and used in driver recommendations. Recommendations apply simple demo rules: cardiac, trauma, stroke and respiratory emergencies require the matching facility, Emergency service and an available ICU bed; other conditions require Emergency service and a normal bed. Hospitals missing any requirement cannot be selected, and the receiving hospital rechecks availability before accepting.

Request progress, the minimum patient details (location, selected condition, optional estimated age group and manually entered condition description), demo sign-in, traffic changes, facility inventory and trip counts are stored in browser local storage. Hospital selection uses the listed emergency services, specialties, demo bed counts, sample distances and estimated travel times. The simulated hospital-bound leg takes ten seconds per estimated travel minute; the ambulance-to-patient simulation is unchanged. The driver dashboard and navigation traffic controls can log a local demo traffic-assistance request; they do not contact police or request real traffic control. **There is no backend, live traffic feed, live hospital-capacity feed, Google Maps integration, or external notification integration. Hospital recommendations, GPS, routes, traffic, ETA, generated emergencies, and hospital inbox/acknowledgement are demonstration data—not live emergency information or medical advice.** Family updates are logged in the prototype only; no message is sent. Do not enter real patient information.

Use **Reset demo** in the sidebar to restore the sample emergency and clear the local demo state.

## Files

- `index.html` — standalone application entry point
- `style.css` — responsive dashboard and login styles
- `script.js` — navigation, demo state, forms and simulated interactions
- `assets/pulseroute-mark.svg` — PulseRoute logo mark
