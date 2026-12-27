const TTL_MS = 10 * 60 * 1000; //10 minutos

/**
 * @param {string} username 
 * @param {Object} data 
 */
async function saveOpponentInCache(username, data) {
    const cacheKey = `stats_${username}`;
    await chrome.storage.local.set({
        [cacheKey]: {
            data: data,
            cachedAt: Date.now()
        }
    });
}

/**
 * 
 * @param {string} username 
 * @returns {Promise<Object|null>} 
 */
async function getOpponentFromCache(username) {
    const cacheKey = `stats_${username}`;
    const item = await chrome.storage.local.get(cacheKey);

    if (!item[cacheKey]) return null;

    const cacheOpponent = item[cacheKey];
    if ((Date.now() - cacheOpponent.cachedAt) > TTL_MS) {
        await chrome.storage.local.remove(cacheKey);
        return null;
    }

    return cacheOpponent.data;
}

async function clearExpiredCache() {
    const now = Date.now();
    const cacheKeys = await chrome.storage.local.get();
    const toRemove = [];

    for (const cacheKey in cacheKeys) {
        if (cacheKey.startsWith("stats_")) {
            const entry = cacheKeys[cacheKey];
            if (now - entry.cachedAt > TTL_MS) {
                toRemove.push(cacheKey);
            }
        }
    }

    if (toRemove.length > 0) {
        await chrome.storage.local.remove(toRemove);
    }
}

/**
 * @returns {Promise<boolean>}
 */
async function clearCache() {
    const cacheKeys = await chrome.storage.local.get();
    const toRemove = [];

    for (const cacheKey in cacheKeys) {
        if (cacheKey.startsWith("stats_")) toRemove.push(cacheKey);
    }

    if (toRemove.length > 0) {
        await chrome.storage.local.remove(toRemove);
        return true;
    }

    return false;
}

async function setExtState(state) {
    await chrome.storage.local.set({ extState: state });
}

async function getExtState() {
    const item = await chrome.storage.local.get("extState");
    return item.extState !== false;
}
