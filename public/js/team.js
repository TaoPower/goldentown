/**
 * GOLDEN TOWN — Team Section Dynamic Renderer
 * Fetches staff from /api/staff and /api/staff/admins
 * Renders: Lobby Cards (top row) + Infinite Slider (admin row)
 */

const CARD_THEMES = {
    gold: {
        border: 'rgba(229,173,88,0.45)',
        glow: 'rgba(229,173,88,0.25)',
        text: '#e5ad58',
        bg: 'rgba(229,173,88,0.08)',
        badgeBg: 'rgba(229,173,88,0.2)',
        badgeBorder: 'rgba(229,173,88,0.4)',
        iconBg: 'rgba(229,173,88,0.15)',
        iconBorder: 'rgba(229,173,88,0.3)',
        sparkle: '#e5ad58'
    },
    blue: {
        border: 'rgba(150,210,255,0.45)',
        glow: 'rgba(150,210,255,0.2)',
        text: '#96d2ff',
        bg: 'rgba(150,210,255,0.05)',
        badgeBg: 'rgba(150,210,255,0.2)',
        badgeBorder: 'rgba(150,210,255,0.4)',
        iconBg: 'rgba(150,210,255,0.15)',
        iconBorder: 'rgba(150,210,255,0.3)',
        sparkle: '#96d2ff'
    },
    purple: {
        border: 'rgba(180,151,255,0.45)',
        glow: 'rgba(180,151,255,0.2)',
        text: '#b497ff',
        bg: 'rgba(180,151,255,0.05)',
        badgeBg: 'rgba(180,151,255,0.2)',
        badgeBorder: 'rgba(180,151,255,0.4)',
        iconBg: 'rgba(180,151,255,0.15)',
        iconBorder: 'rgba(180,151,255,0.3)',
        sparkle: '#b497ff'
    },
    mint: {
        border: 'rgba(126,220,180,0.45)',
        glow: 'rgba(126,220,180,0.2)',
        text: '#7edcb4',
        bg: 'rgba(126,220,180,0.05)',
        badgeBg: 'rgba(126,220,180,0.2)',
        badgeBorder: 'rgba(126,220,180,0.4)',
        iconBg: 'rgba(126,220,180,0.15)',
        iconBorder: 'rgba(126,220,180,0.3)',
        sparkle: '#7edcb4'
    },
    amber: {
        border: 'rgba(251,191,36,0.45)',
        glow: 'rgba(251,191,36,0.2)',
        text: '#fbbf24',
        bg: 'rgba(251,191,36,0.05)',
        badgeBg: 'rgba(251,191,36,0.2)',
        badgeBorder: 'rgba(251,191,36,0.4)',
        iconBg: 'rgba(251,191,36,0.15)',
        iconBorder: 'rgba(251,191,36,0.3)',
        sparkle: '#fbbf24'
    }
};

function buildLobbyCard(member) {
    const theme = CARD_THEMES[member.cardTheme] || CARD_THEMES.gold;
    const isFeatured = member.featured;

    const card = document.createElement('div');
    card.className = `team-lobby-card holo-card ${isFeatured ? 'featured-card' : ''}`;
    card.style.cssText = `
        border-color: ${theme.border};
        background: ${theme.bg};
        box-shadow: 0 0 30px ${theme.glow};
        border-radius: 20px;
        border-width: 1px;
        border-style: solid;
        padding: ${isFeatured ? '2.5rem 2rem' : '1.75rem 1.5rem'};
        position: relative;
        flex: ${isFeatured ? '0 0 220px' : '0 0 195px'};
        text-align: center;
        transition: transform 0.3s ease, box-shadow 0.3s ease;
        cursor: default;
        overflow: hidden;
    `;

    // Sparkle decorations
    card.innerHTML = `
        <span class="sparkle" style="position:absolute;right:16px;top:12px;color:${theme.sparkle};font-size:14px;opacity:0.7">✦</span>
        <span class="sparkle" style="position:absolute;left:40%;bottom:14px;font-size:11px;color:${theme.sparkle};opacity:0.5">♡</span>
        <div class="shimmer-effect"></div>

        <div style="position:relative;z-index:10;display:flex;flex-direction:column;align-items:center;height:100%;justify-content:space-between">
            <div style="width:100%">
                <!-- Avatar Container -->
                <div style="position:relative;width:${isFeatured ? '96px' : '80px'};height:${isFeatured ? '96px' : '80px'};margin:0 auto 1.25rem;">
                    <div style="width:100%;height:100%;border-radius:50%;overflow:hidden;border:2px solid ${theme.border};padding:3px;background:#1a1230;box-shadow:0 4px 20px ${theme.glow}">
                        <img
                            src="${member.avatarUrl}"
                            alt="${member.displayName}"
                            style="width:100%;height:100%;object-fit:cover;border-radius:50%"
                            onerror="this.src='/assets/logo/Logo.gif'"
                        />
                    </div>
                    <!-- Role Icon Badge -->
                    <div style="position:absolute;bottom:-4px;right:-4px;width:${isFeatured ? '32px' : '28px'};height:${isFeatured ? '32px' : '28px'};border-radius:50%;background:#0f0a1e;border:2px solid ${theme.border};display:flex;align-items:center;justify-content:center;box-shadow:0 0 10px ${theme.glow}">
                        <i class="${member.roleIcon}" style="font-size:${isFeatured ? '14px' : '12px'};color:${theme.text}${member.featured ? ';animation:pulse 2s infinite' : ''}"></i>
                    </div>
                </div>

                <!-- Name -->
                <h3 style="font-size:${isFeatured ? '1.5rem' : '1.2rem'};font-weight:900;color:${theme.text};text-transform:uppercase;letter-spacing:0.05em;margin-bottom:0.5rem;line-height:1.2">
                    ${member.displayName}
                </h3>

                <!-- Role Title -->
                <p style="color:rgba(255,255,255,0.45);font-family:'JetBrains Mono',monospace;font-size:${isFeatured ? '11px' : '10px'};text-transform:uppercase;letter-spacing:0.15em;font-weight:700;white-space:pre-line;min-height:40px;display:flex;align-items:center;justify-content:center;margin-bottom:1.25rem">
                    ${member.role}
                </p>
            </div>

            <!-- Social Links -->
            <div style="display:flex;gap:12px;justify-content:center">
                ${member.websiteUrl ? `
                <a href="${member.websiteUrl}" target="_blank" rel="noopener noreferrer"
                   style="width:38px;height:38px;border-radius:10px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.1);display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,0.5);transition:all 0.2s ease;text-decoration:none"
                   onmouseover="this.style.background='${theme.bg}';this.style.color='${theme.text}';this.style.borderColor='${theme.border}'"
                   onmouseout="this.style.background='rgba(255,255,255,0.04)';this.style.color='rgba(255,255,255,0.5)';this.style.borderColor='rgba(255,255,255,0.1)'">
                    <i class="ri-global-line" style="font-size:18px"></i>
                </a>` : ''}
                <a href="${member.discordUrl}" target="_blank" rel="noopener noreferrer"
                   style="width:38px;height:38px;border-radius:10px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.1);display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,0.5);transition:all 0.2s ease;text-decoration:none"
                   onmouseover="this.style.background='${theme.bg}';this.style.color='${theme.text}';this.style.borderColor='${theme.border}'"
                   onmouseout="this.style.background='rgba(255,255,255,0.04)';this.style.color='rgba(255,255,255,0.5)';this.style.borderColor='rgba(255,255,255,0.1)'">
                    <i class="ri-discord-line" style="font-size:18px"></i>
                </a>
            </div>
        </div>
    `;

    // Card hover tilt
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const cx = rect.width / 2;
        const cy = rect.height / 2;
        const rotX = ((y - cy) / cy) * -6;
        const rotY = ((x - cx) / cx) * 6;
        card.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-6px)`;
        card.style.boxShadow = `0 20px 40px ${theme.glow}, 0 0 30px ${theme.glow}`;
    });
    card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(900px) rotateX(0) rotateY(0) translateY(0)';
        card.style.boxShadow = `0 0 30px ${theme.glow}`;
    });

    return card;
}

function buildAdminSlideCard(admin) {
    const div = document.createElement('div');
    div.style.cssText = `
        flex: 0 0 175px;
        background: rgba(22,17,42,0.7);
        border: 1px solid rgba(180,151,255,0.2);
        border-radius: 16px;
        padding: 1.25rem 1rem;
        text-align: center;
        position: relative;
        overflow: hidden;
        transition: border-color 0.3s, box-shadow 0.3s;
    `;
    div.innerHTML = `
        <div style="position:absolute;top:8px;right:10px;color:rgba(180,151,255,0.5);font-size:12px">✦</div>
        <div style="width:68px;height:68px;border-radius:50%;overflow:hidden;border:2px solid rgba(180,151,255,0.35);padding:2px;background:#1a1230;margin:0 auto 0.75rem;box-shadow:0 4px 12px rgba(180,151,255,0.15)">
            <img src="${admin.avatarUrl}" alt="${admin.displayName}"
                style="width:100%;height:100%;object-fit:cover;border-radius:50%"
                onerror="this.src='/assets/logo/Logo.gif'" />
        </div>
        <div style="font-weight:800;font-size:1rem;color:#ffffff;text-transform:uppercase;letter-spacing:0.04em;margin-bottom:0.25rem;line-height:1.2">${admin.displayName}</div>
        <div style="font-size:9px;font-family:'JetBrains Mono',monospace;text-transform:uppercase;letter-spacing:0.15em;color:rgba(255,255,255,0.4);font-weight:700;margin-bottom:0.5rem">${admin.roleName || 'ADMIN'}</div>
        ${admin.username ? `<div style="font-size:9px;font-family:'JetBrains Mono',monospace;color:rgba(180,151,255,0.6)">@${admin.username}</div>` : ''}
    `;
    div.addEventListener('mouseenter', () => {
        div.style.borderColor = 'rgba(180,151,255,0.5)';
        div.style.boxShadow = '0 0 20px rgba(180,151,255,0.2)';
    });
    div.addEventListener('mouseleave', () => {
        div.style.borderColor = 'rgba(180,151,255,0.2)';
        div.style.boxShadow = 'none';
    });
    return div;
}

async function loadTeamSection() {
    const lobbyContainer = document.getElementById('team-lobby-container');
    const sliderTrack = document.getElementById('team-slider-track');
    const sliderSection = document.getElementById('team-slider-section');

    if (!lobbyContainer) return;

    try {
        // 1. Load Featured Staff (Lobby Cards)
        const staffRes = await fetch('/api/staff');
        const staffData = await staffRes.json();

        if (staffData.success && staffData.data.length > 0) {
            lobbyContainer.innerHTML = '';

            // Sort: featured (FOUNDER) goes to center index
            const staff = staffData.data;
            const founderId = staff.findIndex(s => s.featured);
            if (founderId > -1) {
                const founder = staff.splice(founderId, 1)[0];
                const centerIdx = Math.floor(staff.length / 2);
                staff.splice(centerIdx, 0, founder);
            }

            staff.forEach(member => {
                lobbyContainer.appendChild(buildLobbyCard(member));
            });
        } else {
            lobbyContainer.innerHTML = `
                <div style="text-align:center;padding:3rem;color:rgba(255,255,255,0.3);font-family:'JetBrains Mono',monospace;font-size:0.85rem">
                    <i class="ri-user-settings-line" style="font-size:2.5rem;display:block;margin-bottom:0.75rem;color:rgba(229,173,88,0.3)"></i>
                    Điền Discord User IDs vào <strong style="color:rgba(229,173,88,0.7)">config/discord.js</strong> để hiển thị Ban Quản Trị
                </div>
            `;
        }

        // 2. Load Admin Slider
        const adminRes = await fetch('/api/staff/admins');
        const adminData = await adminRes.json();

        if (adminData.success && adminData.data.length > 0 && sliderTrack) {
            sliderSection.style.display = 'block';
            sliderTrack.innerHTML = '';

            // Duplicate for infinite loop effect
            const admins = [...adminData.data, ...adminData.data];
            admins.forEach(admin => {
                sliderTrack.appendChild(buildAdminSlideCard(admin));
            });

            // Adjust animation duration based on count
            const duration = Math.max(20, adminData.data.length * 4);
            sliderTrack.style.animationDuration = `${duration}s`;

            // Pause on hover
            sliderTrack.addEventListener('mouseenter', () => sliderTrack.style.animationPlayState = 'paused');
            sliderTrack.addEventListener('mouseleave', () => sliderTrack.style.animationPlayState = 'running');
        } else if (sliderSection) {
            sliderSection.style.display = 'none';
        }
    } catch (err) {
        console.error('[Team] Failed to load team data:', err);
        if (lobbyContainer) {
            lobbyContainer.innerHTML = `
                <div style="text-align:center;padding:2rem;color:rgba(255,100,100,0.7);font-size:0.85rem">
                    <i class="ri-error-warning-line" style="font-size:2rem;display:block;margin-bottom:0.5rem"></i>
                    Không thể tải dữ liệu Ban Quản Trị
                </div>
            `;
        }
    }
}

document.addEventListener('DOMContentLoaded', loadTeamSection);
