// =================================
// FROSTIFY MUSIC PLATFORM
// Original JavaScript
// =================================

const songs = [
    {
        id: 1,
        title: "Northern Lights",
        artist: "Frostify Originals",
        audio: "songs/song1.mp3",
        cover: "linear-gradient(135deg,#123456,#65DDFB)"
    },

    {
        id: 2,
        title: "Midnight Dreams",
        artist: "Frostify Originals",
        audio: "songs/song2.mp3",
        cover: "linear-gradient(135deg,#402060,#A78BFA)"
    },

    {
        id: 3,
        title: "Ocean Waves",
        artist: "Frostify Originals",
        audio: "songs/song3.mp3",
        cover: "linear-gradient(135deg,#064E64,#22D3EE)"
    },

    {
        id: 4,
        title: "Golden Moments",
        artist: "Frostify Originals",
        audio: "songs/song4.mp3",
        cover: "linear-gradient(135deg,#78350F,#FBBF24)"
    }
];

// ELEMENTS

const audio = document.getElementById("audio");
const songList = document.getElementById("songList");
const nowPlaying = document.getElementById("nowPlaying");
const playBtn = document.getElementById("playBtn");
const progress = document.getElementById("progress");
const volume = document.getElementById("volume");
const search = document.getElementById("search");

// DATA STORAGE

let currentSong = 0;

let favorites = JSON.parse(
    localStorage.getItem("frostifyFavorites") || "[]"
);

let playlists = JSON.parse(
    localStorage.getItem("frostifyPlaylists") || "[]"
);

// DISPLAY SONGS

function displaySongs(list) {

    songList.innerHTML = "";

    if (list.length === 0) {
        songList.textContent = "No songs found.";
        return;
    }

    list.forEach(song => {

        const card = document.createElement("div");
        card.className = "song";

        const cover = document.createElement("div");

        cover.style.background = song.cover;
        cover.style.width = "100%";
        cover.style.aspectRatio = "1";
        cover.style.borderRadius = "12px";
        cover.style.display = "grid";
        cover.style.placeItems = "center";
        cover.style.fontSize = "35px";
        cover.textContent = "❄️";

        const title = document.createElement("h3");
        title.textContent = song.title;

        const artist = document.createElement("p");
        artist.textContent = song.artist;

        const play = document.createElement("button");
        play.textContent = "▶ Play";

        play.onclick = () => playSong(
            songs.indexOf(song)
        );

        const favourite = document.createElement("button");

        favourite.textContent =
            favorites.includes(song.id) ? "❤️" : "♡";

        favourite.onclick = () => favoriteSong(song.id);

        card.append(
            cover,
            title,
            artist,
            play,
            favourite
        );

        songList.appendChild(card);

    });

}

// PLAY MUSIC

function playSong(index) {

    if (index < 0 || index >= songs.length) return;

    currentSong = index;

    audio.src = songs[index].audio;

    nowPlaying.textContent =
        songs[index].title + " - " + songs[index].artist;

    audio.play()
        .then(() => {
            playBtn.textContent = "⏸";
        })
        .catch(() => {
            playBtn.textContent = "▶";
            nowPlaying.textContent =
                "Add the correct music file to play this song.";
        });

}

// PLAY AND PAUSE

function togglePlay() {

    if (!audio.src) {
        playSong(currentSong);
        return;
    }

    if (audio.paused) {

        audio.play();

        playBtn.textContent = "⏸";

    } else {

        audio.pause();

        playBtn.textContent = "▶";

    }

}

// NEXT SONG

function nextSong() {

    currentSong = (currentSong + 1) % songs.length;

    playSong(currentSong);

}

// PREVIOUS SONG

function previousSong() {

    currentSong =
        (currentSong - 1 + songs.length) % songs.length;

    playSong(currentSong);

}

// FAVOURITES

function favoriteSong(id) {

    if (favorites.includes(id)) {

        favorites = favorites.filter(item => item !== id);

    } else {

        favorites.push(id);

    }

    localStorage.setItem(
        "frostifyFavorites",
        JSON.stringify(favorites)
    );

    showHome();

}

// SHOW FAVOURITES

function showFavorites() {

    const favouriteSongs = songs.filter(song =>
        favorites.includes(song.id)
    );

    displaySongs(favouriteSongs);

}

// HOME

function showHome() {

    displaySongs(songs);

}

// CREATE PLAYLIST

function createPlaylist() {

    const name = prompt("Enter your playlist name:");

    if (!name || !name.trim()) return;

    playlists.push({
        id: Date.now(),
        name: name.trim(),
        songs: []
    });

    savePlaylists();

    showPlaylists();

}

// SAVE PLAYLISTS

function savePlaylists() {

    localStorage.setItem(
        "frostifyPlaylists",
        JSON.stringify(playlists)
    );

}

// SHOW PLAYLISTS

function showPlaylists() {

    songList.innerHTML = "";

    const heading = document.createElement("h2");
    heading.textContent = "My Playlists";

    songList.appendChild(heading);

    const createButton = document.createElement("button");

    createButton.textContent = "+ Create Playlist";

    createButton.onclick = createPlaylist;

    songList.appendChild(createButton);

    playlists.forEach(playlist => {

        const item = document.createElement("div");

        item.className = "song";

        const name = document.createElement("h3");
        name.textContent = "📁 " + playlist.name;

        const open = document.createElement("button");

        open.textContent = "Open";

        open.onclick = () => {

            displaySongs(
                songs.filter(song =>
                    playlist.songs.includes(song.id)
                )
            );

        };

        const add = document.createElement("button");

        add.textContent = "Add song";

        add.onclick = () => {

            const available = songs.filter(song =>
                !playlist.songs.includes(song.id)
            );

            if (!available.length) {
                alert("All available songs are already added.");
                return;
            }

            const choice = prompt(
                "Enter song number:\n" +
                available.map((song, index) =>
                    `${index + 1}. ${song.title}`
                ).join("\n")
            );

            const number = Number(choice);

            if (
                Number.isInteger(number) &&
                number >= 1 &&
                number <= available.length
            ) {

                playlist.songs.push(available[number - 1].id);

                savePlaylists();

                showPlaylists();

            }

        };

        item.append(name, open, add);

        songList.appendChild(item);

    });

}

// SEARCH

search.addEventListener("input", function () {

    const query = this.value.toLowerCase();

    const results = songs.filter(song =>

        song.title.toLowerCase().includes(query) ||

        song.artist.toLowerCase().includes(query)

    );

    displaySongs(results);

});

// MUSIC PROGRESS

audio.addEventListener("timeupdate", () => {

    if (audio.duration) {

        progress.value =
            (audio.currentTime / audio.duration) * 100;

    }

});

// SEEK MUSIC

progress.addEventListener("input", () => {

    if (audio.duration) {

        audio.currentTime =
            (progress.value / 100) * audio.duration;

    }

});

// VOLUME CONTROL

volume.addEventListener("input", () => {

    audio.volume = volume.value / 100;

});

// AUTOMATIC NEXT SONG

audio.addEventListener("ended", nextSong);

// UPDATE PLAY BUTTON

audio.addEventListener("play", () => {
    playBtn.textContent = "⏸";
});

audio.addEventListener("pause", () => {
    playBtn.textContent = "▶";
});

// INITIAL SETTINGS

audio.volume = 0.7;

progress.value = 0;

showHome();