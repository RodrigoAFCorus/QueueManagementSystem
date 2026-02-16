let refreshInterval = null;
let API_CONFIG = null;


// =====================
// NUEVA FUNCIÓN: Aplicar escala de fuente
// =====================
function aplicarEscalaFuente(escala) {
    document.documentElement.style.setProperty('--font-scale', escala);
    console.log(`✅ Font scale applied: ${escala}`);
}

// =====================
// MODIFICADA: mostrarConfigModal
// =====================
function mostrarConfigModal() {
    const modal = document.getElementById('config-modal');
    const config = obtenerConfiguracionGuardada();
    
    // Fill form with current values
    document.getElementById('config-api-url').value = config.API_URL || '';
    document.getElementById('config-api-token').value = config.API_TOKEN || '';
    document.getElementById('config-refresh-interval').value = config.refreshInterval || 30;
    document.getElementById('config-font-scale').value = config.fontScale || 1.0; // NUEVO
    
    modal.style.display = 'flex';
    document.getElementById('config-api-url').focus();
}

function cerrarConfigModal() {
    document.getElementById('config-modal').style.display = 'none';
    document.getElementById('config-status').style.display = 'none';
    document.getElementById('config-status').className = 'config-status';
}

// =====================
// MODIFICADA: obtenerConfiguracionGuardada
// =====================
function obtenerConfiguracionGuardada() {
    try {
        const saved = localStorage.getItem('queue_config');
        if (saved) {
            return JSON.parse(saved);
        }
    } catch (error) {
        console.error('Error loading saved configuration:', error);
    }
    return { API_URL: '', API_TOKEN: '', refreshInterval: 30, fontScale: 1.0 }; // MODIFICADO
}
// =====================
// MODIFICADA: guardarConfiguracion
// =====================
async function guardarConfiguracion() {
    const url = document.getElementById('config-api-url').value.trim();
    const token = document.getElementById('config-api-token').value.trim();
    const interval = parseInt(document.getElementById('config-refresh-interval').value) || 30;
    const fontScale = parseFloat(document.getElementById('config-font-scale').value) || 1.0; // NUEVO
    
    // Validations
    if (!url) {
        mostrarErrorConfig('Please enter the API URL');
        return;
    }
    
    if (!token) {
        mostrarErrorConfig('Please enter the API Token');
        return;
    }
    
    if (interval < 5 || interval > 300) {
        mostrarErrorConfig('The interval must be between 5 and 300 seconds');
        return;
    }
    
    // NUEVA VALIDACIÓN
    if (fontScale < 0 ) {
        mostrarErrorConfig('Font scale must be between 0');
        return;
    }
    
    // Create configuration object
    const config = {
        API_URL: url,
        API_TOKEN: token,
        refreshInterval: interval,
        fontScale: fontScale, // NUEVO
        lastUpdated: new Date().toISOString()
    };
    
    // Save to localStorage
    localStorage.setItem('queue_config', JSON.stringify(config));
    localStorage.setItem('config_source', 'manual');
    
    // Update current configuration
    API_CONFIG = config;
    
    // NUEVO: Aplicar la escala de fuente inmediatamente
    aplicarEscalaFuente(fontScale);
    
    // Restart refresh interval
    if (refreshInterval) {
        clearInterval(refreshInterval);
    }
    refreshInterval = setInterval(cargarDatos, config.refreshInterval * 1000);
    
    // Show success
    mostrarExitoConfig('✅ Configuration saved successfully. Reloading...');
    
    // MODIFICADO: Recargar la página después de 1 segundo
    setTimeout(() => {
        window.location.reload();
    }, 1000);
}
function mostrarExitoConfig(mensaje) {
    const status = document.getElementById('config-status');
    status.textContent = mensaje;
    status.className = 'config-status success';
    status.style.display = 'block';
}

function mostrarErrorConfig(mensaje) {
    const status = document.getElementById('config-status');
    status.textContent = mensaje;
    status.className = 'config-status error';
    status.style.display = 'block';
}
// =====================
// MODIFICADA: configurarEventListeners
// =====================
function configurarEventListeners() {
    // Configuration button in footer
    document.getElementById('config-btn-footer').addEventListener('click', mostrarConfigModal);
    
    // Modal buttons
    document.getElementById('config-save-btn').addEventListener('click', guardarConfiguracion);
    document.getElementById('config-cancel-btn').addEventListener('click', cerrarConfigModal);
    document.querySelector('.config-modal-close').addEventListener('click', cerrarConfigModal);
    
    // Close modal when clicking outside
    document.getElementById('config-modal').addEventListener('click', function(e) {
        if (e.target === this) {
            cerrarConfigModal();
        }
    });
    
    // Pressing Enter in inputs saves configuration
    document.getElementById('config-api-url').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') guardarConfiguracion();
    });
    
    document.getElementById('config-api-token').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') guardarConfiguracion();
    });
    
    // NUEVO: También para los nuevos campos
    document.getElementById('config-refresh-interval').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') guardarConfiguracion();
    });
    
    document.getElementById('config-font-scale').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') guardarConfiguracion();
    });
}

// =====================
// EXISTING FUNCTIONS (SLIGHTLY MODIFIED)
// =====================

async function cargarConfiguracion() {
    try {
        // First try localStorage (manual configuration)
        const savedConfig = obtenerConfiguracionGuardada();
        
        if (savedConfig.API_URL && savedConfig.API_TOKEN) {
            API_CONFIG = savedConfig;
            console.log('✅ Using saved manual configuration');
            return true;
        }
        
        // If no manual config, try external URL
        const externalUrl = "https://tu-servidor.com/config/queue-config.json";
        let response = await fetch(externalUrl, { cache: 'no-store' });
        
        if (!response.ok) {
            // Fallback to local config.json
            response = await fetch('config.json');
        }
        
        if (!response.ok) throw new Error('Could not load configuration');
        
        API_CONFIG = await response.json();
        
        if (!API_CONFIG.API_URL || !API_CONFIG.API_TOKEN) {
            throw new Error('Incomplete configuration');
        }
        
        // Save to localStorage (as backup)
        localStorage.setItem('queue_config_backup', JSON.stringify(API_CONFIG));
        localStorage.setItem('queue_config_timestamp', Date.now());
        
        return true;
    } catch (error) {
        console.error('Error loading configuration:', error);
        
        // Try using backup configuration
        try {
            const savedConfig = localStorage.getItem('queue_config_backup');
            const savedTime = localStorage.getItem('queue_config_timestamp');
            
            if (savedConfig && savedTime && (Date.now() - savedTime) < 86400000) {
                API_CONFIG = JSON.parse(savedConfig);
                console.log('Using backup configuration');
                return true;
            }
        } catch (e) {
            console.error('No backup configuration available');
        }
        
        // Show error but allow manual configuration
        document.getElementById("loading").innerHTML = `
            <div style="text-align: center;">
                <i class="fas fa-exclamation-circle" style="color: #dc3545; font-size: 2.5rem; margin-bottom: 15px;"></i>
                <p style="margin-top: 15px; font-size: 1.1rem;">Configuration Required</p>
                <small style="max-width: 300px; display: block; margin: 10px 0; color: #6c757d;">${error.message}</small>
                <button onclick="mostrarConfigModal()" style="
                    background: #36A956;
                    color: white;
                    border: none;
                    padding: 10px 20px;
                    border-radius: 6px;
                    margin-top: 15px;
                    cursor: pointer;
                    font-size: 0.95rem;
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                ">
                    <i class="fas fa-cog"></i> Configure Now
                </button>
            </div>
        `;
        return false;
    }
}

async function hacerPeticionAPI() {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
        const response = await fetch(API_CONFIG.API_URL, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${API_CONFIG.API_TOKEN}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({}),
            signal: controller.signal
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        return await response.json();
    } finally {
        clearTimeout(timeoutId);
    }
}

async function cargarDatos() {
    try {
        // If no configuration, try to load it
        if (!API_CONFIG) {
            const configCargada = await cargarConfiguracion();
            if (!configCargada) return;
        }

        const json = await hacerPeticionAPI();
        console.log("API RESPONSE:", json);
        const cola = json.data || json.queue || [];

        // UPDATE FIRST IN QUEUE
        const firstInQueueElement = document.getElementById("first-in-queue");
        if (cola.length > 0) {
            const primero = cola[0];
            document.getElementById("first-name").textContent = primero.name ?? "--";
            document.getElementById("first-position").textContent = primero.position_dlp ?? "--";
            document.getElementById("first-truck").textContent = primero.truck_plate ?? "--";
            firstInQueueElement.style.display = "block";
        } else {
            firstInQueueElement.style.display = "none";
        }

        // UPDATE THE 5 TABLE ROWS
        const filas = document.querySelectorAll('#table-body tr');
        
        for (let i = 0; i < 5; i++) {
            const fila = filas[i];
            if (i < cola.length - 1) {
                const item = cola[i + 1];
                fila.innerHTML = `
                    <td>${item.position_dlp ?? "--"}</td>
                    <td>${item.name ?? "--"}</td>
                    <td>${item.truck_plate ?? "--"}</td>
                `;
                
                if (i === 0) {
                    fila.classList.add('first-row');
                } else {
                    fila.classList.remove('first-row');
                }
            } else {
                fila.innerHTML = `
                    <td></td>
                    <td></td>
                    <td></td>
                    <td></td>
                `;
                fila.classList.remove('first-row');
            }
        }

        // SHOW TABLE, HIDE LOADING
        document.getElementById("loading").style.display = "none";
        document.getElementById("table-section").style.display = "flex";

        // UPDATE TIME
        const now = new Date();
        document.getElementById("last-update").textContent = 
            `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;

        // Update connection status
        document.querySelector('.connected').style.color = '#36A956';
        const intervalo = API_CONFIG.refreshInterval || 30;
        document.querySelector('.connection-status span').textContent = 
            `Connected - Updating every ${intervalo} seconds`;

    } catch (error) {
        console.error("❌ Error loading data:", error);
        mostrarErrorConexion(error.message);
        
        // Try reconnecting in 5 seconds
        setTimeout(cargarDatos, 5000);
    }
}

function mostrarErrorConexion(mensaje) {
    const loading = document.getElementById("loading");
    loading.innerHTML = `
        <div style="text-align: center; padding: 20px;">
            <i class="fas fa-exclamation-triangle" style="color: #dc3545; font-size: 2.5rem; margin-bottom: 15px;"></i>
            <p style="margin: 15px 0; font-size: 1.1rem;">Connection Error</p>
            <small style="display: block; margin: 10px 0; color: #6c757d; max-width: 300px; margin-left: auto; margin-right: auto;">${mensaje}</small>
            <button onclick="mostrarConfigModal()" style="
                background: #36A956;
                color: white;
                border: none;
                padding: 10px 20px;
                border-radius: 6px;
                margin-top: 15px;
                cursor: pointer;
                font-size: 0.95rem;
                display: inline-flex;
                align-items: center;
                gap: 8px;
            ">
                <i class="fas fa-cog"></i> Review Configuration
            </button>
        </div>
    `;
    loading.style.display = "flex";
    
    document.querySelector('.connected').style.color = '#dc3545';
    document.querySelector('.connection-status span').innerHTML = 
        'Connection error - <a href="#" onclick="mostrarConfigModal()" style="color: #36A956; text-decoration: none;">Reconfigure</a>';
}

// =====================
// MODIFICADA: initApp
// =====================
async function initApp() {
    // Configure event listeners first
    configurarEventListeners();
    
    // NUEVO: Aplicar escala de fuente guardada
    const config = obtenerConfiguracionGuardada();
    aplicarEscalaFuente(config.fontScale || 1.0);
    
    // Show loading immediately
    document.getElementById("loading").style.display = "flex";
    
    // Load configuration
    const configCargada = await cargarConfiguracion();
    if (!configCargada) return;
    
    // Load initial data
    await cargarDatos();
    
    // Set automatic refresh
    const intervalo = API_CONFIG.refreshInterval || 30;
    refreshInterval = setInterval(cargarDatos, intervalo * 1000);
    
    console.log('✅ App started with interval of', intervalo, 'seconds and font scale', config.fontScale || 1.0);
}

// Start when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}
