document.addEventListener('DOMContentLoaded', async () => {
    const carsSlider = document.getElementById('cars-slider');
    const donatorsGrid = document.getElementById('donators-grid');
    const statusBanner = document.getElementById('discord-status-banner');

    try {
        const response = await fetch('/api/vinh-danh');
        const result = await response.json();

        if (result.success) {
            renderCars(result.data.exclusiveCars || []);
            renderDonators(result.data.donators || []);
        } else {
            showError("Không thể tải dữ liệu Vinh Danh.");
        }
    } catch (error) {
        console.error("Error fetching Vinh Danh data:", error);
        showError("Lỗi kết nối đến máy chủ.");
    }

    function renderCars(cars) {
        if (!cars || cars.length === 0) {
            carsSlider.innerHTML = `
                <div class="w-full text-center py-12 text-white/30 font-mono text-sm">
                    <i class="ri-error-warning-line text-3xl mb-3 block text-gold/50"></i>
                    Chưa có dữ liệu Xe Độc Quyền (hoặc chưa cấu hình Kênh Discord).
                </div>`;
            return;
        }

        carsSlider.innerHTML = '';
        cars.forEach((car, index) => {
            const card = document.createElement('div');
            card.className = "flex-none w-[320px] snap-center group";
            card.innerHTML = `
                <div class="holo-card p-0 rounded-2xl overflow-hidden border border-white/5 relative h-full">
                    <!-- Top Badge -->
                    <div class="absolute top-3 right-3 z-10 px-2 py-1 bg-gold/90 text-slate-900 text-[10px] font-black rounded-lg uppercase shadow-lg shadow-gold/20">
                        VIP
                    </div>
                    
                    <!-- Car Image -->
                    <div class="h-48 overflow-hidden bg-black/40 relative">
                        <div class="absolute inset-0 bg-gradient-to-t from-[#0f0a1e] to-transparent z-0"></div>
                        <img src="${car.imageUrl}" alt="${car.carName}" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 relative z-0 opacity-80 group-hover:opacity-100" onerror="this.src='/assets/logo/Logo.gif'; this.classList.add('opacity-30', 'p-10')">
                    </div>
                    
                    <!-- Content -->
                    <div class="p-5 relative z-10 -mt-8 bg-gradient-to-b from-transparent to-[#0f0a1e]">
                        <div class="text-[9px] font-mono text-gold mb-1 uppercase tracking-widest border-b border-gold/20 pb-1 inline-block">XE ĐỘC QUYỀN</div>
                        <h3 class="text-xl font-black text-white uppercase tracking-wider truncate mb-2">${car.carName}</h3>
                        
                        <div class="flex items-center gap-2 mt-4 bg-white/5 p-2 rounded-xl border border-white/5">
                            <img src="${car.author.avatarUrl}" class="w-6 h-6 rounded-full border border-white/10" onerror="this.src='/assets/logo/Logo.gif'">
                            <span class="text-xs font-bold text-white/70 truncate flex-1">${car.ownerName} - <span class="text-cyan-400 font-mono text-[10px]">CHỦ XE</span></span>
                        </div>
                    </div>
                </div>
            `;
            carsSlider.appendChild(card);
        });
    }

    function renderDonators(donators) {
        if (!donators || donators.length === 0) {
            donatorsGrid.innerHTML = `
                <div class="col-span-full text-center py-12 text-white/30 font-mono text-sm">
                    <i class="ri-error-warning-line text-3xl mb-3 block text-cyan-500/50"></i>
                    Chưa có dữ liệu Nhà Tài Trợ (hoặc chưa cấu hình Role ID).
                </div>`;
            return;
        }

        donatorsGrid.innerHTML = '';
        donators.forEach(donator => {
            const card = document.createElement('div');
            card.className = "bg-[#0c1424] hover:bg-[#111c33] border border-cyan-500/30 hover:border-cyan-400/60 transition-all duration-300 rounded-xl p-3 flex items-center gap-3 group relative overflow-hidden shadow-[0_0_15px_rgba(6,182,212,0.1)] hover:shadow-[0_0_20px_rgba(6,182,212,0.2)]";
            card.innerHTML = `
                <div class="absolute inset-0 bg-gradient-to-r from-cyan-500/0 via-cyan-500/10 to-cyan-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
                <div class="w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-cyan-500/40 relative z-10">
                    <img src="${donator.avatarUrl}" alt="${donator.displayName}" class="w-full h-full object-cover" onerror="this.src='/assets/logo/Logo.gif'; this.classList.add('opacity-50', 'p-2')">
                </div>
                <div class="min-w-0 flex-1 relative z-10">
                    <div class="flex items-center gap-1 mb-0.5">
                        <i class="ri-gem-fill text-[10px] text-cyan-400 drop-shadow-[0_0_5px_rgba(6,182,212,0.8)]"></i>
                        <span class="text-[9px] font-black text-cyan-400 uppercase tracking-wider">DONATOR MEMBER</span>
                    </div>
                    <div class="text-sm font-bold text-white truncate">${donator.displayName}</div>
                    <div class="text-[10px] font-mono text-white/40 truncate">GOLDEN DONATOR</div>
                </div>
            `;
            donatorsGrid.appendChild(card);
        });
    }

    function showError(msg) {
        carsSlider.innerHTML = `<div class="text-red-400 font-mono text-sm p-4 w-full text-center">${msg}</div>`;
        donatorsGrid.innerHTML = `<div class="text-red-400 font-mono text-sm p-4 col-span-full text-center">${msg}</div>`;

        statusBanner.className = "mb-12 bg-red-500/10 border border-red-500/30 p-4 rounded-xl flex items-center justify-between";
        statusBanner.innerHTML = `
            <div class="flex items-center gap-3">
                <i class="ri-error-warning-fill text-xl text-red-400"></i>
                <div class="text-sm font-bold text-red-400">${msg}</div>
            </div>
        `;
        statusBanner.classList.remove('hidden');
    }
});
