function applyTranslations() {
    document.documentElement.lang = chrome.i18n.getUILanguage();
    document.querySelectorAll('[data-i18n]').forEach((el) => {
        const message = chrome.i18n.getMessage(el.dataset.i18n);
        if (message) el.textContent = message;
    });
}

function clearCacheEvent() {
    const statusText = document.getElementById('cache-status');
    const button = document.getElementById('btn-clear-cache');

    button.addEventListener('click', async () => {
        if (await clearCache()) {
            statusText.innerText = chrome.i18n.getMessage('cacheCleared');
        } else {
            statusText.innerText = chrome.i18n.getMessage('cacheEmpty');
        }
    })
}

function toggleSwitchEvent() {
    const switchElement = document.getElementById('toggle-enabled');

    switchElement.addEventListener('click', async () => {
        if (switchElement.checked) {
            await setExtState(true);
        } else {
            await setExtState(false);
        }
    })
}

async function setToggleCacheValue() {
    const switchElement = document.getElementById('toggle-enabled');
    switchElement.checked = await getExtState();
}

function init() {
    applyTranslations();
    clearCacheEvent();
    toggleSwitchEvent();
    setToggleCacheValue();
}

init();