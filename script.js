// Configuration object for banner text
const BannerConfig = {
    title: 'Max Mustermann',
    subtitle: 'Senior Developer',

    // Update the banner display
    updateBannerText: function() {
        const titleElement = document.querySelector('.banner-title');
        const subtitleElement = document.querySelector('.banner-subtitle');

        if (titleElement) titleElement.textContent = this.title;
        if (subtitleElement) subtitleElement.textContent = this.subtitle;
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
                this.title = config.title || this.title;
                this.subtitle = config.subtitle || this.subtitle;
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

        // Colors matching the theme - brighter for better visibility
        this.colors = ['#6b4d4d', '#8b5a5a', '#5a3d3d'];

        this.init();
        this.animate();
    }

    init() {
        // Set canvas to exact LinkedIn banner dimensions
        this.canvas.width = 1584;
        this.canvas.height = 396;

        this.particles = [];

        for (let i = 0; i < this.numberOfParticles; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                size: Math.random() * 3 + 1,
                speedX: (Math.random() - 0.5) * 0.3,
                speedY: (Math.random() - 0.5) * 0.3,
                opacity: Math.random() * this.particleOpacity + 0.1,
                color: this.colors[Math.floor(Math.random() * this.colors.length)]
            });
        }
    }

    drawParticle(particle) {
        this.ctx.beginPath();
        this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        this.ctx.fillStyle = particle.color;
        this.ctx.globalAlpha = particle.opacity;
        this.ctx.fill();
    }

    updateParticle(particle) {
        if (this.isPaused) return;

        particle.x += particle.speedX;
        particle.y += particle.speedY;

        // Wrap around screen edges
        if (particle.x > this.canvas.width) particle.x = 0;
        if (particle.x < 0) particle.x = this.canvas.width;
        if (particle.y > this.canvas.height) particle.y = 0;
        if (particle.y < 0) particle.y = this.canvas.height;
    }

    drawConnections() {
        for (let i = 0; i < this.particles.length; i++) {
            for (let j = i + 1; j < this.particles.length; j++) {
                const dx = this.particles[i].x - this.particles[j].x;
                const dy = this.particles[i].y - this.particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < 120) {
                    this.ctx.beginPath();
                    this.ctx.strokeStyle = '#b86666'; // Brighter connection lines
                    this.ctx.globalAlpha = (120 - distance) / 120 * this.connectionOpacity;
                    this.ctx.lineWidth = 1.5; // Slightly thicker lines for better visibility
                    this.ctx.moveTo(this.particles[i].x, this.particles[i].y);
                    this.ctx.lineTo(this.particles[j].x, this.particles[j].y);
                    this.ctx.stroke();
                }
            }
        }
    }

    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw connections first (behind particles)
        this.drawConnections();

        // Update and draw particles
        this.particles.forEach(particle => {
            this.updateParticle(particle);
            this.drawParticle(particle);
        });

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

    // High-quality rendering method for export (DON'T clear - background already drawn)
    renderHighQuality(ctx, scale = 1) {
        // DON'T clear the canvas - background is already drawn

        // Draw connections with higher quality
        for (let i = 0; i < this.particles.length; i++) {
            for (let j = i + 1; j < this.particles.length; j++) {
                const dx = this.particles[i].x - this.particles[j].x;
                const dy = this.particles[i].y - this.particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < 120) {
                    ctx.beginPath();
                    ctx.strokeStyle = '#b86666';
                    ctx.globalAlpha = (120 - distance) / 120 * this.connectionOpacity;
                    ctx.lineWidth = 1.5; // Don't scale line width, use normal size
                    ctx.moveTo(this.particles[i].x, this.particles[i].y);
                    ctx.lineTo(this.particles[j].x, this.particles[j].y);
                    ctx.stroke();
                }
            }
        }

        // Draw particles with higher quality
        this.particles.forEach(particle => {
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2); // Don't scale particle size
            ctx.fillStyle = particle.color;
            ctx.globalAlpha = particle.opacity;
            ctx.fill();
        });

        // Reset global alpha
        ctx.globalAlpha = 1.0;
    }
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

    // Initialize particle system with HTML default values first
    const initialDensity = document.getElementById('particleDensity').value;
    particleSystem = new LinkedInBannerParticleSystem();
    particleSystem.updateDensity(initialDensity); // Set to HTML default

    // Then load saved settings (which may override defaults)
    loadSettings();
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
    const bannerContent = document.getElementById('bannerContent');
    const checkbox = document.getElementById('showText');
    bannerContent.style.display = checkbox.checked ? 'flex' : 'none';
    autoSaveSettings();
}

function toggleProfilePhoto() {
    const profileSection = document.getElementById('profileSection');
    const checkbox = document.getElementById('showProfilePhoto');
    profileSection.style.display = checkbox.checked ? 'block' : 'none';
    autoSaveSettings();
}

function autoSaveSettings() {
    // Debounced auto-save to prevent excessive localStorage writes
    clearTimeout(window.autoSaveTimer);
    window.autoSaveTimer = setTimeout(() => {
        const settings = {
            showText: document.getElementById('showText').checked,
            showProfilePhoto: document.getElementById('showProfilePhoto').checked,
            particleDensity: document.getElementById('particleDensity').value,
            particleOpacity: document.getElementById('particleOpacity').value,
            connectionOpacity: document.getElementById('connectionOpacity').value,
            gradientOpacity: document.getElementById('gradientOpacity').value,
            gradientColorLeft: document.getElementById('gradientColorLeft').value,
            gradientColorRight: document.getElementById('gradientColorRight').value,
            themeDark: document.getElementById('themeDark').value,
            themeMedium: document.getElementById('themeMedium').value,
            themeLight: document.getElementById('themeLight').value
        };
        localStorage.setItem('linkedinBannerSettings', JSON.stringify(settings));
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
    const bannerContainer = document.getElementById('bannerContainer');
    bannerContainer.style.opacity = value;
    autoSaveSettings();
}

function updateGradientColors() {
    const colorLeft = document.getElementById('gradientColorLeft').value;
    const colorRight = document.getElementById('gradientColorRight').value;
    const bannerContainer = document.getElementById('bannerContainer');

    // Create middle color by blending left and right
    const leftRgb = hexToRgb(colorLeft);
    const rightRgb = hexToRgb(colorRight);
    const middleRgb = {
        r: Math.round((leftRgb.r + rightRgb.r) / 2),
        g: Math.round((leftRgb.g + rightRgb.g) / 2),
        b: Math.round((leftRgb.b + rightRgb.b) / 2)
    };
    const middleColor = `rgb(${middleRgb.r}, ${middleRgb.g}, ${middleRgb.b})`;

    bannerContainer.style.background = `linear-gradient(135deg, ${colorLeft} 0%, ${middleColor} 50%, ${colorRight} 100%)`;
    autoSaveSettings();
}

function updateThemeColors() {
    const themeDark = document.getElementById('themeDark').value;
    const themeMedium = document.getElementById('themeMedium').value;
    const themeLight = document.getElementById('themeLight').value;

    // Update CSS variables
    document.documentElement.style.setProperty('--primary-dark', themeDark);
    document.documentElement.style.setProperty('--primary-medium', themeMedium);
    document.documentElement.style.setProperty('--primary-light', themeLight);

    // Update banner text display
    BannerConfig.updateBannerText();

    // Save theme settings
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

// Local Storage functions
function saveSettings() {
    const settings = {
        showText: document.getElementById('showText').checked,
        showProfilePhoto: document.getElementById('showProfilePhoto').checked,
        particleDensity: document.getElementById('particleDensity').value,
        particleOpacity: document.getElementById('particleOpacity').value,
        connectionOpacity: document.getElementById('connectionOpacity').value,
        gradientOpacity: document.getElementById('gradientOpacity').value,
        gradientColorLeft: document.getElementById('gradientColorLeft').value,
        gradientColorRight: document.getElementById('gradientColorRight').value,
        themeDark: document.getElementById('themeDark').value,
        themeMedium: document.getElementById('themeMedium').value,
        themeLight: document.getElementById('themeLight').value
    };
    localStorage.setItem('linkedinBannerSettings', JSON.stringify(settings));
    alert('Einstellungen gespeichert!');
}

function loadSettings() {
    const saved = localStorage.getItem('linkedinBannerSettings');

    if (saved) {
        try {
            const settings = JSON.parse(saved);

            document.getElementById('showText').checked = settings.showText || false;
            document.getElementById('showProfilePhoto').checked = settings.showProfilePhoto || false;
            document.getElementById('particleDensity').value = settings.particleDensity || 100;
            document.getElementById('particleOpacity').value = settings.particleOpacity || 1;
            document.getElementById('connectionOpacity').value = settings.connectionOpacity || 0.9;
            document.getElementById('gradientOpacity').value = settings.gradientOpacity || 1.0;
            document.getElementById('gradientColorLeft').value = settings.gradientColorLeft || '#c2c2c4';
            document.getElementById('gradientColorRight').value = settings.gradientColorRight || '#454d5d';
            document.getElementById('themeDark').value = settings.themeDark || '#422121';
            document.getElementById('themeMedium').value = settings.themeMedium || '#5a2c2c';
            document.getElementById('themeLight').value = settings.themeLight || '#8b4545';

            // Apply the loaded settings
            toggleText();
            toggleProfilePhoto();
            updateDensity(settings.particleDensity || 100);
            updateOpacity(settings.particleOpacity || 1);
            updateConnectionOpacity(settings.connectionOpacity || 0.9);
            updateGradientOpacity(settings.gradientOpacity || 1.0);
            updateGradientColors();
            updateThemeColors();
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
}

function resetSettings() {
    if (confirm('Alle Einstellungen zurücksetzen?')) {
        localStorage.removeItem('linkedinBannerSettings');
        localStorage.removeItem('linkedinBannerConfig');
        location.reload();
    }
}

// Export functions
function exportBanner(format = 'png') {
    const canvas = document.getElementById('bannerCanvas');
    const bannerContainer = document.getElementById('bannerContainer');

    // Temporarily hide safe zone
    const safeZone = document.getElementById('safeZone');
    const wasVisible = safeZone.style.display !== 'none';
    safeZone.style.display = 'none';

    // Check if text should be included
    const showText = document.getElementById('showText').checked;
    const gradientOpacity = document.getElementById('gradientOpacity').value;
    const colorLeft = document.getElementById('gradientColorLeft').value;
    const colorRight = document.getElementById('gradientColorRight').value;

    // Create a high-quality canvas for export (4x resolution for crisp quality)
    const exportCanvas = document.createElement('canvas');
    const scale = 4; // 4x resolution for ultra-crisp export
    exportCanvas.width = 1584 * scale;
    exportCanvas.height = 396 * scale;
    const exportCtx = exportCanvas.getContext('2d');

    // Enable highest quality rendering
    exportCtx.imageSmoothingEnabled = true;
    exportCtx.imageSmoothingQuality = 'high';
    exportCtx.scale(scale, scale);

    // Clear the canvas first and draw background
    exportCtx.clearRect(0, 0, 1584, 396);

    // Always fill with white base first
    exportCtx.fillStyle = 'white';
    exportCtx.fillRect(0, 0, 1584, 396);

    // Draw background gradient
    const gradient = exportCtx.createLinearGradient(0, 0, 1584, 396);
    const alpha = parseFloat(gradientOpacity);

    // Convert hex colors to RGB for opacity application
    const leftRgb = hexToRgb(colorLeft);
    const rightRgb = hexToRgb(colorRight);

    console.log('Export colors:', colorLeft, colorRight, 'Alpha:', alpha); // Debug

    const middleRgb = {
        r: Math.round((leftRgb.r + rightRgb.r) / 2),
        g: Math.round((leftRgb.g + rightRgb.g) / 2),
        b: Math.round((leftRgb.b + rightRgb.b) / 2)
    };

    gradient.addColorStop(0, `rgba(${leftRgb.r}, ${leftRgb.g}, ${leftRgb.b}, ${alpha})`);
    gradient.addColorStop(0.5, `rgba(${middleRgb.r}, ${middleRgb.g}, ${middleRgb.b}, ${alpha})`);
    gradient.addColorStop(1, `rgba(${rightRgb.r}, ${rightRgb.g}, ${rightRgb.b}, ${alpha})`);

    exportCtx.fillStyle = gradient;
    exportCtx.fillRect(0, 0, 1584, 396);

    // Render particles at high quality directly to export canvas
    if (particleSystem) {
        particleSystem.renderHighQuality(exportCtx, 1);
    }

    // Draw text overlay if enabled with high quality
    if (showText) {
        exportCtx.textAlign = 'center';
        exportCtx.textBaseline = 'middle';

        // Enable better text rendering
        exportCtx.textRenderingOptimization = 'optimizeQuality';

        // Main title with shadow for better quality
        exportCtx.fillStyle = document.getElementById('themeLight').value || '#8b4545';
        exportCtx.font = 'bold 72px Inter, Arial, sans-serif';
        exportCtx.shadowColor = 'rgba(0, 0, 0, 0.3)';
        exportCtx.shadowBlur = 4;
        exportCtx.shadowOffsetX = 2;
        exportCtx.shadowOffsetY = 2;
        exportCtx.fillText(BannerConfig.title, 792, 160);

        // Reset shadow for subtitle
        exportCtx.shadowColor = 'transparent';
        exportCtx.shadowBlur = 0;
        exportCtx.shadowOffsetX = 0;
        exportCtx.shadowOffsetY = 0;

        // Subtitle
        exportCtx.fillStyle = '#f8fafc';
        exportCtx.font = '32px Inter, Arial, sans-serif';
        exportCtx.shadowColor = 'rgba(0, 0, 0, 0.5)';
        exportCtx.shadowBlur = 2;
        exportCtx.shadowOffsetX = 1;
        exportCtx.shadowOffsetY = 1;
        exportCtx.fillText(BannerConfig.subtitle, 792, 236);

        // Reset shadow
        exportCtx.shadowColor = 'transparent';
        exportCtx.shadowBlur = 0;
        exportCtx.shadowOffsetX = 0;
        exportCtx.shadowOffsetY = 0;
    }

    // Download with selected format and high quality
    const mimeType = format === 'jpg' ? 'image/jpeg' : 'image/png';
    const quality = format === 'jpg' ? 0.95 : undefined; // High quality for JPG

    exportCanvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `linkedin-banner-${BannerConfig.title.toLowerCase().replace(/\s+/g, '-')}.${format}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }, mimeType, quality);

    // Restore safe zone visibility
    if (wasVisible) {
        safeZone.style.display = 'block';
    }
}

function captureFullCanvas() {
    // Use html2canvas or similar library for full DOM capture
    alert('Für Vollbild-Screenshots verwenden Sie bitte die Entwicklertools Ihres Browsers oder ein Screenshot-Tool.');
}

function toggleSafeZone() {
    const safeZone = document.getElementById('safeZone');
    const checkbox = document.getElementById('showSafeZone');
    safeZone.style.display = checkbox.checked ? 'block' : 'none';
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
}

function toggleRealSize() {
    const previewContainer = document.getElementById('bannerContainer').parentElement;
    const toggleButton = document.getElementById('realSizeToggle');
    const floatingControls = document.getElementById('realSizeControls');

    if (previewContainer.classList.contains('real-size')) {
        // Switch back to responsive scale
        previewContainer.classList.remove('real-size');
        toggleButton.textContent = 'Originalgröße anzeigen';
        floatingControls.style.display = 'none';

        // Scroll back to top of preview smoothly
        previewContainer.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
        });
    } else {
        // Switch to real size (1:1 scale)
        previewContainer.classList.add('real-size');
        toggleButton.textContent = 'Responsive Ansicht';
        floatingControls.style.display = 'block';

        // Small delay to let the transform apply, then scroll to controls
        setTimeout(() => {
            const controlsSection = document.querySelector('.controls');
            controlsSection.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }, 100);
    }
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 's') {
        e.preventDefault();
        exportBanner();
    }
    if (e.key === ' ') {
        e.preventDefault();
        document.getElementById('pauseAnimation').click();
    }
});
