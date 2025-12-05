// ==UserScript==
// @name         AW Auto Reloader (Scheduler)
// @namespace    http://tampermonkey.net/
// @version      1.0
// @match        https://astrowars.games/*
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    // ---- Config keys in localStorage ----
    const LS_KEY_INTERVAL = 'aw_reload_interval_seconds';
    const LS_KEY_ENABLED = 'aw_reload_enabled';

    // ---- Defaults ----
    const DEFAULT_INTERVAL_SECONDS = 300; // 5 minutes

    // ---- State ----
    let intervalSeconds = parseInt(localStorage.getItem(LS_KEY_INTERVAL)) || DEFAULT_INTERVAL_SECONDS;
    let enabled = (localStorage.getItem(LS_KEY_ENABLED) === 'true') || false;
    let intervalTimer = null;
    let countdownTimer = null;
    let nextReloadAt = null;

    // ---- Helper functions ----
    function secondsToHMS(s) {
        s = Math.max(0, Math.floor(s));
        const h = Math.floor(s / 3600);
        const m = Math.floor((s % 3600) / 60);
        const sec = s % 60;
        if (h > 0) return `${h}h ${m}m ${sec}s`;
        if (m > 0) return `${m}m ${sec}s`;
        return `${sec}s`;
    }

    function scheduleReload() {
        clearTimers();

        if (!enabled) return;

        // Compute next reload time
        nextReloadAt = new Date(Date.now() + intervalSeconds * 1000);

        // timer that does the reload (use setTimeout for accuracy)
        intervalTimer = setTimeout(() => {
            try {
                // small safety: if there's a focused input, skip this reload once
                const el = document.activeElement;
                if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) {
                    console.log('AW Reloader: focus detected on input - skipping this cycle.');
                    // reschedule
                    scheduleReload();
                    return;
                }

                console.log('AW Reloader: reloading page now.');
                // reload the page
                location.reload();
            } catch (e) {
                console.error('AW Reloader error while reloading:', e);
                // reschedule on error
                scheduleReload();
            }
        }, intervalSeconds * 1000);

        // countdown display update every second
        countdownTimer = setInterval(() => {
            const now = new Date();
            const secLeft = Math.ceil((nextReloadAt - now) / 1000);
            updateCountdownDisplay(secLeft);
        }, 1000);

        updateCountdownDisplay(Math.ceil((nextReloadAt - new Date()) / 1000));
    }

    function clearTimers() {
        if (intervalTimer) { clearTimeout(intervalTimer); intervalTimer = null; }
        if (countdownTimer) { clearInterval(countdownTimer); countdownTimer = null; }
        nextReloadAt = null;
        updateCountdownDisplay(null);
    }

    // ---- UI ----
    let panel, inputInterval, inputUnit, btnToggle, countdownSpan, btnApply;

    function createPanel() {
        panel = document.createElement('div');
        panel.id = 'aw-reloader-panel';
        panel.style.position = 'fixed';
        panel.style.bottom = '18px';
        panel.style.right = '18px';
        panel.style.background = 'rgba(0,0,0,0.78)';
        panel.style.color = '#fff';
        panel.style.padding = '10px 12px';
        panel.style.borderRadius = '8px';
        panel.style.zIndex = 999999;
        panel.style.fontFamily = 'Arial, sans-serif';
        panel.style.fontSize = '13px';
        panel.style.boxShadow = '0 4px 14px rgba(0,0,0,0.6)';
        panel.innerHTML = `
            <div style="font-weight:600; margin-bottom:6px;">AW Auto Reloader</div>
            <div style="display:flex; gap:6px; align-items:center; margin-bottom:6px;">
                <input id="aw-interval-input" type="number" min="1" style="width:70px; padding:4px;" />
                <select id="aw-interval-unit" style="padding:4px;">
                    <option value="seconds">seconds</option>
                    <option value="minutes">minutes</option>
                </select>
                <button id="aw-apply" style="padding:5px 8px; cursor:pointer;">Apply</button>
            </div>
            <div style="margin-bottom:6px;">
                <button id="aw-toggle" style="padding:6px 10px; cursor:pointer;"></button>
            </div>
            <div style="font-size:12px; opacity:0.9;">
                Next reload: <span id="aw-countdown">—</span>
            </div>
        `;

        document.body.appendChild(panel);

        inputInterval = panel.querySelector('#aw-interval-input');
        inputUnit = panel.querySelector('#aw-interval-unit');
        btnToggle = panel.querySelector('#aw-toggle');
        countdownSpan = panel.querySelector('#aw-countdown');
        btnApply = panel.querySelector('#aw-apply');

        // Initialize UI values
        if (intervalSeconds % 60 === 0) {
            inputUnit.value = 'minutes';
            inputInterval.value = intervalSeconds / 60;
        } else {
            inputUnit.value = 'seconds';
            inputInterval.value = intervalSeconds;
        }

        btnToggle.addEventListener('click', () => {
            enabled = !enabled;
            localStorage.setItem(LS_KEY_ENABLED, enabled ? 'true' : 'false');
            updateToggleButton();
            if (enabled) scheduleReload(); else clearTimers();
        });

        btnApply.addEventListener('click', () => {
            applySettingsFromUI();
        });

        updateToggleButton();
        updateCountdownDisplay(null);

        // drag support (small)
        let drag = false, startX = 0, startY = 0, startLeft = 0, startTop = 0;
        panel.addEventListener('mousedown', (e) => {
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'BUTTON') return;
            drag = true;
            startX = e.clientX; startY = e.clientY;
            const rect = panel.getBoundingClientRect();
            startLeft = rect.left; startTop = rect.top;
            panel.style.transition = 'none';
            e.preventDefault();
        });
        document.addEventListener('mousemove', (e) => {
            if (!drag) return;
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;
            panel.style.left = (startLeft + dx) + 'px';
            panel.style.top = (startTop + dy) + 'px';
            panel.style.right = 'auto';
            panel.style.bottom = 'auto';
        });
        document.addEventListener('mouseup', () => {
            if (drag) {
                drag = false;
                panel.style.transition = '';
            }
        });
    }

    function updateToggleButton() {
        if (!btnToggle) return;
        btnToggle.textContent = enabled ? 'Stop reloader' : 'Start reloader';
        btnToggle.style.background = enabled ? '#c0392b' : '#2ecc71';
        btnToggle.style.border = 'none';
        btnToggle.style.color = '#fff';
    }

    function updateCountdownDisplay(secLeft) {
        if (!countdownSpan) return;
        if (secLeft === null || secLeft === undefined) {
            countdownSpan.textContent = '—';
        } else if (secLeft <= 0) {
            countdownSpan.textContent = 'now';
        } else {
            countdownSpan.textContent = secondsToHMS(secLeft) + ` (at ${nextReloadAt ? nextReloadAt.toLocaleTimeString() : '—'})`;
        }
    }

    function applySettingsFromUI() {
        const raw = parseFloat(inputInterval.value);
        if (!isFinite(raw) || raw <= 0) {
            alert('Enter a valid interval (greater than 0).');
            return;
        }
        const unit = inputUnit.value;
        const secs = (unit === 'minutes') ? Math.round(raw * 60) : Math.round(raw);
        intervalSeconds = Math.max(5, secs); // min 5 seconds
        localStorage.setItem(LS_KEY_INTERVAL, String(intervalSeconds));
        // keep enabled state
        if (enabled) scheduleReload();
        alert(`Reload interval set to ${secondsToHMS(intervalSeconds)}.`);
    }

    // ---- Init ----
    function init() {
        createPanel();
        // start if enabled at load
        if (enabled) {
            scheduleReload();
        }
    }

    init();

})();
