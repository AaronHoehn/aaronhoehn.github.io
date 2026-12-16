/* Feature-Videos erst laden und abspielen, wenn sie in Sichtweite sind */
(() => {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(({ target, isIntersecting }) => {
            if (isIntersecting) target.play().catch(() => {});
            else target.pause();
        });
    }, { rootMargin: '200px' });
    document.querySelectorAll('.pq-features video').forEach((video) => observer.observe(video));
})();

/* Poly Quest Trailer: läuft einmal durch und startet mit Ton. Blockiert der Browser
   den Ton, läuft er stumm an und der Ton geht beim ersten Klick / Tastendruck an. */
(() => {
    const VIDEO_ID = 'WvkMwb2uhGE';
    const iframe = document.getElementById('pq-trailer-video');
    if (!iframe) return;

    let player;
    let waitingForClick = false;

    function enableSound() {
        waitingForClick = false;
        document.removeEventListener('click', enableSound);
        document.removeEventListener('keydown', enableSound);
        // nur weiterspielen, wenn er gerade läuft: ein beendeter Trailer startet nicht neu
        const wasPlaying = player.getPlayerState() === YT.PlayerState.PLAYING;
        player.unMute();
        if (wasPlaying) player.playVideo();
    }

    function playMuted() {
        if (waitingForClick) return;
        waitingForClick = true;
        player.mute();
        player.playVideo();
        document.addEventListener('click', enableSound);
        document.addEventListener('keydown', enableSound);
    }

    window.onYouTubeIframeAPIReady = () => {
        player = new YT.Player(iframe, {
            events: {
                onReady: () => {
                    player.unMute();
                    player.playVideo();

                    // Falls nach kurzer Zeit nichts läuft, hat der Browser den Ton-Autostart blockiert
                    setTimeout(() => {
                        const state = player.getPlayerState();
                        if (state === YT.PlayerState.UNSTARTED || state === YT.PlayerState.CUED) playMuted();
                    }, 1500);
                },
                onStateChange: (event) => {
                    // Nach einem Durchlauf stoppen: zurück zum Vorschaubild statt YouTube-Vorschläge
                    if (event.data === YT.PlayerState.ENDED) player.cueVideoById(VIDEO_ID);
                },
                onAutoplayBlocked: playMuted
            }
        });
    };

    // Trailer pausieren, sobald ein Video vergrößert wird, damit sich der Ton nicht überlagert.
    // Am window registriert, damit es nach dem Ton-Einschalten am document läuft.
    window.addEventListener('click', (e) => {
        if (e.target.matches('video.zoomable') && player && player.pauseVideo) player.pauseVideo();
    });

    const api = document.createElement('script');
    api.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(api);
})();
