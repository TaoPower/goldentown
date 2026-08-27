document.addEventListener('DOMContentLoaded', () => {
    // 1. Header scroll handler
    const header = document.querySelector('header[data-nav="true"]');
    if (header) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 40) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        });
    }

    // 2. Active link highlight based on current path
    const currentPath = window.location.pathname;
    const navLinks = document.querySelectorAll('.nav-pill-link, .mobile-nav-link');

    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href && (href === currentPath || (currentPath !== '/' && href.includes(currentPath)))) {
            link.classList.add('active');
        } else if (currentPath === '/' && (href === '/' || href === '#home')) {
            link.classList.add('active');
        }
    });

    // 3. Mobile Hamburger Menu Toggle
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    const mobileMenu = document.querySelector('.mobile-menu-drawer');
    const closeBtn = document.querySelector('.mobile-menu-close');

    if (mobileBtn && mobileMenu) {
        mobileBtn.addEventListener('click', () => {
            mobileMenu.classList.add('active');
            document.body.style.overflow = 'hidden';
        });

        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                mobileMenu.classList.remove('active');
                document.body.style.overflow = '';
            });
        }

        // Close on link click
        mobileMenu.querySelectorAll('a').forEach(l => {
            l.addEventListener('click', () => {
                mobileMenu.classList.remove('active');
                document.body.style.overflow = '';
            });
        });
    }

    // 4. Server IP Copy Functionality & Toast Notification
    const copyButtons = document.querySelectorAll('[data-copy-ip]');
    copyButtons.forEach(btn => {
        btn.addEventListener('click', async (e) => {
            e.preventDefault();
            const ip = btn.getAttribute('data-copy-ip') || 'COOMING SOON';
            try {
                await navigator.clipboard.writeText(`connect ${ip}`);
                showToast(`ĐÃ SAO CHÉP SERVER IP: connect ${ip}`);
            } catch (err) {
                // Fallback for older browsers
                const tempInput = document.createElement('input');
                tempInput.value = `connect ${ip}`;
                document.body.appendChild(tempInput);
                tempInput.select();
                document.execCommand('copy');
                document.body.removeChild(tempInput);
                showToast(`ĐÃ SAO CHÉP SERVER IP: connect ${ip}`);
            }
        });
    });
});

// Global Toast helper
function showToast(message) {
    let toast = document.querySelector('.gt-toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.className = 'gt-toast';
        toast.innerHTML = `<i class="ri-checkbox-circle-fill text-gold text-xl"></i> <span></span>`;
        document.body.appendChild(toast);
    }
    toast.querySelector('span').textContent = message;
    toast.classList.add('show');

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3500);
}

// --- ANTI-CHEAT & PROTECT SOURCE CODE ---
// 1. Disable Right Click
document.addEventListener('contextmenu', event => event.preventDefault());

// 2. Disable Keyboard Shortcuts (F12, Ctrl+Shift+I, Ctrl+U, Ctrl+S)
document.addEventListener('keydown', (e) => {
    // F12
    if (e.key === 'F12' || e.keyCode === 123) {
        e.preventDefault();
        return false;
    }

    // Ctrl + Shift + I (DevTools)
    if (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'i' || e.keyCode === 73)) {
        e.preventDefault();
        return false;
    }

    // Ctrl + Shift + J (Console)
    if (e.ctrlKey && e.shiftKey && (e.key === 'J' || e.key === 'j' || e.keyCode === 74)) {
        e.preventDefault();
        return false;
    }

    // Ctrl + U (View Source)
    if (e.ctrlKey && (e.key === 'U' || e.key === 'u' || e.keyCode === 85)) {
        e.preventDefault();
        return false;
    }

    // Ctrl + S (Save Website)
    if (e.ctrlKey && (e.key === 'S' || e.key === 's' || e.keyCode === 83)) {
        e.preventDefault();
        showToast("Không thể tải mã nguồn trang web này!");
        return false;
    }
});

// 3. Debugger Trap (annoy users who open DevTools)
setInterval(function () {
    const start = performance.now();
    debugger;
    if (performance.now() - start > 100) {
        // DevTools is likely open and hitting the debugger
        document.body.innerHTML = "<div style='display:flex;height:100vh;width:100vw;background:#000;color:#fff;align-items:center;justify-content:center;font-family:monospace;font-size:24px;'>Truy cập bị từ chối. Vui lòng đóng DevTools.</div>";
    }
}, 2000);
