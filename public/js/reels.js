document.addEventListener('DOMContentLoaded', async () => {
    const btnStart = document.getElementById('btn-start-reels');
    const btnClose = document.getElementById('btn-close-reels');
    const landingState = document.getElementById('reels-landing');
    const playerContainer = document.getElementById('reels-player-container');
    const videoWrapper = document.getElementById('video-wrapper');
    const statusText = document.getElementById('reels-status');

    // Player UI Elements
    const avatarImg = document.getElementById('player-avatar');
    const likesText = document.getElementById('player-likes');
    const usernameText = document.getElementById('player-username');
    const descText = document.getElementById('player-description');

    // Navigation
    const btnPrev = document.getElementById('btn-prev-video');
    const btnNext = document.getElementById('btn-next-video');

    // Audio
    const btnMute = document.getElementById('btn-mute');
    const muteIcon = document.getElementById('mute-icon');

    let reelsData = [];
    let currentIndex = 0;
    let isMuted = false;
    let currentVideoElement = null; // To hold the <video> or <iframe>

    statusText.innerHTML = '<i class="ri-loader-4-line animate-spin"></i> Đang tải dữ liệu Reels...';

    // Fetch Reels Data
    try {
        const response = await fetch('/api/reels');
        const result = await response.json();

        if (result.success && result.data && result.data.length > 0) {
            reelsData = result.data;
            statusText.innerHTML = `Sẵn sàng! Đã tải ${reelsData.length} video.`;
            btnStart.classList.remove('opacity-50', 'pointer-events-none');
        } else {
            statusText.innerHTML = '<i class="ri-error-warning-line"></i> Chưa có video nào hoặc chưa cấu hình đúng Kênh Discord.';
            btnStart.classList.add('opacity-50', 'pointer-events-none');
        }
    } catch (error) {
        console.error("Error fetching Reels data:", error);
        statusText.innerHTML = '<i class="ri-error-warning-line text-red-400"></i> Lỗi kết nối đến máy chủ.';
        btnStart.classList.add('opacity-50', 'pointer-events-none');
    }

    // Enter Player
    btnStart.addEventListener('click', () => {
        if (reelsData.length === 0) return;
        landingState.classList.add('hidden');
        playerContainer.classList.remove('hidden');
        document.body.style.overflow = 'hidden'; // Prevent body scroll

        // Hide standard navbar if it exists
        const header = document.querySelector('header');
        if (header) header.classList.add('hidden');

        playVideo(currentIndex);
    });

    // Exit Player
    btnClose.addEventListener('click', () => {
        playerContainer.classList.add('hidden');
        landingState.classList.remove('hidden');
        document.body.style.overflow = '';

        const header = document.querySelector('header');
        if (header) header.classList.remove('hidden');

        // Stop current video
        if (currentVideoElement) {
            videoWrapper.innerHTML = '';
            currentVideoElement = null;
        }
    });

    // Navigation Logic
    btnNext.addEventListener('click', () => {
        if (currentIndex < reelsData.length - 1) {
            currentIndex++;
            playVideo(currentIndex);
        }
    });

    btnPrev.addEventListener('click', () => {
        if (currentIndex > 0) {
            currentIndex--;
            playVideo(currentIndex);
        }
    });

    // Mute Logic
    btnMute.addEventListener('click', () => {
        isMuted = !isMuted;
        updateMuteState();
    });

    function updateMuteState() {
        if (isMuted) {
            muteIcon.className = "ri-volume-mute-fill text-xl";
        } else {
            muteIcon.className = "ri-volume-up-fill text-xl";
        }

        if (currentVideoElement && currentVideoElement.tagName.toLowerCase() === 'video') {
            currentVideoElement.muted = isMuted;
        }
        // Note: For iframes (YT/TikTok), programmatic mute is complex due to cross-origin restrictions, 
        // usually rely on user interaction inside the iframe.
    }

    // Play specific video index
    function playVideo(index) {
        if (index < 0 || index >= reelsData.length) return;

        const data = reelsData[index];

        // Update UI
        avatarImg.src = data.author.avatarUrl || '/assets/logo/Logo.gif';
        likesText.innerText = data.likes || 0;
        usernameText.innerText = "@" + (data.author.displayName || data.author.username);

        // Clean description (remove URLs from display if they exist)
        let cleanDesc = data.description.replace(/(https?:\/\/[^\s]+)/g, '').trim();
        if (!cleanDesc) {
            cleanDesc = `Video từ @${data.author.displayName || data.author.username}`;
        }
        descText.innerText = cleanDesc;

        // Render Media
        videoWrapper.innerHTML = ''; // Clear previous

        if (data.videoType === 'video') {
            const video = document.createElement('video');
            video.src = data.videoUrl;
            video.className = "w-full h-full object-cover";
            video.autoplay = true;
            video.loop = true;
            video.muted = isMuted;
            video.playsInline = true;
            videoWrapper.appendChild(video);
            currentVideoElement = video;
        }
        else if (data.videoType === 'youtube') {
            // Convert to embed URL: https://www.youtube.com/shorts/ID -> https://www.youtube.com/embed/ID
            const videoId = data.videoUrl.split('/shorts/')[1]?.split('?')[0];
            if (videoId) {
                const iframe = document.createElement('iframe');
                iframe.src = \`https://www.youtube.com/embed/\${videoId}?autoplay=1&loop=1&playlist=\${videoId}&controls=0&mute=\${isMuted ? 1 : 0}\`;
                iframe.className = "w-full h-full object-cover border-0";
                iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
                videoWrapper.appendChild(iframe);
                currentVideoElement = iframe;
            } else {
                videoWrapper.innerHTML = '<div class="text-white text-center p-4">Invalid YouTube Link</div>';
            }
        }
        else if (data.videoType === 'tiktok') {
            // Embed tiktok via generic iframe block (tiktok embed is a bit weird, using blockquote is standard but iframe works for direct video sometimes, we'll try a generic iframe wrapper or suggest they use direct MP4s for best experience)
            // TikTok oEmbed or iframe is complex without their script. We'll use a placeholder or generic iframe approach if possible.
            // For simplicity, we just put an iframe to the video URL, but TikTok blocks iframe embedding often.
            const iframe = document.createElement('iframe');
            iframe.src = \`https://www.tiktok.com/embed/v2/\${data.videoUrl.split('/video/')[1]?.split('?')[0]}\`;
            iframe.className = "w-full h-full object-cover border-0";
            videoWrapper.appendChild(iframe);
            currentVideoElement = iframe;
        } else {
            videoWrapper.innerHTML = '<div class="text-white text-center p-4 h-full flex items-center justify-center">Không hỗ trợ định dạng này</div>';
        }

        // Update nav button states
        btnPrev.style.opacity = index === 0 ? '0.3' : '1';
        btnPrev.style.pointerEvents = index === 0 ? 'none' : 'auto';
        
        btnNext.style.opacity = index === reelsData.length - 1 ? '0.3' : '1';
        btnNext.style.pointerEvents = index === reelsData.length - 1 ? 'none' : 'auto';
    }
});
