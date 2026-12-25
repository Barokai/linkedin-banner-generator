// Banner size LinkedIn expects; all drawing uses these coordinates
const BANNER_WIDTH = 1584;
const BANNER_HEIGHT = 396;
// Only fonts of the device, so nothing has to be downloaded
const BANNER_FONTS = {
    sans: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    book: "'Palatino Linotype', Palatino, 'Book Antiqua', serif",
    round: "'Trebuchet MS', 'Lucida Grande', sans-serif",
    wide: "Verdana, Geneva, sans-serif",
    condensed: "'Arial Narrow', 'Roboto Condensed', 'Helvetica Neue', sans-serif",
    mono: "Consolas, Menlo, 'Courier New', monospace"
};

// Configuration object for banner text
const BannerConfig = {
    title: 'Max Mustermann',
    subtitle: 'Senior Developer',

    // The text is drawn on the canvas, so only its accessible name has to follow
    updateBannerText: function() {
        const canvas = document.getElementById('bannerCanvas');
        const text = [this.title, this.subtitle].filter(line => line.trim() !== '').join(', ');
        canvas.setAttribute('aria-label', text ? `Banner: ${text}` : 'Banner ohne Text');
    },

    // Save config to localStorage
    saveConfig: function() {
        localStorage.setItem('linkedinBannerConfig', JSON.stringify({
            title: this.title,
            subtitle: this.subtitle
        }));
    },

    // Load config from localStorage
    loadConfig: function() {
        const saved = localStorage.getItem('linkedinBannerConfig');
        if (saved) {
            try {
                const config = JSON.parse(saved);
                // An emptied text stays empty, only a missing value falls back to the sample
                this.title = config.title ?? this.title;
                this.subtitle = config.subtitle ?? this.subtitle;
            } catch (e) {
                console.error('Error loading banner config:', e);
            }
        }
    }
};

// Particle Animation - Copyright (c) 2025 by Bogdan Sandu (https://codepen.io/bogdansandu/pen/bNGrzKV)
class LinkedInBannerParticleSystem {
    constructor() {
        this.canvas = document.getElementById('bannerCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.numberOfParticles = 30;
        this.animationId = null;
        this.isPaused = false;

        // Configurable properties
        this.particleOpacity = 0.3;
        this.connectionOpacity = 0.3;
        this.useThemeColors = false; // New property for color mode

        // Dynamic colors based on current mode
        this.colors = this.generateParticleColors();

        this.init();
        this.animate();
    }

    // Generate particle colors based on current mode
    generateParticleColors() {
        if (this.useThemeColors) {
            // Mostly the accent ("Hell"), each color lightened or darkened until it stands out from the background
            const theme = id => this.hexToRgb(document.getElementById(id).value);
            const backgrounds = bannerBackgrounds();
            const accent = readableColor(theme('themeLight'), backgrounds, 3);

            return [
                accent,
                accent,
                mixRgb(accent, textColor(backgrounds), 0.4),
                readableColor(theme('themeMedium'), backgrounds, 3),
                readableColor(theme('themeDark'), backgrounds, 3)
            ].map(color => this.rgbToHex(color));
        } else {
            // Use gradient colors for particles (original logic)
            const colorLeft = document.getElementById('gradientColorLeft')?.value || '#1f2430';
            const colorRight = document.getElementById('gradientColorRight')?.value || '#454d5d';

            // Convert to RGB for manipulation
            const leftRgb = this.hexToRgb(colorLeft);
            const rightRgb = this.hexToRgb(colorRight);

            // Create variations of the gradient colors for particles
            const colors = [];

            // Original left and right colors
            colors.push(colorLeft);
            colors.push(colorRight);

            // Blended middle color
            const middleRgb = {
                r: Math.round((leftRgb.r + rightRgb.r) / 2),
                g: Math.round((leftRgb.g + rightRgb.g) / 2),
                b: Math.round((leftRgb.b + rightRgb.b) / 2)
            };
            colors.push(this.rgbToHex(middleRgb));

            // Lighter variations for better visibility
            const lighterLeft = this.adjustBrightness(leftRgb, 1.3);
            const lighterRight = this.adjustBrightness(rightRgb, 1.3);
            colors.push(this.rgbToHex(lighterLeft));
            colors.push(this.rgbToHex(lighterRight));

            if (luminance(mixRgb(leftRgb, rightRgb, 0.5)) < 0.18) {
                return colors.map(color => this.rgbToHex(mixRgb(this.hexToRgb(color), WHITE, 0.5)));
            }

            return colors;
        }
    }

    // Update particle colors when gradient colors change
    updateParticleColors() {
        this.colors = this.generateParticleColors();

        // Update existing particles with new colors
        this.particles.forEach(particle => {
            particle.color = this.colors[Math.floor(Math.random() * this.colors.length)];
        });
    }

    // Set color mode for particles
    setColorMode(useThemeColors) {
        this.useThemeColors = useThemeColors;
        this.updateParticleColors();
    }

    // Get connection color based on current mode
    getConnectionColor() {
        if (this.useThemeColors) {
            const themeLight = this.hexToRgb(document.getElementById('themeLight').value);
            return cssRgb(readableColor(themeLight, bannerBackgrounds(), 3));
        } else {
            // Use gradient-based connection color (original logic)
            const colorLeft = document.getElementById('gradientColorLeft')?.value || '#1f2430';
            const colorRight = document.getElementById('gradientColorRight')?.value || '#454d5d';

            // Use a lighter blend of the two colors for connections
            const leftRgb = this.hexToRgb(colorLeft);
            const rightRgb = this.hexToRgb(colorRight);
            const blendedRgb = {
                r: Math.round((leftRgb.r + rightRgb.r) / 2),
                g: Math.round((leftRgb.g + rightRgb.g) / 2),
                b: Math.round((leftRgb.b + rightRgb.b) / 2)
            };

            // Make it brighter for better visibility
            const brighterRgb = this.adjustBrightness(blendedRgb, 1.4);
            return `rgb(${brighterRgb.r}, ${brighterRgb.g}, ${brighterRgb.b})`;
        }
    }

    // Utility functions for color manipulation
    hexToRgb(hex) {
        const cleanHex = hex.replace('#', '');
        const result = /^([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(cleanHex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : {r: 194, g: 194, b: 196};
    }

    rgbToHex(rgb) {
        const toHex = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
        return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`;
    }

    adjustBrightness(rgb, factor) {
        return {
            r: Math.max(0, Math.min(255, rgb.r * factor)),
            g: Math.max(0, Math.min(255, rgb.g * factor)),
            b: Math.max(0, Math.min(255, rgb.b * factor))
        };
    }

    init() {
        this.particles = [];

        for (let i = 0; i < this.numberOfParticles; i++) {
            this.particles.push({
                x: Math.random() * BANNER_WIDTH,
                y: Math.random() * BANNER_HEIGHT,
                size: Math.random() * 3 + 1,
                speedX: (Math.random() - 0.5) * 0.3,
                speedY: (Math.random() - 0.5) * 0.3,
                opacity: Math.random() * this.particleOpacity + 0.1,
                color: this.colors[Math.floor(Math.random() * this.colors.length)]
            });
        }
    }

    updateParticle(particle) {
        if (this.isPaused) return;

        particle.x += particle.speedX;
        particle.y += particle.speedY;

        // Wrap around screen edges
        if (particle.x > BANNER_WIDTH) particle.x = 0;
        if (particle.x < 0) particle.x = BANNER_WIDTH;
        if (particle.y > BANNER_HEIGHT) particle.y = 0;
        if (particle.y < 0) particle.y = BANNER_HEIGHT;
    }

    // Match the canvas to the pixels it covers on screen, so the preview stays sharp
    resizeCanvas() {
        const ratio = window.devicePixelRatio || 1;
        const width = Math.round(this.canvas.clientWidth * ratio);
        const height = Math.round(this.canvas.clientHeight * ratio);
        if (width && height && (this.canvas.width !== width || this.canvas.height !== height)) {
            this.canvas.width = width;
            this.canvas.height = height;
        }
    }

    animate() {
        this.resizeCanvas();
        this.particles.forEach(particle => this.updateParticle(particle));

        this.ctx.setTransform(this.canvas.width / BANNER_WIDTH, 0, 0, this.canvas.height / BANNER_HEIGHT, 0, 0);
        renderBanner(this.ctx, this);

        this.animationId = requestAnimationFrame(() => this.animate());
    }

    pause() {
        this.isPaused = true;
    }

    resume() {
        this.isPaused = false;
    }

    // Update methods for controls
    updateDensity(newDensity) {
        this.numberOfParticles = parseInt(newDensity);
        this.init();
    }

    updateParticleOpacity(newOpacity) {
        this.particleOpacity = parseFloat(newOpacity);
        // Update existing particles
        this.particles.forEach(particle => {
            particle.opacity = Math.random() * this.particleOpacity + 0.1;
        });
    }

    updateConnectionOpacity(newOpacity) {
        this.connectionOpacity = parseFloat(newOpacity);
    }

    // Connections first, so the particles lie on top of them
    draw(ctx) {
        const connectionColor = this.getConnectionColor();
        ctx.strokeStyle = connectionColor;
        ctx.lineWidth = 1.5;

        for (let i = 0; i < this.particles.length; i++) {
            for (let j = i + 1; j < this.particles.length; j++) {
                const dx = this.particles[i].x - this.particles[j].x;
                const dy = this.particles[i].y - this.particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < 120) {
                    ctx.beginPath();
                    ctx.globalAlpha = (120 - distance) / 120 * this.connectionOpacity;
                    ctx.moveTo(this.particles[i].x, this.particles[i].y);
                    ctx.lineTo(this.particles[j].x, this.particles[j].y);
                    ctx.stroke();
                }
            }
        }

        this.particles.forEach(particle => {
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            ctx.fillStyle = particle.color;
            ctx.globalAlpha = particle.opacity;
            ctx.fill();
        });

        ctx.globalAlpha = 1.0;
    }
}

// Color helpers for readable text
const WHITE = {r: 255, g: 255, b: 255};
const NEAR_BLACK = {r: 11, g: 11, b: 11};

function mixRgb(from, to, amount) {
    return {
        r: Math.round(from.r + (to.r - from.r) * amount),
        g: Math.round(from.g + (to.g - from.g) * amount),
        b: Math.round(from.b + (to.b - from.b) * amount)
    };
}

function cssRgb(rgb) {
    return `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
}

// Relative luminance and contrast ratio as defined by WCAG
function luminance(rgb) {
    const channel = value => {
        const c = value / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * channel(rgb.r) + 0.7152 * channel(rgb.g) + 0.0722 * channel(rgb.b);
}

function contrast(a, b) {
    const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y);
    return (light + 0.05) / (dark + 0.05);
}

// Lowest contrast of a color against all given backgrounds
function worstContrast(color, backgrounds) {
    return Math.min(...backgrounds.map(background => contrast(color, background)));
}

// White or near black, whichever reads better
function textColor(backgrounds) {
    return worstContrast(WHITE, backgrounds) >= worstContrast(NEAR_BLACK, backgrounds) ? WHITE : NEAR_BLACK;
}

// Keep the chosen color, lightened or darkened only as far as needed to reach the contrast
function readableColor(color, backgrounds, minimum = 4.5) {
    const target = textColor(backgrounds);
    for (let amount = 0; amount < 1; amount += 0.05) {
        const candidate = mixRgb(color, target, amount);
        if (worstContrast(candidate, backgrounds) >= minimum) return candidate;
    }
    return target;
}

// Both ends of the background as seen on the banner, the opacity fades it towards white
function bannerBackgrounds() {
    const alpha = parseFloat(document.getElementById('gradientOpacity').value);
    return ['gradientColorLeft', 'gradientColorRight'].map(
        id => mixRgb(WHITE, hexToRgb(document.getElementById(id).value), alpha));
}

// The one renderer for preview and export
function renderBanner(ctx, particles) {
    const colorLeft = hexToRgb(document.getElementById('gradientColorLeft').value);
    const colorRight = hexToRgb(document.getElementById('gradientColorRight').value);
    const colorMiddle = mixRgb(colorLeft, colorRight, 0.5);
    const alpha = parseFloat(document.getElementById('gradientOpacity').value);

    // White base, the background opacity fades only the gradient
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, BANNER_WIDTH, BANNER_HEIGHT);

    const gradient = ctx.createLinearGradient(0, 0, BANNER_WIDTH, BANNER_HEIGHT);
    gradient.addColorStop(0, cssRgb(colorLeft));
    gradient.addColorStop(0.5, cssRgb(colorMiddle));
    gradient.addColorStop(1, cssRgb(colorRight));
    ctx.globalAlpha = alpha;
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, BANNER_WIDTH, BANNER_HEIGHT);
    ctx.globalAlpha = 1;

    particles.draw(ctx);

    if (document.getElementById('showText').checked) {
        // Background color as seen at a point of the gradient
        const backgroundAt = (x, y) => {
            const t = (x * BANNER_WIDTH + y * BANNER_HEIGHT) / (BANNER_WIDTH ** 2 + BANNER_HEIGHT ** 2);
            return mixRgb(WHITE, mixRgb(colorLeft, colorRight, t), alpha);
        };
        const outline = ctx.createLinearGradient(0, 0, BANNER_WIDTH, BANNER_HEIGHT);
        [colorLeft, colorMiddle, colorRight].forEach(
            (color, index) => outline.addColorStop(index / 2, cssRgb(mixRgb(WHITE, color, alpha))));
        drawBannerText(ctx, backgroundAt, outline);
    }
}

function drawBannerText(ctx, backgroundAt, outline) {
    const value = id => document.getElementById(id).value;
    const themeLight = hexToRgb(value('themeLight'));
    const align = value('textAlign');
    const verticalAlign = value('textVerticalAlign');
    const font = BANNER_FONTS[value('fontFamily')] ?? BANNER_FONTS.sans;

    // Only filled lines take part in the layout
    const lines = [
        {text: BannerConfig.title, weight: 'bold', size: 72,
            color: backgrounds => readableColor(themeLight, backgrounds)},
        {text: BannerConfig.subtitle, weight: 'normal', size: 32, color: textColor}
    ].filter(line => line.text.trim() !== '');
    if (lines.length === 0) return;

    const gap = parseInt(value('textGap'), 10);
    const height = lines.reduce((sum, line) => sum + line.size, 0) + gap * (lines.length - 1);
    let top = (BANNER_HEIGHT - height) / 2;
    if (verticalAlign === 'top') top = 44;
    if (verticalAlign === 'bottom') top = BANNER_HEIGHT - 44 - height;

    // Inside the safe zone. LinkedIn's profile photo covers the lower left corner
    const left = align === 'left' && top + height > 290 ? 230 : 120;
    const right = BANNER_WIDTH - 120;
    const anchor = {left, center: BANNER_WIDTH / 2, right}[align];
    const maxWidth = align === 'center' ? right - 120 : right - left;

    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';

    let y = top;
    lines.forEach(line => {
        // Shrink long texts until they fit
        ctx.font = `${line.weight} ${line.size}px ${font}`;
        const size = line.size * Math.min(1, maxWidth / ctx.measureText(line.text).width);
        line.font = `${line.weight} ${size}px ${font}`;
        line.y = y + line.size / 2;
        line.outlineWidth = size / 6;
        y += line.size + gap;

        ctx.font = line.font;
        const width = ctx.measureText(line.text).width;
        const start = anchor - {left: 0, center: width / 2, right: width}[align];
        const backgrounds = [0, width / 2, width].flatMap(dx => [-size / 2, size / 2].map(
            dy => backgroundAt(start + dx, line.y + dy)));
        line.fill = cssRgb(line.color(backgrounds));
    });

    // All outlines first, so that they never cover the other line
    ctx.strokeStyle = outline;
    lines.forEach(line => {
        ctx.font = line.font;
        ctx.lineWidth = line.outlineWidth;
        ctx.strokeText(line.text, anchor, line.y);
    });
    lines.forEach(line => {
        ctx.font = line.font;
        ctx.fillStyle = line.fill;
        ctx.fillText(line.text, anchor, line.y);
    });
}

// Initialize particle system and config
let particleSystem;
window.addEventListener('load', () => {
    // Load banner config first
    BannerConfig.loadConfig();

    // Initialize form fields with loaded config
    const titleInput = document.getElementById('bannerTitle');
    const subtitleInput = document.getElementById('bannerSubtitle');

    if (titleInput) titleInput.value = BannerConfig.title;
    if (subtitleInput) subtitleInput.value = BannerConfig.subtitle;

    // Update banner display
    BannerConfig.updateBannerText();
    renderPresetButtons();
    document.getElementById('design').value = document.documentElement.dataset.theme;

    // Initialize particle system with HTML default values first
    const initialDensity = document.getElementById('particleDensity').value;
    particleSystem = new LinkedInBannerParticleSystem();
    particleSystem.updateDensity(initialDensity); // Set to HTML default

    // Then load saved settings (which may override defaults)
    loadSettings();
    applySharedLink();
});

// Banner text configuration functions
function updateBannerTitle(value) {
    BannerConfig.title = value;
    BannerConfig.updateBannerText();
    BannerConfig.saveConfig();
}

function updateBannerSubtitle(value) {
    BannerConfig.subtitle = value;
    BannerConfig.updateBannerText();
    BannerConfig.saveConfig();
}

// Control functions
function toggleText() {
    autoSaveSettings();
}

function toggleProfilePhoto() {
    const profileSection = document.getElementById('profileSection');
    const checkbox = document.getElementById('showProfilePhoto');
    profileSection.style.display = checkbox.checked ? 'block' : 'none';
    autoSaveSettings();
}

function updateTextGap(value) {
    document.getElementById('textGapValue').textContent = value;
    autoSaveSettings();
}

// The value of the HTML, also for select elements
function defaultValue(input) {
    return input.options ? [...input.options].find(option => option.defaultSelected).value : input.defaultValue;
}

function autoSaveSettings() {
    updateActivePreset();
    // Debounced auto-save to prevent excessive localStorage writes
    clearTimeout(window.autoSaveTimer);
    window.autoSaveTimer = setTimeout(() => {
        localStorage.setItem('linkedinBannerSettings', JSON.stringify(collectSettings()));
    }, 500);
}

function updateDensity(value) {
    document.getElementById('densityValue').textContent = value;
    if (particleSystem) {
        particleSystem.updateDensity(value);
    }
    autoSaveSettings();
}

function updateOpacity(value) {
    document.getElementById('opacityValue').textContent = value;
    if (particleSystem) {
        particleSystem.updateParticleOpacity(value);
    }
    autoSaveSettings();
}

function updateConnectionOpacity(value) {
    document.getElementById('connectionOpacityValue').textContent = value;
    if (particleSystem) {
        particleSystem.updateConnectionOpacity(value);
    }
    autoSaveSettings();
}

function updateGradientOpacity(value) {
    document.getElementById('gradientOpacityValue').textContent = value;
    if (particleSystem && particleSystem.useThemeColors) {
        particleSystem.updateParticleColors();
    }
    autoSaveSettings();
}

function updateGradientColors() {
    // Both color modes depend on the background
    if (particleSystem) {
        particleSystem.updateParticleColors();
    }

    autoSaveSettings();
}

function updateThemeColors() {
    const themeDark = document.getElementById('themeDark').value;
    const themeMedium = document.getElementById('themeMedium').value;
    const themeLight = document.getElementById('themeLight').value;

    // Update particle colors if theme color mode is active
    if (particleSystem && particleSystem.useThemeColors) {
        particleSystem.updateParticleColors();
    }

    // Save theme settings
    autoSaveSettings();
}

// Toggle between gradient and theme colors for particles
function toggleParticleColorMode() {
    const checkbox = document.getElementById('useThemeColorsForParticles');
    const explanation = document.getElementById('colorModeExplanation');
    const useThemeColors = checkbox.checked;

    if (particleSystem) {
        particleSystem.setColorMode(useThemeColors);
    }

    // Update explanation text
    if (useThemeColors) {
        explanation.innerHTML = '<small>Partikel verwenden die Theme-Farben. Hintergrund behält seine Gradient-Farben.</small>';
    } else {
        explanation.innerHTML = '<small>Partikel verwenden Farben basierend auf dem Hintergrund-Gradient.</small>';
    }

    autoSaveSettings();
}

function hexToRgb(hex) {
    // Handle both #ffffff and ffffff formats
    const cleanHex = hex.replace('#', '');
    const result = /^([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(cleanHex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : {r: 194, g: 194, b: 196}; // Default to #c2c2c4 if parsing fails
}

// Color presets: background (left, right), theme (dark, medium, light) and particles
const PRESETS = [
    {name: 'Ozean', background: ['#0b1f33', '#14556b'], theme: ['#0f2f45', '#17506b', '#4fb3d9'], particles: [100, 0.5, 0.5]},
    {name: 'Wald', background: ['#0f2418', '#2f5d43'], theme: ['#17351f', '#255235', '#7bc47f'], particles: [80, 0.5, 0.4]},
    {name: 'Violett', background: ['#1c1233', '#4b2a73'], theme: ['#2a1a4a', '#46297a', '#b794f4'], particles: [120, 0.6, 0.5]},
    {name: 'Abendrot', background: ['#3b1425', '#8a3b24'], theme: ['#4a1c22', '#7a2e27', '#f6ad55'], particles: [70, 0.6, 0.3]},
    {name: 'Graphit', background: ['#111111', '#3a3a3a'], theme: ['#222222', '#3d3d3d', '#e5e5e5'], particles: [60, 0.4, 0.3]},
    {name: 'Hell', background: ['#f8fafc', '#cbd5e1'], theme: ['#1e293b', '#334155', '#1d4ed8'], particles: [80, 0.7, 0.6], themeParticles: true}
];

const LOOK_INPUTS = ['gradientColorLeft', 'gradientColorRight', 'themeDark', 'themeMedium', 'themeLight',
    'particleDensity', 'particleOpacity', 'connectionOpacity', 'gradientOpacity'];
const LAYOUT_INPUTS = ['textAlign', 'textVerticalAlign', 'textGap', 'fontFamily'];
const SHARED_INPUTS = [...LOOK_INPUTS, ...LAYOUT_INPUTS, 'useThemeColorsForParticles', 'showText'];

// Apply the colors and particle options currently in the controls
function applyLook() {
    const value = id => document.getElementById(id).value;
    updateDensity(value('particleDensity'));
    updateOpacity(value('particleOpacity'));
    updateConnectionOpacity(value('connectionOpacity'));
    updateGradientOpacity(value('gradientOpacity'));
    updateGradientColors();
    updateThemeColors();
    toggleParticleColorMode();
}

function applyPreset(preset) {
    const values = [...preset.background, ...preset.theme, ...preset.particles, 1];
    LOOK_INPUTS.forEach((id, index) => document.getElementById(id).value = values[index]);
    document.getElementById('useThemeColorsForParticles').checked = preset.themeParticles ?? false;
    applyLook();
}

// Back to the values of the HTML, texts and display options stay
function restoreDefaultLook() {
    LOOK_INPUTS.forEach(id => {
        const input = document.getElementById(id);
        input.value = input.defaultValue;
    });
    document.getElementById('useThemeColorsForParticles').checked = false;
    applyLook();
}

// Mark the preset whose colors and particle options are all still set
function updateActivePreset() {
    const current = [...LOOK_INPUTS.map(id => document.getElementById(id).value),
        document.getElementById('useThemeColorsForParticles').checked];

    document.querySelectorAll('.preset').forEach((button, index) => {
        const preset = PRESETS[index];
        const values = [...preset.background, ...preset.theme, ...preset.particles, 1, preset.themeParticles ?? false];
        const active = values.every((value, i) => String(value) === String(current[i]));
        button.setAttribute('aria-pressed', active);
    });
}

// The link carries look and layout, never the texts. It uses the part after '#', which no server gets to see
function shareLink() {
    const params = new URLSearchParams();
    SHARED_INPUTS.forEach(id => {
        const input = document.getElementById(id);
        params.set(id, input.type === 'checkbox' ? Number(input.checked) : input.value);
    });
    return `${location.origin}${location.pathname}#${params}`;
}

async function copyShareLink() {
    const link = shareLink();
    try {
        await navigator.clipboard.writeText(link);
        alert('Link kopiert! Er enthält Farben und Layout, aber keine Texte.');
    } catch (e) {
        prompt('Link zum Kopieren:', link);
    }
}

function applySharedLink() {
    const params = new URLSearchParams(location.hash.slice(1));
    const shared = SHARED_INPUTS.filter(id => params.has(id));
    if (shared.length === 0) return;

    // The link is used once, a reload keeps later changes
    history.replaceState(null, '', location.pathname + location.search);
    if (!confirm('Farben und Layout aus dem Link übernehmen?')) return;

    shared.forEach(id => {
        const input = document.getElementById(id);
        const value = params.get(id);
        if (input.type === 'checkbox') input.checked = value === '1';
        else if (input.type === 'color' && !/^#[0-9a-f]{6}$/i.test(value)) return;
        else if (input.options && ![...input.options].some(option => option.value === value)) return;
        else input.value = value; // ranges keep themselves within their limits
    });
    updateTextGap(document.getElementById('textGap').value);
    toggleText();
    applyLook();
}

window.addEventListener('hashchange', applySharedLink);

function renderPresetButtons() {
    document.getElementById('presetList').append(...PRESETS.map(preset => {
        const button = document.createElement('button');
        button.className = 'preset';
        button.style.background = `linear-gradient(135deg, ${preset.background.join(', ')})`;
        if (preset.themeParticles) {
            button.style.color = preset.theme[0];
            button.style.textShadow = 'none';
        }

        const dot = document.createElement('span');
        dot.className = 'preset-dot';
        dot.style.background = preset.theme[2];

        button.append(preset.name, dot);
        button.addEventListener('click', () => applyPreset(preset));
        return button;
    }));
}

function rgbToHsl({r, g, b}) {
    const max = Math.max(r, g, b) / 255;
    const min = Math.min(r, g, b) / 255;
    const l = (max + min) / 2;
    const d = max - min;
    if (d === 0) return {h: 0, s: 0, l};

    const s = d / (1 - Math.abs(2 * l - 1));
    let h;
    if (max === r / 255) h = ((g - b) / 255 / d + 6) % 6;
    else if (max === g / 255) h = (b - r) / 255 / d + 2;
    else h = (r - g) / 255 / d + 4;
    return {h: h * 60, s: Math.min(1, s), l};
}

function hslToHex(h, s, l) {
    const channel = n => {
        const k = (n + h / 30) % 12;
        const value = l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
        return Math.round(value * 255).toString(16).padStart(2, '0');
    };
    return `#${channel(0)}${channel(8)}${channel(4)}`;
}

// Most frequent color of the image, preferring colorful ones over white, grey and black
function mainColor(pixels) {
    const buckets = new Map();
    for (let i = 0; i < pixels.length; i += 4) {
        if (pixels[i + 3] < 128) continue;

        const rgb = {r: pixels[i], g: pixels[i + 1], b: pixels[i + 2]};
        const {s, l} = rgbToHsl(rgb);
        const weight = 0.05 + s * (1 - Math.abs(2 * l - 1));
        const key = `${rgb.r >> 5},${rgb.g >> 5},${rgb.b >> 5}`;
        const bucket = buckets.get(key) ?? {weight: 0, count: 0, r: 0, g: 0, b: 0};
        bucket.weight += weight;
        bucket.count += 1;
        bucket.r += rgb.r;
        bucket.g += rgb.g;
        bucket.b += rgb.b;
        buckets.set(key, bucket);
    }

    const best = [...buckets.values()].sort((a, b) => b.weight - a.weight)[0];
    return best && {r: best.r / best.count, g: best.g / best.count, b: best.b / best.count};
}

// Derive a dark background and matching theme colors from an image, which stays in the browser
async function applyImageColors(input) {
    const file = input.files[0];
    input.value = ''; // choosing the same file again has to work
    if (!file) return;

    let color;
    try {
        const image = await createImageBitmap(file);
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 64;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(image, 0, 0, 64, 64);
        color = mainColor(ctx.getImageData(0, 0, 64, 64).data);
    } catch (e) {
        console.error('Error reading image:', e);
    }
    if (!color) {
        alert('Aus diesem Bild konnten keine Farben gelesen werden.');
        return;
    }

    const {h, s} = rgbToHsl(color);
    const saturation = Math.min(s, 0.6);
    applyPreset({
        background: [hslToHex(h, saturation, 0.1), hslToHex(h, saturation, 0.27)],
        theme: [hslToHex(h, saturation, 0.17), hslToHex(h, saturation, 0.27), hslToHex(h, saturation, 0.68)],
        particles: [100, 0.5, 0.5]
    });
}

// Page design, saved per browser and independent of the banner settings
function updateDesign(design) {
    document.documentElement.dataset.theme = design;
    localStorage.setItem('linkedinBannerDesign', design);
}

// Local Storage functions
function collectSettings() {
    return {
        showBannerText: document.getElementById('showText').checked,
        showProfilePhoto: document.getElementById('showProfilePhoto').checked,
        showSafeZone: document.getElementById('showSafeZone').checked,
        pauseAnimation: document.getElementById('pauseAnimation').checked,
        particleDensity: document.getElementById('particleDensity').value,
        particleOpacity: document.getElementById('particleOpacity').value,
        connectionOpacity: document.getElementById('connectionOpacity').value,
        gradientOpacity: document.getElementById('gradientOpacity').value,
        gradientColorLeft: document.getElementById('gradientColorLeft').value,
        gradientColorRight: document.getElementById('gradientColorRight').value,
        themeDark: document.getElementById('themeDark').value,
        themeMedium: document.getElementById('themeMedium').value,
        themeLight: document.getElementById('themeLight').value,
        useThemeColorsForParticles: document.getElementById('useThemeColorsForParticles').checked,
        ...Object.fromEntries(LAYOUT_INPUTS.map(id => [id, document.getElementById(id).value]))
    };
}

function saveSettings() {
    localStorage.setItem('linkedinBannerSettings', JSON.stringify(collectSettings()));
    alert('Einstellungen gespeichert!');
}

function loadSettings() {
    const saved = localStorage.getItem('linkedinBannerSettings');

    if (saved) {
        try {
            const settings = JSON.parse(saved);

            // The former key showText is ignored: it was auto-saved as false on every visit, when off was the default
            document.getElementById('showText').checked = settings.showBannerText ?? true;
            document.getElementById('showProfilePhoto').checked = settings.showProfilePhoto || false;
            document.getElementById('showSafeZone').checked = settings.showSafeZone ?? true;
            document.getElementById('pauseAnimation').checked = settings.pauseAnimation ?? false;
            document.getElementById('particleDensity').value = settings.particleDensity || 100;
            document.getElementById('particleOpacity').value = settings.particleOpacity || 0.5;
            document.getElementById('connectionOpacity').value = settings.connectionOpacity || 0.5;
            document.getElementById('gradientOpacity').value = settings.gradientOpacity || 1;
            document.getElementById('gradientColorLeft').value = settings.gradientColorLeft || '#1f2430';
            document.getElementById('gradientColorRight').value = settings.gradientColorRight || '#454d5d';
            document.getElementById('themeDark').value = settings.themeDark || '#422121';
            document.getElementById('themeMedium').value = settings.themeMedium || '#5a2c2c';
            document.getElementById('themeLight').value = settings.themeLight || '#8b4545';
            document.getElementById('useThemeColorsForParticles').checked = settings.useThemeColorsForParticles || false;

            LAYOUT_INPUTS.forEach(id => {
                const input = document.getElementById(id);
                input.value = settings[id] ?? defaultValue(input);
            });
            updateTextGap(document.getElementById('textGap').value);

            // Apply the loaded settings
            toggleText();
            toggleProfilePhoto();
            toggleSafeZone();
            toggleAnimation();
            updateDensity(settings.particleDensity || 100);
            updateOpacity(settings.particleOpacity || 0.5);
            updateConnectionOpacity(settings.connectionOpacity || 0.5);
            updateGradientOpacity(settings.gradientOpacity || 1);
            updateGradientColors();
            updateThemeColors();
            toggleParticleColorMode(); // Apply particle color mode
        } catch (e) {
            console.error('Error loading settings:', e);
            initializeFromHtmlDefaults();
        }
    } else {
        // No saved settings, initialize from HTML defaults
        initializeFromHtmlDefaults();
    }
}

function initializeFromHtmlDefaults() {
    // Read current HTML values and apply them
    const density = document.getElementById('particleDensity').value;
    const particleOpacity = document.getElementById('particleOpacity').value;
    const connectionOpacity = document.getElementById('connectionOpacity').value;
    const gradientOpacity = document.getElementById('gradientOpacity').value;

    updateDensity(density);
    updateOpacity(particleOpacity);
    updateConnectionOpacity(connectionOpacity);
    updateGradientOpacity(gradientOpacity);
    updateGradientColors();
    updateThemeColors();
    toggleText(); // Initialize text display
    toggleProfilePhoto(); // Initialize profile photo display
    toggleSafeZone(); // Initialize safe zone display
    toggleAnimation(); // Initialize animation state
    toggleParticleColorMode(); // Initialize particle color mode
}

function resetSettings() {
    if (confirm('Alle Einstellungen zurücksetzen?')) {
        localStorage.removeItem('linkedinBannerSettings');
        localStorage.removeItem('linkedinBannerConfig');
        localStorage.removeItem('linkedinBannerDesign');
        location.reload();
    }
}

// Export functions
function exportBanner(format = 'png') {
    if (!particleSystem) return;

    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = BANNER_WIDTH;
    exportCanvas.height = BANNER_HEIGHT;
    renderBanner(exportCanvas.getContext('2d'), particleSystem);

    // Download with selected format and high quality
    const mimeType = format === 'jpg' ? 'image/jpeg' : 'image/png';
    const quality = format === 'jpg' ? 0.95 : undefined; // High quality for JPG

    exportCanvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const titleSlug = BannerConfig.title.trim().toLowerCase().replace(/\s+/g, '-');
        a.download = `${titleSlug ? `linkedin-banner-${titleSlug}` : 'linkedin-banner'}.${format}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }, mimeType, quality);
}

function captureFullCanvas() {
    // Use html2canvas or similar library for full DOM capture
    alert('Für Vollbild-Screenshots verwenden Sie bitte die Entwicklertools Ihres Browsers oder ein Screenshot-Tool.');
}

function toggleSafeZone() {
    const safeZone = document.getElementById('safeZone');
    const checkbox = document.getElementById('showSafeZone');
    safeZone.style.display = checkbox.checked ? 'block' : 'none';
    autoSaveSettings();
}

function toggleAnimation() {
    const checkbox = document.getElementById('pauseAnimation');
    if (particleSystem) {
        if (checkbox.checked) {
            particleSystem.pause();
        } else {
            particleSystem.resume();
        }
    }
    autoSaveSettings();
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 's') {
        e.preventDefault();
        exportBanner();
    }

    // Only handle space bar if user is not typing in input fields
    if (e.key === ' ' && !['INPUT', 'TEXTAREA'].includes(e.target.tagName)) {
        e.preventDefault();
        document.getElementById('pauseAnimation').click();
    }
});
