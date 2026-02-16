let refreshInterval = null;
let currentConfig = null;

// =====================
// CONFIGURACIÓN
// =====================
async function cargarConfiguracion() {
    try {
        const res = await fetch("/api/config");
        const config = await res.json();
        currentConfig = config;
        
        // Aplicar escala de fuente
        document.documentElement.style.setProperty('--font-scale', config.FONT_SCALE || 1.0);
        
        console.log('✅ Configuración cargada:', config);
        return config;
    } catch (e) {
        console.error("Error cargando configuración:", e);
        document.documentElement.style.setProperty('--font-scale', 1.0);
        return { FONT_SCALE: 1.0, REFRESH_INTERVAL: 30 };
    }
}

function mostrarConfigModal() {
    const modal = document.getElementById('config-modal');
    
    // Cargar valores actuales
    if (currentConfig) {
        document.getElementById('config-api-url').value = currentConfig.API_URL || '';
        document.getElementById('config-api-token').value = currentConfig.API_TOKEN || '';
        document.getElementById('config-refresh-interval').value = currentConfig.REFRESH_INTERVAL || 30;
        document.getElementById('config-font-scale').value = currentConfig.FONT_SCALE || 1.0;
    }
    
    modal.style.display = 'flex';
    document.getElementById('config-api-url').focus();
}

function cerrarConfigModal() {
    document.getElementById('config-modal').style.display = 'none';
    document.getElementById('config-status').style.display = 'none';
    document.getElementById('config-status').className = 'config-status';
}

async function guardarConfiguracion() {
    const url = document.getElementById('config-api-url').value.trim();
    const token = document.getElementById('config-api-token').value.trim();
    const interval = parseInt(document.getElementById('config-refresh-interval').value) || 30;
    const fontScale = parseFloat(document.getElementById('config-font-scale').value) || 1.0;
    
    // Validaciones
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
    
    try {
        const response = await fetch('/api/config', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                API_URL: url,
                API_TOKEN: token,
                REFRESH_INTERVAL: interval,
                FONT_SCALE: fontScale
            })
        });
        
        if (!response.ok) {
            throw new Error('Error saving configuration');
        }
        
        const result = await response.json();
        
        if (result.success) {
            mostrarExitoConfig('✅ Configuration saved! Reloading...');
            
            // Recargar después de 1 segundo
            setTimeout(() => {
                window.location.reload();
            }, 1000);
        } else {
            throw new Error(result.error || 'Unknown error');
        }
        
    } catch (error) {
        mostrarErrorConfig('Error saving: ' + error.message);
    }
}

function mostrarExitoConfig(mensaje) {
    const status = document.getElementById('config-status');
    status.textContent = mensaje;
    status.className = 'config-status success';
}

function mostrarErrorConfig(mensaje) {
    const status = document.getElementById('config-status');
    status.textContent = mensaje;
    status.className = 'config-status error';
}

function configurarEventListeners() {
    document.getElementById('config-btn-footer').addEventListener('click', mostrarConfigModal);
    document.getElementById('config-save-btn').addEventListener('click', guardarConfiguracion);
    document.getElementById('config-cancel-btn').addEventListener('click', cerrarConfigModal);
    document.querySelector('.config-modal-close').addEventListener('click', cerrarConfigModal);
    
    document.getElementById('config-modal').addEventListener('click', function(e) {
        if (e.target === this) {
            cerrarConfigModal();
        }
    });
    
    // Enter para guardar
    ['config-api-url', 'config-api-token', 'config-refresh-interval', 'config-font-scale'].forEach(id => {
        document.getElementById(id).addEventListener('keypress', function(e) {
            if (e.key === 'Enter') guardarConfiguracion();
        });
    });
}

// =====================
// DATOS
// =====================
async function cargarDatos() {
    try {
        const res = await fetch("/api/cola");

        if (!res.ok) {
            throw new Error("Error HTTP " + res.status);
        }

        const json = await res.json();
        const cola = json.data || [];

        // ACTUALIZAR EL PRIMERO EN COLA
        if (cola.length > 0) {
            const primero = cola[0];
            document.getElementById("first-name").textContent = primero.name ?? "--";
            document.getElementById("first-position").textContent = primero.position_dlp ?? "--";
            document.getElementById("first-truck").textContent = primero.truck_plate ?? "--";
            document.getElementById("first-in-queue").style.display = "block";
        } else {
            document.getElementById("first-in-queue").style.display = "none";
        }

        // ACTUALIZAR LAS 5 FILAS DE LA TABLA
        const filas = document.querySelectorAll('#table-body tr');
        
        for (let i = 0; i < 5; i++) {
            const fila = filas[i];
            if (i + 1 < cola.length) {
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
                fila.innerHTML = `<td></td><td></td><td></td>`;
                fila.classList.remove('first-row');
            }
        }

        // MOSTRAR TABLA
        document.getElementById("loading").style.display = "none";
        document.getElementById("table-section").style.display = "flex";

        // ACTUALIZAR HORA
        document.getElementById("last-update").textContent =
            new Date().toLocaleTimeString();

    } catch (e) {
        console.error("❌ Error cargando datos:", e);
        document.getElementById("loading").innerHTML = `
            <i class="fas fa-exclamation-triangle"></i>
            <p>Error loading data. Retrying...</p>
        `;
    }
}

// =====================
// INICIO
// =====================
async function initApp() {
    configurarEventListeners();
    
    const config = await cargarConfiguracion();
    
    await cargarDatos();
    
    const intervalo = (config.REFRESH_INTERVAL || 30) * 1000;
    refreshInterval = setInterval(cargarDatos, intervalo);
    
    console.log('✅ App iniciada con intervalo de', config.REFRESH_INTERVAL || 30, 'segundos');
}

document.addEventListener("DOMContentLoaded", initApp);