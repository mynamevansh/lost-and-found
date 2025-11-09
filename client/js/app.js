function navigateWithLoader(url) {
    const loadingScreen = document.getElementById('loading-screen');
    if (loadingScreen) {
        loadingScreen.classList.add('visible');
        loadingScreen.classList.remove('hidden');
        try { 
            sessionStorage.setItem('navigating', '1'); 
        } catch (e) {
            console.error('SessionStorage error:', e);
        }
    }

    setTimeout(() => {
        window.location.assign(url);
    }, 800);
}

window.addEventListener('load', () => {
    const loadingScreen = document.getElementById('loading-screen');
    try {
        const navigating = sessionStorage.getItem('navigating');
        if (navigating) {
            sessionStorage.removeItem('navigating');
            if (loadingScreen) {
                setTimeout(() => {
                    loadingScreen.classList.remove('visible');
                    loadingScreen.classList.add('hidden');
                }, 1200);
            }
            return;
        }

        if (loadingScreen) {
            setTimeout(() => {
                loadingScreen.classList.remove('visible');
                loadingScreen.classList.add('hidden');
            }, 1200);
        }
    } catch (e) {
        console.error('Load handler error:', e);
        if (loadingScreen) {
            loadingScreen.classList.remove('visible');
            loadingScreen.classList.add('hidden');
        }
    }
});