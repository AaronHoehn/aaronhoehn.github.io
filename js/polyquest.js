/* Poly Quest Trailer: startet mit Ton. Blockiert der Browser das,
   läuft er stumm an und der Ton geht beim ersten Klick / Tastendruck an. */
(() => {
    const iframe = document.getElementById('pq-trailer-video');
    const soundBtn = document.getElementById('pq-sound');
    if (!iframe || !soundBtn) return;

    let player;
    let waitingForClick = false;

    function enableSound() {
        waitingForClick = false;
        document.removeEventListener('click', enableSound);
        document.removeEventListener('keydown', enableSound);
        soundBtn.hidden = true;
        player.unMute();
        player.playVideo();
    }

    function playMuted() {
        if (waitingForClick) return;
        waitingForClick = true;
        player.mute();
        player.playVideo();
        soundBtn.hidden = false;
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
