document.addEventListener('DOMContentLoaded', () => {
    // --- Global Navigation Logic ---
    function navigate(currentPageId, nextPageId) {
        const currentPage = document.getElementById(currentPageId);
        const nextPage = document.getElementById(nextPageId);

        if (currentPage && nextPage) {
            currentPage.classList.remove('active');
            // Timeout ensures the fade-out/fade-in animation looks smooth
            setTimeout(() => {
                nextPage.classList.add('active');
            }, 10);
        }
    }

    // Event listener for all 'Next' and 'Back' buttons
    document.querySelectorAll('.nav-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const currentScreen = e.target.closest('.screen');
            const currentId = currentScreen.id;

            if (e.target.dataset.next) {
                navigate(currentId, e.target.dataset.next);
            } else if (e.target.dataset.prev) {
                navigate(currentId, e.target.dataset.prev);
            }
        });
    });

    // --- Page 2: Memory Matching Game Logic ---
    const grid = document.getElementById('tic-tac-toe-grid');
    const nextBtn = document.getElementById('game-next-btn');

    // 4 unique icons for 4 pairs (total 8 cards) - CHANGE THESE EMOJIS!
    const icons = ['💖', '🦐', '🐣', '🌸']; 
    let cardsArray = [...icons, ...icons]; 
    let flippedCards = []; 
    let matchesFound = 0; 
    let lockBoard = false; 
    const totalMatches = icons.length; 

    // Fisher-Yates Shuffle Algorithm for randomizing cards
    function shuffle(array) {
        let currentIndex = array.length, randomIndex;
        while (currentIndex !== 0) {
            randomIndex = Math.floor(Math.random() * currentIndex);
            currentIndex--;
            [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
        }
        return array;
    }

    function setupGameGrid() {
        grid.innerHTML = '';
        matchesFound = 0;
        nextBtn.disabled = true;
        lockBoard = false;
        cardsArray = shuffle([...icons, ...icons]); // Re-shuffle the cards

        cardsArray.forEach((icon, index) => {
            const card = document.createElement('div');
            card.classList.add('grid-cell');
            card.innerHTML = `<span class="icon-face hidden">${icon}</span>`;
            card.dataset.icon = icon;
            card.addEventListener('click', flipCard);
            grid.appendChild(card);
        });
    }

    function flipCard() {
        if (lockBoard) return; 
        if (this.classList.contains('flipped') || this === flippedCards[0]) return; 

        // Show the icon face
        this.querySelector('.icon-face').classList.remove('hidden');
        this.classList.add('flipped');

        flippedCards.push(this);

        if (flippedCards.length === 2) {
            lockBoard = true;
            checkForMatch();
        }
    }

    function checkForMatch() {
        const [card1, card2] = flippedCards;
        const isMatch = card1.dataset.icon === card2.dataset.icon;

        isMatch ? disableCards() : unflipCards();
    }

    function disableCards() {
        // Match found!
        const [card1, card2] = flippedCards;
        card1.removeEventListener('click', flipCard);
        card2.removeEventListener('click', flipCard);
        
        card1.classList.add('matched');
        card2.classList.add('matched');

        resetBoard();
        
        matchesFound++;
        if (matchesFound === totalMatches) {
            gameWon();
        }
    }

    function unflipCards() {
        setTimeout(() => {
            // No match, flip them back
            flippedCards.forEach(card => {
                card.querySelector('.icon-face').classList.add('hidden');
                card.classList.remove('flipped');
            });
            resetBoard();
        }, 1000); // 1-second delay to see the cards
    }

    function resetBoard() {
        flippedCards = [];
        lockBoard = false;
    }

    function gameWon() {
        const message = document.createElement('p');
        message.classList.add('win-message');
        message.innerHTML = 'You found all the matches! Proceed, my love. ❤️';
        // Ensure only one win message exists
        const oldMessage = grid.parentElement.querySelector('.win-message');
        if (oldMessage) oldMessage.remove(); 
        grid.parentElement.insertBefore(message, grid.nextElementSibling);
        nextBtn.disabled = false;
    }

    setupGameGrid(); // Initialize the game on load


    // --- Page 5: Music Player Logic ---
    const audioPlayer = document.getElementById('audio-player');
    const playPauseBtn = document.getElementById('play-pause-btn');
    const nextSongBtn = document.getElementById('next-song-btn');
    const prevSongBtn = document.getElementById('prev-song-btn');
    const songTitleEl = document.getElementById('song-title');
    const musicStatusEl = document.getElementById('music-status');
    const albumArtEl = document.getElementById('album-art');
    const currentTimeEl = document.getElementById('current-time');
    const durationEl = document.getElementById('duration');
    const seekBar = document.getElementById('seek-bar');

    // Define your playlist here:
    const playlist = [
        // NOTE: MAKE SURE THESE FILE NAMES MATCH YOUR ASSETS!
        { title: "Dupatawali", src: "song1.mp3", art: "art1.png" },
        { title: "Thousand Years", src: "song2.mp3", art: "art2.png" },
        { title: "Jo Tum Mere Ho", src: "song3.mp3", art: "art3.png" }
    ];

    let currentSongIndex = 0;

    function formatTime(time) {
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60).toString().padStart(2, '0');
        return `${minutes}:${seconds}`;
    }

    function loadSong(index, shouldPlay = false) {
        const song = playlist[index];
        audioPlayer.src = song.src;
        songTitleEl.textContent = song.title;
        albumArtEl.src = song.art;
        musicStatusEl.textContent = 'LOADING...';
        playPauseBtn.innerHTML = '<i class="fas fa-play"></i>';
        if (shouldPlay) {
            audioPlayer.load(); 
            audioPlayer.play();
        }
    }

    function togglePlayPause() {
        if (audioPlayer.paused) {
            audioPlayer.play();
        } else {
            audioPlayer.pause();
        }
    }

    function playNextSong() {
        currentSongIndex = (currentSongIndex + 1) % playlist.length;
        loadSong(currentSongIndex, true);
    }

    function playPrevSong() {
        currentSongIndex = (currentSongIndex - 1 + playlist.length) % playlist.length;
        loadSong(currentSongIndex, true);
    }

    // Set up listeners for music controls
    playPauseBtn.addEventListener('click', togglePlayPause);
    nextSongBtn.addEventListener('click', playNextSong);
    prevSongBtn.addEventListener('click', playPrevSong);
    audioPlayer.addEventListener('ended', playNextSong);

    // Audio Player status updates
    audioPlayer.addEventListener('play', () => {
        musicStatusEl.textContent = '🎶 NOW PLAYING 🎶';
        playPauseBtn.innerHTML = '<i class="fas fa-pause"></i>';
    });
    audioPlayer.addEventListener('pause', () => {
        musicStatusEl.textContent = 'PAUSED';
        playPauseBtn.innerHTML = '<i class="fas fa-play"></i>';
    });
    audioPlayer.addEventListener('loadedmetadata', () => {
        durationEl.textContent = formatTime(audioPlayer.duration);
        seekBar.max = audioPlayer.duration;
    });
    audioPlayer.addEventListener('timeupdate', () => {
        currentTimeEl.textContent = formatTime(audioPlayer.currentTime);
        seekBar.value = audioPlayer.currentTime;
    });

    // Seek bar interaction
    seekBar.addEventListener('input', () => {
        audioPlayer.currentTime = seekBar.value;
    });

    loadSong(currentSongIndex); // Start by loading the first song
});