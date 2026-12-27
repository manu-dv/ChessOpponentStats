const MODE_LABELS = {
    bullet: 'Bullet',
    blitz: 'Blitz',
    rapid: 'Rapid'
};

const MOBILE_BREAKPOINT = 960;

/**
 * Obtiene un texto traducido mediante chrome.i18n.
 * @param {string} key
 * @returns {string}
 */
function t(key) {
    return chrome.i18n.getMessage(key) || key;
}

let lastUsername = null;
let lastRenderedPayload = null;

/**
 * Obtiene el nombre de usuario del rival si ya está cargado en el DOM.
 * @returns {string|null} Nombre de usuario en minúsculas o null si aún no es válido.
 */
function getOpponentUsername() {
    const topElement = document.querySelector('#board-layout-player-top [data-test-element]');
    const topName = topElement?.textContent?.trim().toLowerCase();

    const myUsername = document.querySelector('#sidebar-main-menu [data-user-activity-key="profile"] h2')
        ?.textContent
        ?.trim()
        .toLowerCase();

    if (!myUsername || !topName) return null;
    if (topName === 'oponente' || topName === 'opponent') return null;
    if (topName === myUsername) return null;

    return topName;
}

/**
 * Obtiene el ritmo de juego actual desde el DOM.
 * @returns {'bullet'|'blitz'|'rapid'|null} Modalidad detectada o null si no está disponible.
 */
function getGameMode() {
    const modeElement = document.querySelector('#board-layout-player-top [rating-type]');
    const mode = modeElement?.getAttribute('rating-type')?.trim().toLowerCase();

    if (mode === 'bullet' || mode === 'blitz' || mode === 'rapid') {
        return mode;
    }

    return null;
}

/**
 * Formatea un timestamp en ms a mes corto y año (ej. "feb 23").
 * @param {number|null} timestampMs
 * @returns {string}
 */
function formatBestDate(timestampMs) {
    if (!timestampMs) return '';
    return new Intl.DateTimeFormat(chrome.i18n.getUILanguage(), {
        month: 'short',
        year: '2-digit'
    }).format(new Date(timestampMs));
}

/**
 * Limita la posición del overlay para que nunca quede fuera de la ventana.
 * @param {HTMLElement} overlay
 * @param {number} left
 * @param {number} top
 */
function applyClampedPosition(overlay, left, top) {
    const maxLeft = Math.max(0, window.innerWidth - overlay.offsetWidth);
    const maxTop = Math.max(0, window.innerHeight - overlay.offsetHeight);

    overlay.style.left = `${Math.min(Math.max(0, left), maxLeft)}px`;
    overlay.style.top = `${Math.min(Math.max(0, top), maxTop)}px`;
    overlay.style.right = 'auto';
}

/**
 * Habilita el arrastre del overlay desde su cabecera y guarda su posición.
 * @param {HTMLElement} overlay
 * @param {HTMLElement} handle
 */
function makeOverlayDraggable(overlay, handle) {
    let isDragging = false;
    let offsetX = 0;
    let offsetY = 0;

    handle.addEventListener('mousedown', (event) => {
        if (event.target.closest('button')) return;
        if (window.innerWidth <= MOBILE_BREAKPOINT) return;

        isDragging = true;
        const rect = overlay.getBoundingClientRect();
        offsetX = event.clientX - rect.left;
        offsetY = event.clientY - rect.top;

        applyClampedPosition(overlay, rect.left, rect.top);
    });

    document.addEventListener('mousemove', (event) => {
        if (!isDragging) return;
        applyClampedPosition(overlay, event.clientX - offsetX, event.clientY - offsetY);
    });

    document.addEventListener('mouseup', () => {
        if (!isDragging) return;
        isDragging = false;

        const rect = overlay.getBoundingClientRect();
        chrome.storage.local.set({
            overlayPosition: { left: rect.left, top: rect.top }
        });
    });
}

/**
 * Crea la estructura DOM del overlay una sola vez y configura sus controles.
 * @returns {HTMLElement}
 */
function createOverlayElement() {
    const overlay = document.createElement('div');
    overlay.id = 'cos-overlay';
    overlay.className = 'cos-overlay';

    overlay.innerHTML = `
        <div class="cos-header" data-cos="header">
            <div class="cos-header-left">
                <img class="cos-avatar-badge" src="${chrome.runtime.getURL('icons/icon48.png')}" alt="" aria-hidden="true" />
                <span class="cos-username" data-cos="username"></span>
            </div>
            <div class="cos-header-actions">
                <button type="button" class="cos-icon-btn" data-cos="minimize" title="${t('minimizeTitle')}">–</button>
                <button type="button" class="cos-icon-btn" data-cos="close" title="${t('closeTitle')}">×</button>
            </div>
        </div>
        <div class="cos-body">
            <div class="cos-mode-label" data-cos="mode-label"></div>
            <div class="cos-rating-row">
                <span class="cos-rating-main" data-cos="rating-main"></span>
                <span class="cos-rating-best" data-cos="rating-best"></span>
            </div>
            <div class="cos-meta" data-cos="meta"></div>
            <div class="cos-ratio-bar" aria-hidden="true">
                <div class="cos-bar-win" data-cos="bar-win"></div>
                <div class="cos-bar-draw" data-cos="bar-draw"></div>
                <div class="cos-bar-loss" data-cos="bar-loss"></div>
            </div>
            <div class="cos-ratio-legend">
                <span class="cos-win-text" data-cos="win-text" title="${t('winsTitle')}"></span>
                <span class="cos-draw-text" data-cos="draw-text" title="${t('drawsTitle')}"></span>
                <span class="cos-loss-text" data-cos="loss-text" title="${t('lossesTitle')}"></span>
            </div>
            <div class="cos-divider"></div>
            <div class="cos-secondary" data-cos="secondary"></div>
            <div class="cos-footer">
                <span>${t('notAffiliated')}</span>
                <a href="https://buymeacoffee.com/apps.mdv.builds" class="cos-footer-link" target="_blank" rel="noopener noreferrer">${t('coffeeLink')}</a>
            </div>
        </div>
    `;

    const header = overlay.querySelector('[data-cos="header"]');
    const minimizeBtn = overlay.querySelector('[data-cos="minimize"]');
    const closeBtn = overlay.querySelector('[data-cos="close"]');

    minimizeBtn.addEventListener('click', () => {
        const isMinimized = overlay.classList.toggle('cos-minimized');
        minimizeBtn.textContent = isMinimized ? '+' : '–';
        chrome.storage.local.set({ overlayMinimized: isMinimized });
    });

    closeBtn.addEventListener('click', () => {
        overlay.style.display = 'none';
    });

    makeOverlayDraggable(overlay, header);
    document.body.appendChild(overlay);

    chrome.storage.local.get(['overlayPosition', 'overlayMinimized']).then(({ overlayPosition, overlayMinimized }) => {
        if (overlayMinimized) {
            overlay.classList.add('cos-minimized');
            minimizeBtn.textContent = '+';
        }
        if (overlayPosition && window.innerWidth > 1366) {
            applyClampedPosition(overlay, overlayPosition.left, overlayPosition.top);
        }
    });

    return overlay;
}

/**
 * Renderiza o actualiza el overlay flotante con las estadísticas del rival.
 * @param {object} userStats
 * @param {'bullet'|'blitz'|'rapid'|null} gameMode
 */
function renderOverlay(userStats, gameMode) {
    const overlay = document.getElementById('cos-overlay') || createOverlayElement();
    overlay.style.display = 'block';

    const activeMode = gameMode && userStats[gameMode]
        ? gameMode
        : (['blitz', 'rapid', 'bullet'].find((m) => userStats[m]) || gameMode || 'blitz');

    const modeStats = userStats[activeMode];
    const setField = (name, value) => {
        const el = overlay.querySelector(`[data-cos="${name}"]`);
        if (el) el.textContent = value;
    };

    setField('username', userStats.username);
    setField('mode-label', activeMode.toUpperCase());

    if (modeStats) {
        setField('rating-main', modeStats.bestRating ? `${t('bestEloLabel')}: ${modeStats.bestRating}` : `${t('bestEloLabel')}: —`);

        const dateStr = formatBestDate(modeStats.bestDate);
        setField('rating-best', dateStr ? `(${dateStr})` : '');

        const rdText = modeStats.ratingDeviation !== null
            ? `${modeStats.ratingDeviation < 110 ? t('eloStable') : t('eloProvisional')} (RD: ${modeStats.ratingDeviation})`
            : '';
        setField('meta', `${modeStats.games} ${t('gamesLabel')}${rdText ? ` · ${rdText}` : ''}`);

        overlay.querySelector('[data-cos="bar-win"]').style.width = `${modeStats.winRate}%`;
        overlay.querySelector('[data-cos="bar-draw"]').style.width = `${modeStats.drawRate}%`;
        overlay.querySelector('[data-cos="bar-loss"]').style.width = `${modeStats.lossRate}%`;

        setField('win-text', `${modeStats.winRate}% ${t('winShort')} (${modeStats.win})`);
        setField('draw-text', `${modeStats.drawRate}% ${t('drawShort')} (${modeStats.draw})`);
        setField('loss-text', `${modeStats.lossRate}% ${t('lossShort')} (${modeStats.loss})`);
    } else {
        setField('rating-main', `${t('bestEloLabel')}: —`);
        setField('rating-best', '');
        setField('meta', t('noGames'));

        overlay.querySelector('[data-cos="bar-win"]').style.width = '0%';
        overlay.querySelector('[data-cos="bar-draw"]').style.width = '0%';
        overlay.querySelector('[data-cos="bar-loss"]').style.width = '0%';

        setField('win-text', `0% ${t('winShort')} (0)`);
        setField('draw-text', `0% ${t('drawShort')} (0)`);
        setField('loss-text', `0% ${t('lossShort')} (0)`);
    }

    const secondaryModes = Object.keys(MODE_LABELS)
        .filter((mode) => mode !== activeMode)
        .map((mode) => `${MODE_LABELS[mode]}: ${userStats[mode]?.rating ?? '—'}`)
        .join(' · ');
    setField('secondary', `${t('otherEloPrefix')} — ${secondaryModes}`);
}

/**
 * Obtiene y muestra las estadísticas cuando cambia el rival detectado.
 * @param {string} username
 */
async function handleOpponentChange(username) {
    const isEnabled = await getExtState();
    const gameMode = getGameMode();
    const userStats = await getUserStats(username);
    if (!userStats) return;

    lastRenderedPayload = { userStats, gameMode };
    if (!isEnabled) return;

    renderOverlay(userStats, gameMode);
}

/**
 * Observa el DOM para detectar en tiempo real cuándo aparece o cambia el rival.
 */
function init() {
    clearExpiredCache();

    chrome.storage.onChanged.addListener((changes, areaName) => {
        if (areaName !== 'local' || !changes.extState) return;

        const overlay = document.getElementById('cos-overlay');
        if (!changes.extState.newValue) {
            if (overlay) overlay.style.display = 'none';
        } else if (lastRenderedPayload) {
            renderOverlay(lastRenderedPayload.userStats, lastRenderedPayload.gameMode);
        }
    });

    const checkOpponent = () => {
        const username = getOpponentUsername();

        if (!username) {
            lastUsername = null;
            lastRenderedPayload = null;
            const overlay = document.getElementById('cos-overlay');
            if (overlay) overlay.style.display = 'none';
            return;
        }

        if (username === lastUsername) return;

        lastUsername = username;
        handleOpponentChange(username);
    };

    // Comprobación inicial por si el rival ya estaba en el DOM al cargar el script
    checkOpponent();

    const observer = new MutationObserver(checkOpponent);
    observer.observe(document.body, { childList: true, subtree: true });

    window.addEventListener('resize', () => {
        const overlay = document.getElementById('cos-overlay');
        if (!overlay) return;

        if (window.innerWidth <= MOBILE_BREAKPOINT) {
            overlay.style.left = '';
            overlay.style.top = '';
            overlay.style.right = '';
            return;
        }

        if (overlay.style.left) {
            const rect = overlay.getBoundingClientRect();
            applyClampedPosition(overlay, rect.left, rect.top);
        }
    });
}

init();
