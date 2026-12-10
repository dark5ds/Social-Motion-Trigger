/* =========================================================
   GEEKSTORM SOCIAL TRIGGER - ENGINE (TIME-BASED)
   ========================================================= */

const canvas = document.getElementById('ltCanvas');
const ctx = canvas.getContext('2d', { alpha: true });
const socialHandleInput = document.getElementById('socialHandle');
const resolutionInput = document.getElementById('resolution');
const resBadge = document.getElementById('resBadge');
const recordVideoBtn = document.getElementById('recordVideoBtn');
const downloadPngBtn = document.getElementById('downloadPngBtn');
const statusMsg = document.getElementById('statusMsg');

// Configurações de Cor (Padrão GeekStorm)
let COLOR_BLUE = '#094069';
let COLOR_YELLOW = '#faba09';
let COLOR_WHITE = '#ffffff';

// Estados da Animação
let currentSocialType = null;
let isAnimating = false;
let socialAnimStartTime = 0;
const SOCIAL_ANIM_DURATION = 6000; // 6 segundos (1s entrada, 4s espera, 1s saída)

// Easing Functions
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeInCubic = (t) => t * t * t;

function roundRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x + y, y + height - radius); // Correção de sintaxe para o roundRect original
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
}

// Simplificado para compatibilidade com a tua lógica de desenho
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

function drawSocialIcon(ctx, type, x, y, size, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = size * 0.1;
    
    if (type === 'youtube') {
        drawRoundedRect(ctx, x, y + size * 0.2, size, size * 0.6, size * 0.15);
        ctx.fill();
        ctx.fillStyle = COLOR_BLUE;
        ctx.beginPath();
        ctx.moveTo(x + size * 0.4, y + size * 0.35);
        ctx.lineTo(x + size * 0.7, y + size * 0.5);
        ctx.lineTo(x + size * 0.4, y + size * 0.65);
        ctx.closePath();
        ctx.fill();
    } else if (type === 'instagram') {
        ctx.strokeRect(x, y, size, size);
        ctx.beginPath(); ctx.arc(x + size/2, y + size/2, size/2.5, 0, Math.PI*2); ctx.stroke();
    } else {
        ctx.font = `bold ${size}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(type.charAt(0).toUpperCase(), x + size/2, y + size/2);
    }
    ctx.restore();
}

/**
 * MOTOR DE RENDERIZAÇÃO (TIME-BASED)
 * @param {number} elapsedMs Tempo decorrido
 * @param {number} scale Fator de escala do canvas
 */
function renderSocialFrame(elapsedMs, scale) {
    const W = canvas.width;
    const H = canvas.height;
    const progress = elapsedMs / SOCIAL_ANIM_DURATION;

    // --- 1. LÓGICA DE FASES (Timeline) ---
    let entranceT = 0; // 0 a 1
    let exitT = 1;     // 1 a 0
    let isVisible = false;

    if (progress <= 1/6) { // 0s - 1s (Entrada)
        entranceT = easeOutCubic(progress * 6);
        exitT = 1;
        isVisible = true;
    } else if (progress >= 5/6) { // 5s - 6s (Saída)
        entranceT = 1;
        exitT = easeInCubic(1 - (progress - 5/6) / (1/6));
        isVisible = true;
    } else { // 1s - 5s (Espera)
        entranceT = 1;
        exitT = 1;
        isVisible = true;
    }

    if (!isVisible) return;

    // --- 2. CÁLCULOS DE POSIÇÃO E DIMENSÕES ---
    const pillWidth = 550 * scale;
    const pillHeight = 80 * scale;
    const pillX = (W - pillWidth) / 2;
    const targetY = H - 120 * scale;
    const startY = H; 
    // Interpolação do Eixo Y: (Entrada + Saída)
    const currentY = startY - (startY - targetY) * (1 - entranceT) * exitT;

    // --- 3. STAGGERING (EFEITO CASCATA) ---
    // O retângulo segue o progresso de entrada e saída
    const rectAlpha = entranceT * exitT;
    
    // O ícone tem um atraso (offset) de 0.3s em relação ao retângulo
    const iconAlpha = Math.max(0, Math.min(1, (progress * 6 - 0.3) / 0.7)) * exitT;
    
    // O texto tem um atraso de 0.6s em relação ao ícone
    const textAlpha = Math.max(0, Math.min(1, (progress * 6 - 0.6) / 0.7)) * exitT;

    // --- 4. DESENHO ---
    ctx.save();

    // A: Retângulo de Fundo
    ctx.save();
    ctx.globalAlpha = rectAlpha;
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 20 * scale;
    ctx.fillStyle = COLOR_BLUE;
    drawRoundedRect(ctx, pillX, currentY, pillWidth, pillHeight, 40 * scale);
    ctx.fill();
    
    // Detalhe de acento (Amarelo)
    ctx.fillStyle = COLOR_YELLOW;
    drawRoundedRect(ctx, pillX + pillWidth - (15 * scale), currentY, 15 * scale, pillHeight, 40 * scale);
    ctx.fill();
    ctx.restore();

    // B: Ícone Social
    const iconSize = 40 * scale;
    const iconX = pillX + 30 * scale;
    const iconY = currentY + (pillHeight - iconSize) / 2;
    ctx.save();
    ctx.globalAlpha = iconAlpha;
    drawSocialIcon(ctx, currentSocialType, iconX, iconY, iconSize, COLOR_YELLOW);
    ctx.restore();

    // C: Texto (Handle)
    ctx.save();
    ctx.globalAlpha = textAlpha;
    ctx.fillStyle = COLOR_WHITE;
    ctx.font = `bold ${32 * scale}px "Segoe UI", sans-serif`;
    ctx.textBaseline = 'middle';
    const textX = iconX + iconSize + 20 * scale;
    ctx.fillText(socialHandleInput.value, textX, currentY + pillHeight / 2);
    ctx.restore();

    ctx.restore();
}

// --- MOTOR DE CONTROLO ---

function triggerAnimation(type) {
    if (isAnimating) return;
    
    currentSocialType = type;
    isAnimating = true;
    socialAnimStartTime = performance.now();
    
    playAnimBtn.disabled = true;
    recordVideoBtn.disabled = true;

    function frameLoop(now) {
        const elapsed = now - socialAnimStartTime;
        const progress = elapsed / SOCIAL_ANIM_DURATION;

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        renderSocialFrame(elapsed, canvas.width / 1920);

        if (progress < 1) {
            requestAnimationFrame(frameLoop);
        } else {
            isAnimating = false;
            currentSocialType = null;
            playAnimBtn.disabled = false;
            recordVideoBtn.disabled = false;
            // Limpa o canvas ao terminar
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }
    requestAnimationFrame(frameLoop);
}

// --- EVENT LISTENERS ---

document.querySelectorAll('.btn-social').forEach(btn => {
    btn.addEventListener('click', () => {
        triggerAnimation(btn.dataset.type);
    });
});

resolutionInput.addEventListener('change', () => {
    if (resolutionInput.value === '1080') { 
        canvas.width = 1920; canvas.height = 1080; resBadge.textContent = '1920x1080 (Full HD)'; 
    } else { 
        canvas.width = 1280; canvas.height = 720; resBadge.textContent = '1280x720 (HD)'; 
    }
});

// Exportação de Vídeo
recordVideoBtn.addEventListener('click', () => {
    if (isAnimating) return;
    // Para gravar, precisamos de disparar a animação e capturar
    triggerAnimation(currentSocialType || 'youtube'); // Força início se não estiver
    
    const stream = canvas.captureStream(60);
    const chunks = [];
    const recorder = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp9' });

    recorder.ondataavailable = e => chunks.push(e.data);
    recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = 'GeekStorm_Social.webm'; a.click();
        statusMsg.textContent = 'Vídeo descarregado!';
        statusMsg.style.display = 'block';
        setTimeout(() => statusMsg.style.display = 'none', 3000);
    };

    recorder.start();
    // O recorder deve parar quando a animação terminar
    setTimeout(() => recorder.stop(), SOCIAL_ANIM_DURATION + 500);
});

downloadPngBtn.addEventListener('click', () => {
    const link = document.createElement('a');
    link.download = 'GeekStorm_Frame.png';
    link.href = canvas.toDataURL();
    link.click();
});

// Inicialização
window.onload = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
};
