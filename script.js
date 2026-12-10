/* =========================================================
   GEEKSTORM SOCIAL TRIGGER PRO - VERSION: RECTANGULAR ACCENT
   ========================================================= */

const canvas = document.getElementById('ltCanvas');
const ctx = canvas.getContext('2d', { alpha: true });
const socialHandleInput = document.getElementById('socialHandle');
const podcastSelect = document.getElementById('podcastSelect');
const resolutionInput = document.getElementById('resolution');
const resBadge = document.getElementById('resBadge');
const recordVideoBtn = document.getElementById('recordVideoBtn');
const downloadPngBtn = document.getElementById('downloadPngBtn');

// --- 1. CONFIGURAÇÕES DE TEMAS ---
const THEMES = {
    default: { blue: '#094069', dark: '#052640', yellow: '#faba09', white: '#ffffff' },
    gs_podcast: { blue: '#094069', dark: '#052640', yellow: '#faba09', white: '#ffffff' },
    fora_consola: { blue: '#000000', dark: '#094069', yellow: '#f3b509', white: '#faba09' },
    ficha_tecnica: { blue: '#ffffff', dark: '#eeeeee', yellow: '#faba09', white: '#faba09' },
    ntsc: { blue: '#00010b', dark: '#024101', yellow: '#aa9405', white: '#337032' },
    discussio_dorayakis: { blue: '#f6e7d5', dark: '#dbae97', yellow: '#432a19', white: '#432a19' }
};

const socialTextMap = {
    'youtube': '@GeekStormPT',
    'spotify': 'Geekstorm',
    'site': 'podcast.geekstorm.pt',
    'instagram': 'geekstorm_pt',
    'patreon': 'GeekStorm',
    'discord': 'GeekStorm'
};

let currentColor = { blue: '#094069', dark: '#052640', yellow: '#faba09', white: '#ffffff' };

// --- 2. GESTÃO DE ASSETS (SVG) ---
const iconCache = {};
const iconPaths = {
    youtube: 'svg/youtube.svg',
    spotify: 'svg/spotify.svg',
    site: 'svg/site.svg',
    instagram: 'svg/instagram.svg',
    patreon: 'svg/patreon.svg',
    discord: 'svg/discord.svg'
};

async function getIconImage(type) {
    if (iconCache[type]) return iconCache[type];
    return new Promise((resolve) => {
        const img = new Image();
        img.src = iconPaths[type];
        img.onload = () => { iconCache[type] = img; resolve(img); };
        img.onerror = () => { console.warn(`SVG não encontrado: ${iconPaths[type]}`); resolve(null); };
    });
}

// --- 3. UTILITÁRIOS ---
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeInCubic = (t) => t * t * t;

function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
}

// --- 4. MOTOR DE RENDERIZAÇÃO ---

let isAnimating = false;
let socialAnimStartTime = 0;
let currentSocialType = null;
const SOCIAL_ANIM_DURATION = 6000; 

function renderSocialFrame(elapsedMs, scale, iconImg) {
    const W = canvas.width;
    const H = canvas.height;
    const progress = elapsedMs / SOCIAL_ANIM_DURATION;

    // Timeline
    let entranceT = 1, exitT = 1;
    if (progress <= 1/6) {
        entranceT = easeOutCubic(progress * 6);
    } else if (progress >= 5/6) {
        exitT = easeInCubic(1 - (progress - 5/6) / (1/6));
    }

    let Y_factor = 1;
    if (progress <= 1/6) Y_factor = entranceT;
    else if (progress >= 5/6) Y_factor = exitT;

    // Dimensiones
    const pillWidth = 600 * scale;
    const pillHeight = 80 * scale;
    const pillX = (W - pillWidth) / 2;
    const targetY = H - 120 * scale;
    const startY = H; 
    const currentY = targetY + (startY - targetY) * (1 - Y_factor);

    const rectAlpha = Y_factor; 
    const iconAlpha = Math.max(0, Math.min(1, (progress * 6 - 0.3) / 0.7)) * Y_factor;
    const textAlpha = Math.max(0, Math.min(1, (progress * 6 - 0.6) / 0.7)) * Y_factor;

    ctx.save();

    // 1. Barra de Fundo (Principal)
    ctx.save();
    ctx.globalAlpha = rectAlpha;
    ctx.shadowColor = 'rgba(0,0,0,0.4)';
    ctx.shadowBlur = 20 * scale;
    ctx.fillStyle = currentColor.blue;
    drawRoundedRect(ctx, pillX, currentY, pillWidth, pillHeight, 40 * scale);
    ctx.fill();
    
    // --- ALTERAÇÃO AQUI: ACENTO RETANGULAR (BORDAS VIVAS) ---
    ctx.fillStyle = currentColor.yellow;
    // Desenha um retângulo reto no final da barra
    ctx.fillRect(pillX + pillWidth - (12 * scale), currentY, 12 * scale, pillHeight);
    ctx.restore();

    // 2. Ícone SVG
    if (iconImg) {
        ctx.save();
        ctx.globalAlpha = iconAlpha;
        const iconSize = 40 * scale;
        ctx.drawImage(iconImg, pillX + 30 * scale, currentY + (pillHeight - iconSize) / 2, iconSize, iconSize);
        ctx.restore();
    }

    // 3. Texto Centralizado
    ctx.save();
    ctx.globalAlpha = textAlpha;
    ctx.fillStyle = currentColor.white;
    ctx.font = `bold ${32 * scale}px "Segoe UI", sans-serif`;
    ctx.textBaseline = 'middle';
    const textWidth = ctx.measureText(currentSocialText).width;
    
    // Cálculo de centralização considerando ícone + espaço
    const iconSize = 40 * scale;
    const spacing = 20 * scale;
    const totalContentWidth = iconSize + spacing + textWidth;
    const startXForContent = (pillX + pillWidth / 2) - (totalContentWidth / 2);

    ctx.fillText(currentSocialText, startXForContent + iconSize + spacing, currentY + pillHeight / 2);
    ctx.restore();

    ctx.restore();
}

// --- 5. CONTROLO PRINCIPAL ---

async function triggerAnimation(type) {
    if (isAnimating) return;

    currentSocialType = type;
    currentSocialText = socialTextMap[type] || socialHandleInput.value;
    isAnimating = true;
    socialAnimStartTime = performance.now();
    
    if (recordVideoBtn) recordVideoBtn.disabled = true;

    const iconImg = await getIconImage(type);

    function loop(now) {
        const elapsed = now - socialAnimStartTime;
        const progress = elapsed / SOCIAL_ANIM_DURATION;

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        renderSocialFrame(elapsed, canvas.width / 1920, iconImg);

        if (progress < 1) {
            requestAnimationFrame(loop);
        } else {
            isAnimating = false;
            currentSocialType = null;
            if (recordVideoBtn) recordVideoBtn.disabled = false;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }
    requestAnimationFrame(loop);
}

// --- 6. EVENT LISTENERS ---

function updateTheme() {
    const theme = THEMES[podcastSelect.value];
    currentColor = theme;
}

podcastSelect.addEventListener('change', updateTheme);

resolutionInput.addEventListener('change', () => {
    const res = resolutionInput.value;
    canvas.width = res === '1080' ? 1920 : 1280;
    canvas.height = res === '1080' ? 1080 : 720;
    resBadge.textContent = res === '1080' ? '1920x1080 (Full HD)' : '1280x720 (HD)';
});

document.querySelectorAll('.btn-social').forEach(btn => {
    btn.addEventListener('click', () => triggerAnimation(btn.dataset.type));
});

recordVideoBtn.addEventListener('click', () => {
    if (isAnimating) return;
    triggerAnimation(currentSocialType || 'youtube');

    const stream = canvas.captureStream(60);
    const chunks = [];
    const recorder = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp9' });

    recorder.ondataavailable = e => chunks.push(e.data);
    recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = 'GeekStorm_Social.webm'; a.click();
    };

    recorder.start();
    setTimeout(() => recorder.stop(), SOCIAL_ANIM_DURATION + 500);
});

downloadPngBtn.addEventListener('click', () => {
    const a = document.createElement('a');
    a.download = 'GeekStorm_Frame.png';
    a.href = canvas.toDataURL();
    a.click();
});

updateTheme();

