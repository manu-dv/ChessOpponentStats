/**
 * Obtiene las estadisticas del usuario indicado por parámetro
 * @param {string} username 
 */
async function getUserStats(username) {
    const endpoint = `https://api.chess.com/pub/player/${username}/stats`;

    // Verificar si hay datos en cache
    const cachedStats = await getOpponentFromCache(username);
    if (cachedStats) return cachedStats;

    try {
        const response = await fetch(endpoint)
        if (response.status !== 200) return null;

        const data = await response.json();
        const normalized = normalizeStats(username, data);
        await saveOpponentInCache(username, normalized);

        return normalized;
    } catch (error) {
        console.error("Error al obtener las estadísticas:", error);
        return null;
    }
}

/**
 * Extrae los datos de un modo de juego
 * @param {object} modeData Objeto con los datos del modo de juego
 * @returns {object} Objeto con los datos mapeados
 */
function extractMode(modeData) {
    if (!modeData?.last) return null;

    const win = modeData?.record?.win ?? 0;
    const loss = modeData?.record?.loss ?? 0;
    const draw = modeData?.record?.draw ?? 0;
    const total = win + loss + draw;

    return {
        rating: modeData?.last?.rating ?? null,
        ratingDeviation: modeData?.last?.rd ?? null,
        games: total,
        win: win,
        loss: loss,
        draw: draw,
        winRate: total > 0 ? (win / total * 100).toFixed(1) : 0,
        lossRate: total > 0 ? (loss / total * 100).toFixed(1) : 0,
        drawRate: total > 0 ? (draw / total * 100).toFixed(1) : 0,
        bestDate: modeData?.best?.date ? modeData.best.date * 1000 : null,
        bestRating: modeData?.best?.rating ?? null
    }
}

function normalizeStats(username, data) {
    return {
        username,
        bullet: extractMode(data.chess_bullet),
        blitz: extractMode(data.chess_blitz),
        rapid: extractMode(data.chess_rapid)
    };
}