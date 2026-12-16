/* Poly Quest Trailer: läuft einmal durch und startet mit Ton. Blockiert der Browser
   den Ton, läuft er stumm an und der Ton geht beim ersten Klick / Tastendruck an. */
(() => {
    const VIDEO_ID = 'WvkMwb2uhGE';
    const iframe = document.getElementById('pq-trailer-video');
    const controls = document.querySelector('.pq-controls');
    const toggleArea = document.getElementById('pq-toggle');
    const playBtn = document.getElementById('pq-play');
    const soundBtn = document.getElementById('pq-sound');
    const fullscreenBtn = document.getElementById('pq-fullscreen');
    if (!iframe || !controls) return;

    let player;
    let waitingForClick = false;

    const isPlaying = () => player.getPlayerState() === YT.PlayerState.PLAYING;

    function enableSound() {
        waitingForClick = false;
        document.removeEventListener('click', enableSound);
        document.removeEventListener('keydown', enableSound);
        soundBtn.textContent = '🔊';
        player.unMute();
        player.playVideo();
    }

    function playMuted() {
        if (waitingForClick) return;
        waitingForClick = true;
        player.mute();
        player.playVideo();
        soundBtn.textContent = '🔇 Click for sound';
        document.addEventListener('click', enableSound);
        document.addEventListener('keydown', enableSound);
    }

    // Solange auf den ersten Klick gewartet wird, schaltet der nur den Ton ein (enableSound)
    function togglePlay() {
        if (waitingForClick) return;
        if (isPlaying()) player.pauseVideo();
        else player.playVideo();
    }

    function toggleSound() {
        if (waitingForClick) return;
        const muted = player.isMuted();
        if (muted) player.unMute();
        else player.mute();
        soundBtn.textContent = muted ? '🔊' : '🔇';
    }

    function onStateChange(event) {
        playBtn.textContent = event.data === YT.PlayerState.PLAYING ? '❚❚' : '▶';
        // Nach einem Durchlauf stoppen: zurück zum Vorschaubild statt YouTube-Vorschläge
        if (event.data === YT.PlayerState.ENDED) player.cueVideoById(VIDEO_ID);
    }

    window.onYouTubeIframeAPIReady = () => {
        player = new YT.Player(iframe, {
            events: {
                onReady: () => {
                    controls.hidden = false;
                    toggleArea.addEventListener('click', togglePlay);
                    playBtn.addEventListener('click', togglePlay);
                    soundBtn.addEventListener('click', toggleSound);
                    fullscreenBtn.addEventListener('click', () => iframe.requestFullscreen());

                    player.unMute();
                    player.playVideo();

                    // Falls nach kurzer Zeit nichts läuft, hat der Browser den Ton-Autostart blockiert
                    setTimeout(() => {
                        const state = player.getPlayerState();
                        if (state === YT.PlayerState.UNSTARTED || state === YT.PlayerState.CUED) playMuted();
                    }, 1500);
                },
                onStateChange,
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
