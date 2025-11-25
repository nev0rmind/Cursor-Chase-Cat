// Globale Variablen
let catActive = false;
let catElement = null;
let activateButton = null;
let catX = 0;
let catY = 0;
let cursorX = 0;
let cursorY = 0;
let animationFrameId = null;
let customCursor = null;
let lashOutCooldown = false;

// Initialisierung beim Laden der Seite
document.addEventListener('DOMContentLoaded', function() {
    // Elemente referenzieren
    activateButton = document.getElementById('activateCat');
    catElement = document.getElementById('cat');
    
    // Button-Event-Listener
    activateButton.addEventListener('click', activateCat);
    
    // Mausbewegung verfolgen
    document.addEventListener('mousemove', updateCursorPosition);
    
    // Custom Cursor erstellen
    createCustomCursor();
});

// Custom Cursor erstellen
function createCustomCursor() {
    customCursor = document.createElement('div');
    customCursor.style.position = 'fixed';
    customCursor.style.width = '0.75rem';
    customCursor.style.height = '0.75rem';
    customCursor.style.background = 'white';
    customCursor.style.borderRadius = '50%';
    customCursor.style.pointerEvents = 'none';
    customCursor.style.zIndex = '1001';
    customCursor.style.transform = 'translate(-50%, -50%)';
    customCursor.style.boxShadow = '0 0 0.5rem rgba(255, 255, 255, 0.8)';
    document.body.appendChild(customCursor);
}

// Cursor-Position aktualisieren
function updateCursorPosition(e) {
    cursorX = e.clientX;
    cursorY = e.clientY;
    
    // Custom Cursor bewegen
    if (customCursor) {
        customCursor.style.left = cursorX + 'px';
        customCursor.style.top = cursorY + 'px';
    }
}

// Katze aktivieren/deaktivieren
function activateCat() {
    if (catActive) {
        // Katze deaktivieren
        catActive = false;
        catElement.classList.add('hidden');
        
        // Animation stoppen
        if (animationFrameId) {
            cancelAnimationFrame(animationFrameId);
            animationFrameId = null;
        }
        
        // Button-Text aktualisieren
        if (activateButton) {
            activateButton.textContent = '🐱 Katze aktivieren';
        }
        return;
    }
    
    // Katze aktivieren
    catActive = true;
    catElement.classList.remove('hidden');
    
    // Button-Text aktualisieren
    if (activateButton) {
        activateButton.textContent = '🐱 Katze deaktivieren';
    }
    
    // Katze weit weg vom Cursor spawnen (zufällige Position am Rand des Viewports)
    const spawnDistance = Math.min(window.innerWidth, window.innerHeight) * 0.4; // 40% der Viewport-Größe
    const spawnAngle = Math.random() * Math.PI * 2; // Zufälliger Winkel
    
    // Position relativ zum Cursor berechnen, aber weit weg
    catX = cursorX + Math.cos(spawnAngle) * spawnDistance;
    catY = cursorY + Math.sin(spawnAngle) * spawnDistance;
    
    // Sicherstellen, dass die Katze im Viewport bleibt
    catX = Math.max(2 * 16, Math.min(window.innerWidth - 2 * 16, catX));
    catY = Math.max(2 * 16, Math.min(window.innerHeight - 2 * 16, catY));
    
    catElement.style.left = catX + 'px';
    catElement.style.top = catY + 'px';
    
    // Animation starten
    animateCat();
}

// Katzen-Animation
function animateCat() {
    if (!catActive) return;
    
    // Abstand zwischen Katze und Cursor berechnen
    const dx = cursorX - catX;
    const dy = cursorY - catY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    // Geschwindigkeit der Katze (langsamer)
    const speed = 0.025;
    
    // Wenn die Katze nah genug am Cursor ist (z.B. 2rem)
    const catchDistance = 2 * 16; // 2rem in Pixel
    
    if (distance < catchDistance && !lashOutCooldown) {
        // Katze schlägt zu!
        lashOut();
    } else {
        // Katze bewegt sich zum Cursor
        catX += dx * speed;
        catY += dy * speed;
        
        // Katze rotieren in Bewegungsrichtung
        const angle = Math.atan2(dy, dx) * (180 / Math.PI);
        catElement.style.transform = `rotate(${angle}deg)`;
    }
    
    // Katzen-Position aktualisieren
    catElement.style.left = catX + 'px';
    catElement.style.top = catY + 'px';
    
    // Nächster Frame
    animationFrameId = requestAnimationFrame(animateCat);
}

// Lash-Out Funktion - Katze schlägt zu und bewegt Cursor
function lashOut() {
    // Cooldown aktivieren, damit nicht sofort wieder zugeschlagen wird
    lashOutCooldown = true;
    
    // Lash-Out Animation
    catElement.classList.add('lashing');
    
    // Nach Animation wieder entfernen
    setTimeout(() => {
        catElement.classList.remove('lashing');
    }, 300);
    
    // Cooldown nach 0.5 Sekunden wieder deaktivieren
    setTimeout(() => {
        lashOutCooldown = false;
    }, 500);
    
    // Cursor zufällig wegstoßen
    const pushDistance = 150 + Math.random() * 200; // 150-350px
    const pushAngle = Math.random() * Math.PI * 2; // Zufälliger Winkel
    
    // Katze kurz zurückspringen lassen für visuellen Effekt
    catX -= Math.cos(pushAngle) * (pushDistance * 0.4);
    catY -= Math.sin(pushAngle) * (pushDistance * 0.4);
    
    // Custom Cursor visuell "wegstoßen" - da wir den echten Cursor nicht bewegen können,
    // zeigen wir einen dramatischen visuellen Effekt
    if (customCursor) {
        const pushX = Math.cos(pushAngle) * pushDistance;
        const pushY = Math.sin(pushAngle) * pushDistance;
        
        // Cursor schnell wegstoßen
        customCursor.style.transform = `translate(-50%, -50%) translate(${pushX}px, ${pushY}px) scale(1.5)`;
        customCursor.style.transition = 'transform 0.15s ease-out';
        customCursor.style.opacity = '0.7';
        
        // Nach kurzer Zeit zurück zur normalen Position
        setTimeout(() => {
            if (customCursor) {
                customCursor.style.transform = 'translate(-50%, -50%)';
                customCursor.style.opacity = '1';
                customCursor.style.transition = 'transform 0.3s ease-out, opacity 0.3s ease-out';
                
                // Transition nach Rückkehr wieder entfernen
                setTimeout(() => {
                    if (customCursor) {
                        customCursor.style.transition = '';
                    }
                }, 300);
            }
        }, 150);
    }
}

