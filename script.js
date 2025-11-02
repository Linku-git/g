// Music Player State
let playlist = [];
let currentTrackIndex = 0;
let audio = new Audio();
let isPlaying = false;

// DOM Elements
const fileInput = document.getElementById('file-input');
const playlistItems = document.getElementById('playlist-items');
const playBtn = document.getElementById('play-btn');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const progressBar = document.getElementById('progress');
const volumeSlider = document.getElementById('volume');
const currentTimeEl = document.getElementById('current-time');
const durationEl = document.getElementById('duration');
const songTitleEl = document.getElementById('song-title');

// Event Listeners
fileInput.addEventListener('change', handleFileUpload);
playBtn.addEventListener('click', togglePlay);
prevBtn.addEventListener('click', playPrevious);
nextBtn.addEventListener('click', playNext);
progressBar.addEventListener('input', seekTrack);
volumeSlider.addEventListener('input', changeVolume);

// Audio Event Listeners
audio.addEventListener('timeupdate', updateProgress);
audio.addEventListener('ended', playNext);
audio.addEventListener('loadedmetadata', updateDuration);

// Initialize volume
audio.volume = volumeSlider.value / 100;

// Handle File Upload
function handleFileUpload(e) {
    const files = Array.from(e.target.files);

    files.forEach(file => {
        if (file.type === 'audio/mpeg' || file.type === 'audio/mp3') {
            const song = {
                name: file.name.replace('.mp3', ''),
                file: file,
                url: URL.createObjectURL(file)
            };
            playlist.push(song);
        }
    });

    renderPlaylist();

    // Auto-play first song if playlist was empty
    if (playlist.length === files.length) {
        loadTrack(0);
    }
}

// Render Playlist
function renderPlaylist() {
    playlistItems.innerHTML = '';

    playlist.forEach((song, index) => {
        const li = document.createElement('li');
        li.className = index === currentTrackIndex ? 'active' : '';

        const songName = document.createElement('span');
        songName.textContent = song.name;

        const removeBtn = document.createElement('button');
        removeBtn.className = 'remove-btn';
        removeBtn.textContent = 'Remove';
        removeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            removeSong(index);
        });

        li.appendChild(songName);
        li.appendChild(removeBtn);
        li.addEventListener('click', () => loadTrack(index));

        playlistItems.appendChild(li);
    });
}

// Load Track
function loadTrack(index) {
    if (playlist.length === 0) return;

    currentTrackIndex = index;
    const song = playlist[currentTrackIndex];

    audio.src = song.url;
    songTitleEl.textContent = song.name;

    renderPlaylist();
}

// Toggle Play/Pause
function togglePlay() {
    if (playlist.length === 0) return;

    if (isPlaying) {
        audio.pause();
        playBtn.textContent = '▶';
        isPlaying = false;
    } else {
        audio.play();
        playBtn.textContent = '⏸';
        isPlaying = true;
    }
}

// Play Previous Track
function playPrevious() {
    if (playlist.length === 0) return;

    currentTrackIndex = (currentTrackIndex - 1 + playlist.length) % playlist.length;
    loadTrack(currentTrackIndex);

    if (isPlaying) {
        audio.play();
    }
}

// Play Next Track
function playNext() {
    if (playlist.length === 0) return;

    currentTrackIndex = (currentTrackIndex + 1) % playlist.length;
    loadTrack(currentTrackIndex);

    if (isPlaying) {
        audio.play();
    }
}

// Update Progress Bar
function updateProgress() {
    if (audio.duration) {
        const progress = (audio.currentTime / audio.duration) * 100;
        progressBar.value = progress;

        currentTimeEl.textContent = formatTime(audio.currentTime);
    }
}

// Update Duration
function updateDuration() {
    if (audio.duration) {
        durationEl.textContent = formatTime(audio.duration);
    }
}

// Seek Track
function seekTrack() {
    const seekTime = (progressBar.value / 100) * audio.duration;
    audio.currentTime = seekTime;
}

// Change Volume
function changeVolume() {
    audio.volume = volumeSlider.value / 100;
}

// Remove Song from Playlist
function removeSong(index) {
    // If removing current song, stop playback
    if (index === currentTrackIndex && isPlaying) {
        audio.pause();
        playBtn.textContent = '▶';
        isPlaying = false;
    }

    // Revoke object URL to free memory
    URL.revokeObjectURL(playlist[index].url);

    // Remove from playlist
    playlist.splice(index, 1);

    // Adjust current track index
    if (index < currentTrackIndex) {
        currentTrackIndex--;
    } else if (index === currentTrackIndex) {
        if (playlist.length > 0) {
            currentTrackIndex = Math.min(currentTrackIndex, playlist.length - 1);
            loadTrack(currentTrackIndex);
        } else {
            songTitleEl.textContent = 'No song selected';
            currentTimeEl.textContent = '0:00';
            durationEl.textContent = '0:00';
            progressBar.value = 0;
        }
    }

    renderPlaylist();
}

// Format Time (seconds to mm:ss)
function formatTime(seconds) {
    if (isNaN(seconds)) return '0:00';

    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}
