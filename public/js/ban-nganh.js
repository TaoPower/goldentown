document.addEventListener('DOMContentLoaded', () => {
    const policeTabBtn = document.getElementById('tab-police');
    const emsTabBtn = document.getElementById('tab-ems');
    const policeSection = document.getElementById('section-police');
    const emsSection = document.getElementById('section-ems');
    const policeCountBadge = document.getElementById('police-count');
    const emsCountBadge = document.getElementById('ems-count');
    const policeContainer = document.getElementById('police-members-container');
    const emsContainer = document.getElementById('ems-members-container');
    const discordStatusBanner = document.getElementById('discord-status-banner');

    if (!policeTabBtn || !emsTabBtn) return;

    // Tab Switcher
    policeTabBtn.addEventListener('click', () => {
        policeTabBtn.classList.add('active');
        emsTabBtn.classList.remove('active');
        policeSection.classList.remove('hidden');
        emsSection.classList.add('hidden');
    });

    emsTabBtn.addEventListener('click', () => {
        emsTabBtn.classList.add('active');
        policeTabBtn.classList.remove('active');
        emsSection.classList.remove('hidden');
        policeSection.classList.add('hidden');
    });

    // Fetch Department Data
    async function loadDepartmentData() {
        try {
            const response = await fetch('/api/departments');
            const resData = await response.json();
            if (!resData.success || !resData.data) { showDiscordOfflineBanner(); return; }
            const { connected, departments } = resData.data;
            if (!connected) showDiscordOfflineBanner();
            else if (discordStatusBanner) discordStatusBanner.classList.add('hidden');
            if (departments.police) renderDepartment(departments.police, policeCountBadge, policeContainer, 'blue', 'ri-shield-star-line');
            if (departments.ems) renderDepartment(departments.ems, emsCountBadge, emsContainer, 'pink', 'ri-heart-pulse-line');
        } catch (error) {
            console.error('Error fetching department data:', error);
            showDiscordOfflineBanner();
        }
    }

    function showDiscordOfflineBanner() {
        if (!discordStatusBanner) return;
        discordStatusBanner.classList.remove('hidden');
        discordStatusBanner.innerHTML = `
            <div class="p-4 bg-red-950/40 border border-red-500/30 rounded-xl flex items-center gap-3 text-red-300 font-mono text-sm max-w-2xl mx-auto my-6">
                <i class="ri-error-warning-line text-2xl text-red-400 shrink-0"></i>
                <div>
                    <div class="font-bold uppercase tracking-wider text-red-200">KHÔNG THỂ KẾT NỐI DISCORD</div>
                    <div class="text-xs text-red-300/80">Hệ thống đang hiển thị chế độ chờ. Vui lòng kiểm tra lại DISCORD_BOT_TOKEN trong file .env.</div>
                </div>
            </div>`;
    }

    function renderDepartment(dept, countBadge, container, color, icon) {
        if (countBadge) countBadge.textContent = dept.totalCount || 0;
        if (!container) return;

        const members = dept.members || [];

        if (members.length === 0) {
            container.innerHTML = `
                <div class="col-span-full text-center py-16 holo-card rounded-2xl">
                    <i class="${icon} text-5xl text-white/20 mb-4 block"></i>
                    <h4 class="text-xl font-bold text-white mb-2">Chưa có thành viên hiển thị</h4>
                    <p class="text-sm text-white/40 font-mono max-w-md mx-auto">Vui lòng cấu hình Role ID trong discord.js để đồng bộ từ Discord.</p>
                </div>`;
            return;
        }

        // Rank tiers from top to bottom
        // Tier 0: TOP COMMANDER (first featured) — extra large card
        // Tier 1: COMMANDERS (featured) — medium horizontal cards
        // Tier 2: REST — 3-col grid with search

        const commanders = members.filter(m => m.featured);
        const topCmd = commanders[0] || null;
        const subCmds = commanders.slice(1);
        const staff = members.filter(m => !m.featured);

        const colorMap = {
            blue: { accent: '#60a5fa', border: 'border-blue-500/40', bg: 'bg-blue-500/15', text: 'text-blue-400', badge: 'bg-blue-500/20 border-blue-500/30 text-blue-300', glow: 'shadow-[0_0_20px_rgba(96,165,250,0.15)]' },
            pink: { accent: '#f472b6', border: 'border-pink-500/40', bg: 'bg-pink-500/15', text: 'text-pink-400', badge: 'bg-pink-500/20 border-pink-500/30 text-pink-300', glow: 'shadow-[0_0_20px_rgba(244,114,182,0.15)]' }
        };
        const c = colorMap[color] || colorMap.blue;

        // ── FEATURED SECTION HTML ──────────────────────────────────────────
        let featuredHtml = '';

        // Top Commander (largest card)
        if (topCmd) {
            featuredHtml += `
            <div class="mb-6">
                <div class="text-[10px] font-mono text-white/30 uppercase tracking-[0.25em] mb-3 flex items-center gap-2">
                    <span class="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block"></span>
                    TRƯỞNG ${dept.shortName || 'PHÒNG'}
                    <span class="ml-auto text-[9px] text-white/20">XEM THÊM →</span>
                </div>
                <div class="relative rounded-2xl overflow-hidden border ${c.border} bg-[#0f0d1a] ${c.glow}">
                    <div class="shimmer-effect"></div>
                    <!-- Colored top bar -->
                    <div class="h-1 w-full" style="background: linear-gradient(to right, ${c.accent}33, ${c.accent}, ${c.accent}33)"></div>
                    <div class="p-6 flex flex-col sm:flex-row items-center sm:items-start gap-6">
                        <!-- Avatar -->
                        <div class="relative shrink-0">
                            <div class="w-24 h-24 rounded-2xl overflow-hidden border-2 ${c.border} bg-slate-900">
                                <img src="${topCmd.avatarUrl}" alt="${topCmd.displayName}" class="w-full h-full object-cover" onerror="this.src='/assets/logo/Logo.gif'" />
                            </div>
                            <div class="absolute -bottom-1 -right-1 w-5 h-5 ${c.bg} ${c.border} border rounded-full flex items-center justify-center">
                                <div class="w-2 h-2 rounded-full animate-pulse" style="background:${c.accent}"></div>
                            </div>
                        </div>
                        <!-- Info -->
                        <div class="flex-1 text-center sm:text-left">
                            <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono border ${c.badge} mb-3 uppercase tracking-wider">
                                <i class="${icon}"></i> ${topCmd.roleName}
                            </div>
                            <h3 class="text-2xl font-black text-white uppercase tracking-wide mb-1">${topCmd.displayName}</h3>
                            <div class="text-xs text-white/30 font-mono mb-2">@${topCmd.username}</div>
                            <div class="text-xs font-bold font-mono uppercase tracking-wider" style="color:${c.accent}">${topCmd.rankTitle || ''}</div>
                        </div>
                    </div>
                </div>
            </div>`;
        }

        // Sub Commanders (horizontal smaller cards)
        if (subCmds.length > 0) {
            featuredHtml += `
            <div class="mb-6">
                <div class="text-[10px] font-mono text-white/30 uppercase tracking-[0.25em] mb-3 flex items-center gap-2">
                    <span class="w-1.5 h-1.5 rounded-full" style="background:${c.accent}"></span>
                    TRƯỞNG ${dept.shortName || 'PHÒNG'} NHẤT
                    <span class="ml-auto text-[9px] text-white/20">XEM THÊM →</span>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    ${subCmds.map(m => `
                    <div class="relative rounded-xl overflow-hidden border ${c.border} bg-[#0f0d1a] p-4 flex items-center gap-4 hover:${c.bg} transition-colors">
                        <div class="shimmer-effect"></div>
                        <div class="w-14 h-14 rounded-xl overflow-hidden border ${c.border} bg-slate-900 shrink-0">
                            <img src="${m.avatarUrl}" alt="${m.displayName}" class="w-full h-full object-cover" onerror="this.src='/assets/logo/Logo.gif'" />
                        </div>
                        <div class="min-w-0">
                            <div class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-mono border ${c.badge} mb-1 uppercase tracking-wider">
                                <i class="${icon} text-xs"></i> ${m.roleName}
                            </div>
                            <div class="text-base font-black text-white uppercase truncate">${m.displayName}</div>
                            <div class="text-[10px] text-white/30 font-mono">@${m.username}</div>
                        </div>
                    </div>`).join('')}
                </div>
            </div>`;
        }

        // ── STAFF FULL LIST ──────────────────────────────────────────
        let staffHtml = '';
        if (staff.length > 0) {
            const staffCards = staff.map(m => `
            <div class="member-card relative rounded-xl overflow-hidden border border-white/8 bg-[#0c0b16] hover:border-white/20 transition-all p-3 flex items-center gap-3">
                <div class="w-12 h-12 rounded-lg overflow-hidden border border-white/10 bg-slate-900 shrink-0">
                    <img src="${m.avatarUrl}" alt="${m.displayName}" class="w-full h-full object-cover" onerror="this.src='/assets/logo/Logo.gif'" />
                </div>
                <div class="min-w-0 flex-1">
                    <div class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[8px] font-mono border ${c.badge} mb-0.5 uppercase tracking-wider">
                        ${m.roleName}
                    </div>
                    <div class="text-sm font-bold text-white uppercase truncate leading-tight">${m.displayName}</div>
                    <div class="text-[10px] text-white/25 font-mono truncate">@${m.username}</div>
                </div>
            </div>`).join('');

            staffHtml = `
            <div>
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                    <div class="text-[10px] font-mono text-white/30 uppercase tracking-[0.25em] flex items-center gap-2">
                        <span class="w-1.5 h-1.5 rounded-full bg-white/30 inline-block"></span>
                        DANH SÁCH ${dept.shortName || ''} TOÀN THÀNH (<span id="staff-visible-count-${color}">${staff.length}</span>)
                    </div>
                    <input type="text" placeholder="Tìm tên nhân viên..." id="staff-search-${color}"
                        class="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-white/30 transition-colors w-full sm:w-56 font-mono"
                    />
                </div>
                <div id="staff-grid-${color}" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    ${staffCards}
                </div>
            </div>`;
        }

        container.innerHTML = featuredHtml + staffHtml;

        // Live search
        const searchInput = document.getElementById(`staff-search-${color}`);
        const staffGrid = document.getElementById(`staff-grid-${color}`);
        const visibleCount = document.getElementById(`staff-visible-count-${color}`);
        if (searchInput && staffGrid) {
            searchInput.addEventListener('input', () => {
                const q = searchInput.value.toLowerCase();
                let shown = 0;
                staffGrid.querySelectorAll('.member-card').forEach(card => {
                    const name = card.querySelector('.text-white')?.textContent.toLowerCase() || '';
                    const match = name.includes(q);
                    card.style.display = match ? '' : 'none';
                    if (match) shown++;
                });
                if (visibleCount) visibleCount.textContent = shown;
            });
        }
    }

    loadDepartmentData();
});
