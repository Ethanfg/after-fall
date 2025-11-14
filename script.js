// Configuration
const CONFIG = {
    SERVER_IP: '82.120.26.78:27015',
    DISCORD_WIDGET_ID: 'VOTRE_DISCORD_ID',
    UPDATE_INTERVAL: 30000, // 30 secondes
    LOADING_DURATION: 3000, // 3 secondes
};

// Variables globales
let serverData = null;
let updateInterval = null;

// DOM Elements
const elements = {
    loadingScreen: document.getElementById('loadingScreen'),
    loadingProgress: document.getElementById('loadingProgress'),
    header: document.getElementById('header'),
    hamburger: document.getElementById('hamburger'),
    navMenu: document.getElementById('navMenu'),
    backToTop: document.getElementById('backToTop'),
    serverStatus: document.getElementById('serverStatus'),
    statusIndicator: document.getElementById('statusIndicator'),
    statusText: document.getElementById('statusText'),
    playerCount: document.getElementById('playerCount'),
    currentMap: document.getElementById('currentMap'),
    totalPlayers: document.getElementById('totalPlayers'),
    serverUptime: document.getElementById('serverUptime'),
    discordMembers: document.getElementById('discordMembers'),
    discordOnline: document.getElementById('discordOnline'),
    votesLeaderboard: document.getElementById('votesLeaderboard'),
    staffLeaderboard: document.getElementById('staffLeaderboard'),
    playtimeLeaderboard: document.getElementById('playtimeLeaderboard')
};

// Initialisation
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    showLoadingScreen();
    setupEventListeners();
    initializeNavigation();
    initializeTabs();
    initializeFilters();
    startServerUpdates();
    
    setTimeout(() => {
        hideLoadingScreen();
    }, CONFIG.LOADING_DURATION);
}

// Loading Screen
function showLoadingScreen() {
    if (elements.loadingScreen) {
        elements.loadingScreen.style.display = 'flex';
        
        // Animation de la barre de progression
        setTimeout(() => {
            if (elements.loadingProgress) {
                elements.loadingProgress.style.width = '100%';
            }
        }, 100);
    }
}

function hideLoadingScreen() {
    if (elements.loadingScreen) {
        elements.loadingScreen.classList.add('hidden');
        document.body.style.overflow = 'auto';
    }
}

// Event Listeners
function setupEventListeners() {
    // Navigation mobile
    if (elements.hamburger && elements.navMenu) {
        elements.hamburger.addEventListener('click', toggleMobileNav);
    }

    // Scroll events
    window.addEventListener('scroll', handleScroll);
    
    // Bouton retour en haut
    if (elements.backToTop) {
        elements.backToTop.addEventListener('click', scrollToTop);
    }

    // Liens de navigation smooth scroll
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', handleNavClick);
    });

    // Copie IP serveur
    document.querySelectorAll('.server-ip').forEach(element => {
        element.addEventListener('click', () => copyToClipboard(CONFIG.SERVER_IP));
    });

    // Resize window
    window.addEventListener('resize', handleResize);
}

// Navigation
function toggleMobileNav() {
    elements.hamburger.classList.toggle('active');
    elements.navMenu.classList.toggle('active');
}

function handleNavClick(e) {
    const href = e.target.getAttribute('href');
    
    if (href && href.startsWith('#')) {
        e.preventDefault();
        const targetId = href.substring(1);
        const targetElement = document.getElementById(targetId);
        
        if (targetElement) {
            const headerHeight = elements.header.offsetHeight;
            const targetPosition = targetElement.offsetTop - headerHeight;
            
            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });
            
            // Fermer le menu mobile si ouvert
            if (elements.navMenu.classList.contains('active')) {
                toggleMobileNav();
            }
            
            // Mettre à jour la navigation active
            updateActiveNavLink(targetId);
        }
    }
}

function updateActiveNavLink(activeId) {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${activeId}`) {
            link.classList.add('active');
        }
    });
}

// Scroll handling
function handleScroll() {
    const scrollY = window.scrollY;
    
    // Header scroll effect
    if (elements.header) {
        if (scrollY > 100) {
            elements.header.classList.add('scrolled');
        } else {
            elements.header.classList.remove('scrolled');
        }
    }
    
    // Back to top button
    if (elements.backToTop) {
        if (scrollY > 500) {
            elements.backToTop.classList.add('show');
        } else {
            elements.backToTop.classList.remove('show');
        }
    }
    
    // Update active nav based on scroll position
    updateActiveNavOnScroll();
}

function updateActiveNavOnScroll() {
    const sections = document.querySelectorAll('section[id]');
    const scrollPos = window.scrollY + elements.header.offsetHeight + 100;
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionBottom = sectionTop + section.offsetHeight;
        
        if (scrollPos >= sectionTop && scrollPos < sectionBottom) {
            updateActiveNavLink(section.id);
        }
    });
}

function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

// Tabs System
function initializeTabs() {
    // Rules tabs
    const ruleTabs = document.querySelectorAll('.rule-tab');
    const rulePanels = document.querySelectorAll('.rule-panel');
    
    ruleTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const targetTab = tab.getAttribute('data-tab');
            
            // Remove active from all tabs and panels
            ruleTabs.forEach(t => t.classList.remove('active'));
            rulePanels.forEach(p => p.classList.remove('active'));
            
            // Add active to clicked tab and corresponding panel
            tab.classList.add('active');
            const targetPanel = document.getElementById(targetTab);
            if (targetPanel) {
                targetPanel.classList.add('active');
            }
        });
    });
    
    // Leaderboard tabs
    const leaderboardTabs = document.querySelectorAll('.tab-btn');
    const leaderboardPanels = document.querySelectorAll('.leaderboard-panel');
    
    leaderboardTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const targetTab = tab.getAttribute('data-tab');
            
            // Remove active from all tabs and panels
            leaderboardTabs.forEach(t => t.classList.remove('active'));
            leaderboardPanels.forEach(p => p.classList.remove('active'));
            
            // Add active to clicked tab and corresponding panel
            tab.classList.add('active');
            const targetPanel = document.getElementById(`${targetTab}-panel`);
            if (targetPanel) {
                targetPanel.classList.add('active');
            }
        });
    });
}

// Jobs Filter System
function initializeFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const jobCards = document.querySelectorAll('.job-card');
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const filter = btn.getAttribute('data-filter');
            
            // Update active filter button
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Filter job cards
            jobCards.forEach(card => {
                const category = card.getAttribute('data-category');
                
                if (filter === 'all' || category === filter) {
                    card.style.display = 'block';
                    card.style.animation = 'fadeIn 0.5s ease-out';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });
}

// Server Status Updates
function startServerUpdates() {
    updateServerStatus();
    updateInterval = setInterval(updateServerStatus, CONFIG.UPDATE_INTERVAL);
}

async function updateServerStatus() {
    try {
        // Simulation de récupération des données serveur
        // Dans un vrai projet, vous feriez un appel API ici
        const isOnline = Math.random() > 0.1; // 90% de chance d'être en ligne
        
        if (isOnline) {
            const players = Math.floor(Math.random() * 32);
            const maps = ['rp_apocalypse_city', 'rp_zombiesurvival_v2', 'rp_outbreak', 'rp_deadend_v2'];
            const currentMapIndex = Math.floor(Math.random() * maps.length);
            
            serverData = {
                status: 'online',
                players: players,
                maxPlayers: 32,
                map: maps[currentMapIndex],
                uptime: calculateUptime()
            };
        } else {
            serverData = {
                status: 'offline',
                players: 0,
                maxPlayers: 32,
                map: '--',
                uptime: '0h 0m'
            };
        }
        
        updateServerUI();
        
    } catch (error) {
        console.error('Erreur lors de la mise à jour du serveur:', error);
        
        serverData = {
            status: 'error',
            players: 0,
            maxPlayers: 32,
            map: 'Erreur',
            uptime: '--'
        };
        
        updateServerUI();
    }
}

function updateServerUI() {
    if (!serverData) return;
    
    // Status indicator
    if (elements.statusIndicator) {
        elements.statusIndicator.className = 'status-indicator';
        if (serverData.status === 'offline' || serverData.status === 'error') {
            elements.statusIndicator.classList.add('offline');
        }
    }
    
    // Status text
    if (elements.statusText) {
        switch (serverData.status) {
            case 'online':
                elements.statusText.textContent = 'EN LIGNE';
                break;
            case 'offline':
                elements.statusText.textContent = 'HORS LIGNE';
                break;
            case 'error':
                elements.statusText.textContent = 'ERREUR';
                break;
            default:
                elements.statusText.textContent = 'VÉRIFICATION...';
        }
    }
    
    // Player count
    if (elements.playerCount) {
        elements.playerCount.textContent = `${serverData.players}/${serverData.maxPlayers}`;
    }
    
    if (elements.totalPlayers) {
        elements.totalPlayers.textContent = serverData.players.toString();
    }
    
    // Current map
    if (elements.currentMap) {
        elements.currentMap.textContent = serverData.map;
    }
    
    // Uptime
    if (elements.serverUptime) {
        elements.serverUptime.textContent = serverData.uptime;
    }
    
    // Update page title
    if (serverData.status === 'online') {
        document.title = `AfterFall RP (${serverData.players}/${serverData.maxPlayers}) - DarkRP Apocalypse`;
    } else {
        document.title = 'AfterFall RP - DarkRP Apocalypse | Serveur Garry\'s Mod';
    }
}

function calculateUptime() {
    // Simulation d'uptime
    const hours = Math.floor(Math.random() * 24) + 1;
    const minutes = Math.floor(Math.random() * 60);
    return `${hours}h ${minutes}m`;
}

// Utility Functions
function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(() => {
            showNotification('IP copiée dans le presse-papiers !', 'success');
        }).catch(() => {
            fallbackCopyToClipboard(text);
        });
    } else {
        fallbackCopyToClipboard(text);
    }
}

function fallbackCopyToClipboard(text) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    try {
        document.execCommand('copy');
        showNotification('IP copiée dans le presse-papiers !', 'success');
    } catch (err) {
        showNotification('Erreur lors de la copie', 'error');
    }
    
    document.body.removeChild(textArea);
}

function copyServerIP() {
    copyToClipboard(`connect ${CONFIG.SERVER_IP}`);
}

function showNotification(message, type = 'info') {
    // Créer l'élément notification
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // Styles CSS inline pour la notification
    Object.assign(notification.style, {
        position: 'fixed',        top: '20px',
        right: '20px',
        background: type === 'success' ? '#4CAF50' : type === 'error' ? '#f44336' : '#2196F3',
        color: 'white',
        padding: '1rem 2rem',
        borderRadius: '8px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
        zIndex: '10000',
        fontSize: '0.9rem',
        fontWeight: '500',
        maxWidth: '300px',
        wordWrap: 'break-word',
        transform: 'translateX(400px)',
        transition: 'all 0.3s ease',
        opacity: '0'
    });
    
    document.body.appendChild(notification);
    
    // Animation d'entrée
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
        notification.style.opacity = '1';
    }, 10);
    
    // Supprimer après 3 secondes
    setTimeout(() => {
        notification.style.transform = 'translateX(400px)';
        notification.style.opacity = '0';
        setTimeout(() => {
            if (notification.parentNode) {
                document.body.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

function handleResize() {
    // Fermer le menu mobile si la fenêtre devient plus grande
    if (window.innerWidth > 768 && elements.navMenu.classList.contains('active')) {
        toggleMobileNav();
    }
}

// Discord Widget Updates
async function updateDiscordStats() {
    try {
        // Simulation des stats Discord
        // Dans un vrai projet, vous utiliseriez l'API Discord
        const members = Math.floor(Math.random() * 2000) + 800;
        const online = Math.floor(members * (0.3 + Math.random() * 0.4));
        
        if (elements.discordMembers) {
            animateNumber(elements.discordMembers, parseInt(elements.discordMembers.textContent) || 0, members);
        }
        
        if (elements.discordOnline) {
            animateNumber(elements.discordOnline, parseInt(elements.discordOnline.textContent) || 0, online);
        }
    } catch (error) {
        console.error('Erreur lors de la mise à jour des stats Discord:', error);
    }
}

function animateNumber(element, start, end, duration = 1000) {
    const range = end - start;
    const minTimer = 50;
    const stepTime = Math.abs(Math.floor(duration / range));
    const timer = Math.max(stepTime, minTimer);
    
    const startTime = new Date().getTime();
    const endTime = startTime + duration;
    
    function run() {
        const now = new Date().getTime();
        const remaining = Math.max((endTime - now) / duration, 0);
        const value = Math.round(end - (remaining * range));
        
        element.textContent = value.toLocaleString();
        
        if (value !== end) {
            setTimeout(run, timer);
        }
    }
    
    run();
}

// Leaderboard Updates
function updateLeaderboards() {
    updateVotesLeaderboard();
    updateStaffLeaderboard();
    updatePlaytimeLeaderboard();
}

function updateVotesLeaderboard() {
    if (!elements.votesLeaderboard) return;
    
    // Données simulées pour les votes
    const votesData = [
        { name: 'ZombieHunter2024', votes: 156, avatar: 'https://via.placeholder.com/50x50/ffd700/000000?text=Z' },
        { name: 'SurvivorPro', votes: 142, avatar: 'https://via.placeholder.com/50x50/c0c0c0/000000?text=S' },
        { name: 'ApocalypseKing', votes: 128, avatar: 'https://via.placeholder.com/50x50/cd7f32/000000?text=A' },
        { name: 'DeadWalker', votes: 95, avatar: 'https://via.placeholder.com/50x50/666666/ffffff?text=D' },
        { name: 'LastHope', votes: 87, avatar: 'https://via.placeholder.com/50x50/666666/ffffff?text=L' }
    ];
    
    let html = '';
    votesData.forEach((player, index) => {
        const rankClass = index === 0 ? 'first' : index === 1 ? 'second' : index === 2 ? 'third' : '';
        const badgeClass = index === 0 ? 'gold' : index === 1 ? 'silver' : index === 2 ? 'bronze' : '';
        const reward = index === 0 ? '20€ Boutique' : index === 1 ? '10€ Boutique' : index === 2 ? '5M€ en jeu' : '';
        
        html += `
            <div class="leaderboard-item \${rankClass}">
                <div class="rank-badge ${badgeClass}">${index + 1}</div>
                <div class="player-info">
                    <div class="player-avatar">
                        <img src="${player.avatar}" alt="${player.name}">
                    </div>
                    <div class="player-details">
                        <span class="player-name">\${player.name}</span>
                        <span class="player-votes">\${player.votes} votes</span>
                    </div>
                </div>
                \${reward ? `<div class="reward">${reward}</div>` : ''}
            </div>
        `;
    });
    
    elements.votesLeaderboard.innerHTML = html;
}

function updateStaffLeaderboard() {
    if (!elements.staffLeaderboard) return;
    
    // Données simulées pour le staff
    const staffData = [
        { name: 'Ethan', points: 100, avatar: 'https://via.placeholder.com/50x50/ff4444/ffffff?text=E', role: 'owner' },
        { name: 'AdminZombie', points: 85, avatar: 'https://via.placeholder.com/50x50/ff9800/ffffff?text=A', role: 'admin' },
        { name: 'ModSurvival', points: 70, avatar: 'https://via.placeholder.com/50x50/4caf50/ffffff?text=M', role: 'mod' },
        { name: 'HelperPro', points: 50, avatar: 'https://via.placeholder.com/50x50/2196f3/ffffff?text=H', role: 'helper' }
    ];
    
    let html = '';
    staffData.forEach((staff, index) => {
        const rankClass = index === 0 ? 'first' : index === 1 ? 'second' : index === 2 ? 'third' : '';
        const badgeClass = index === 0 ? 'gold' : index === 1 ? 'silver' : index === 2 ? 'bronze' : '';
        const roleBadge = staff.role === 'owner' ? 'owner-badge' : staff.role === 'admin' ? 'admin-badge' : 'mod-badge';
        const roleText = staff.role === 'owner' ? 'OWNER' : staff.role === 'admin' ? 'ADMIN' : 'MOD';
        
        html += `
            <div class="leaderboard-item \${rankClass}">
                <div class="rank-badge ${badgeClass}">${index + 1}</div>
                <div class="player-info">
                    <div class="player-avatar">
                        <img src="${staff.avatar}" alt="${staff.name}">
                    </div>
                    <div class="player-details">
                        <span class="player-name">\${staff.name}</span>
                        <span class="player-votes">\${staff.points} points</span>
                    </div>
                </div>
                <div class="staff-badge-small ${roleBadge}">${roleText}</div>
            </div>
        `;
    });
    
    elements.staffLeaderboard.innerHTML = html;
}

function updatePlaytimeLeaderboard() {
    if (!elements.playtimeLeaderboard) return;
    
    // Données simulées pour le temps de jeu
    const playtimeData = [
        { name: 'VétéranZombie', playtime: '247h 32min', avatar: 'https://via.placeholder.com/50x50/ffd700/000000?text=V', badge: 'veteran' },
        { name: 'ExpertSurvival', playtime: '198h 15min', avatar: 'https://via.placeholder.com/50x50/c0c0c0/000000?text=E', badge: 'expert' },
        { name: 'HabituéRP', playtime: '156h 42min', avatar: 'https://via.placeholder.com/50x50/cd7f32/000000?text=H', badge: 'regular' },
        { name: 'JoueurActif', playtime: '124h 18min', avatar: 'https://via.placeholder.com/50x50/666666/ffffff?text=J', badge: 'active' }
    ];
    
    let html = '';
    playtimeData.forEach((player, index) => {
        const rankClass = index === 0 ? 'first' : index === 1 ? 'second' : index === 2 ? 'third' : '';
        const badgeClass = index === 0 ? 'gold' : index === 1 ? 'silver' : index === 2 ? 'bronze' : '';
        const badgeText = player.badge === 'veteran' ? 'VÉTÉRAN' : player.badge === 'expert' ? 'EXPERT' : 'HABITUÉ';
        
        html += `
            <div class="leaderboard-item \${rankClass}">
                <div class="rank-badge ${badgeClass}">${index + 1}</div>
                <div class="player-info">
                    <div class="player-avatar">
                        <img src="${player.avatar}" alt="${player.name}">
                    </div>
                    <div class="player-details">
                        <span class="player-name">\${player.name}</span>
                        <span class="player-votes">\${player.playtime}</span>
                    </div>
                </div>
                <div class="playtime-badge ${player.badge}">${badgeText}</div>
            </div>
        `;
    });
    
    elements.playtimeLeaderboard.innerHTML = html;
}

// Intersection Observer pour les animations
function initializeAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animation = 'fadeIn 0.6s ease-out forwards';
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    // Observer les éléments à animer
    const animatedElements = document.querySelectorAll('.server-card, .job-card, .staff-card, .news-card, .rule-item');
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        observer.observe(el);
    });
}

// Lazy Loading pour les images
function initializeLazyLoading() {
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.remove('lazy');
                    imageObserver.unobserve(img);
                }
            });
        });
        
        document.querySelectorAll('img[data-src]').forEach(img => {
            imageObserver.observe(img);
        });
    }
}

// Gestion des erreurs globales
window.addEventListener('error', (e) => {
    console.error('Erreur JavaScript:', e.error);
    // En production, vous pourriez envoyer cette erreur à un service de monitoring
});

window.addEventListener('unhandledrejection', (e) => {
    console.error('Promise rejetée:', e.reason);
    // En production, vous pourriez envoyer cette erreur à un service de monitoring
});

// Performance monitoring
function logPerformance() {
    if ('performance' in window) {
        window.addEventListener('load', () => {
            setTimeout(() => {
                const perfData = performance.timing;
                const loadTime = perfData.loadEventEnd - perfData.navigationStart;
                console.log(`Temps de chargement de la page: ${loadTime}ms`);
                
                // En production, vous pourriez envoyer ces données à un service d'analytics
            }, 0);
        });
    }
}

// Service Worker pour le cache (optionnel)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then((registration) => {
                console.log('Service Worker enregistré avec succès:', registration);
            })
            .catch((error) => {
                console.log('Échec de l\'enregistrement du Service Worker:', error);
            });
    });
}

// Démarrage des mises à jour périodiques
function startPeriodicUpdates() {
    // Mise à jour des stats Discord toutes les 5 minutes
    setInterval(updateDiscordStats, 300000);
    
    // Mise à jour des leaderboards toutes les 2 minutes
    setInterval(updateLeaderboards, 120000);
    
    // Première mise à jour immédiate
    updateDiscordStats();
    updateLeaderboards();
}

// Initialisation finale
document.addEventListener('DOMContentLoaded', () => {
    // Démarrer les animations et lazy loading après le chargement
    setTimeout(() => {
        initializeAnimations();
        initializeLazyLoading();
        startPeriodicUpdates();
        logPerformance();
    }, CONFIG.LOADING_DURATION + 500);
});

// Cleanup à la fermeture de la page
window.addEventListener('beforeunload', () => {
    if (updateInterval) {
        clearInterval(updateInterval);
    }
});

// Fonctions utilitaires supplémentaires
function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

function formatTime(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h \${minutes}m`;
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}
