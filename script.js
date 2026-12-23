document.addEventListener("DOMContentLoaded", () => {
  const audio = document.getElementById("audio");
  const results = document.getElementById("results");
  const featured = document.getElementById("featured");
  const searchForm = document.getElementById("searchForm");
  const searchInput = document.getElementById("search");
  const status = document.getElementById("status");
  let songs = [];
  let currentIndex = -1;
  let currentList = [];
  let favorites = JSON.parse(localStorage.getItem("frostifyFavorites") || "[]");
  let playlists = JSON.parse(localStorage.getItem("frostifyPlaylists") || "{}");
  const featuredSongs = [
    {
      id: "local1",
      title: "Northern Lights",
      artist: "FROSTIFY",
      artwork: "https://placehold.co/300x300/173d50/ffffff?text=Northern+Lights",
      previewUrl: "songs/song1.mp3"
    },
    {
      id: "local2",
      title: "Midnight Dreams",
      artist: "FROSTIFY",
      artwork: "https://placehold.co/300x300/292044/ffffff?text=Midnight+Dreams",
      previewUrl: "songs/song2.mp3"
    },
    {
      id: "local3",
      title: "Ocean Waves",
      artist: "FROSTIFY",
      artwork: "https://placehold.co/300x300/174a59/ffffff?text=Ocean+Waves",
      previewUrl: "songs/song3.mp3"
    },
    {
      id: "local4",
      title: "Golden Moments",
      artist: "FROSTIFY",
      artwork: "https://placehold.co/300x300/66502b/ffffff?text=Golden+Moments",
      previewUrl: "songs/song4.mp3"
    }
  ];
  function saveData() {
    localStorage.setItem("frostifyFavorites", JSON.stringify(favorites));
    localStorage.setItem("frostifyPlaylists", JSON.stringify(playlists));
  }
  function makeCard(song) {
    const card = document.createElement("article");
    card.className = "song-card";
    const img = document.createElement("img");
    img.src = song.artwork;
    img.alt = song.title;
    img.loading = "lazy";
    const title = document.createElement("h3");
    title.textContent = song.title;
    const artist = document.createElement("p");
    artist.textContent = song.artist;
    const actions = document.createElement("div");
    actions.className = "card-actions";
    const play = document.createElement("button");
    play.textContent = "▶ Play";
    play.addEventListener("click", () => playSong(song));
    const like = document.createElement("button");
    like.textContent = favorites.some(item => item.id === song.id)
      ? "♥ Saved" : "♡ Like";
    like.addEventListener("click", () => toggleFavorite(song));
    const add = document.createElement("button");
    add.textContent = "+ Playlist";
    add.addEventListener("click", () => addToPlaylist(song));
    actions.append(play, like, add);
    card.append(img, title, artist, actions);
    return card;
  }
  function displaySongs(list, container) {
    container.replaceChildren();
    if (!list.length) {
      container.textContent = "No songs to display.";
      return;
    }
    list.forEach(song => container.appendChild(makeCard(song)));
  }
  async function searchMusic(term) {
    if (!term.trim()) {
      status.textContent = "Enter a song or artist to search.";
      return;
    }
    status.textContent = "Searching for music...";
    results.replaceChildren();
    document.getElementById("sectionTitle").textContent = "Search Results";
    try {
      const url = "https://itunes.apple.com/search?term=" +
        encodeURIComponent(term) + "&entity=song&limit=50";
      const response = await fetch(url);
      if (!response.ok) throw new Error("Search request failed");
      const data = await response.json();
      songs = data.results.map(item => ({
        id: "itunes-" + item.trackId,
        title: item.trackName,
        artist: item.artistName,
        album: item.collectionName || "Single",
        artwork: item.artworkUrl100
          ? item.artworkUrl100.replace("100x100", "300x300")
          : "https://placehold.co/300x300/173d50/ffffff?text=FROSTIFY",
        previewUrl: item.previewUrl || "",
        musicUrl: item.trackViewUrl || ""
      }));
      if (!songs.length) {
        status.textContent = "No results found. Try another search.";
        return;
      }
      status.textContent = songs.length + " songs found.";
      currentList = songs;
      displaySongs(songs, results);
    } catch (error) {
      console.error(error);
      status.textContent =
        "Could not search right now. Check your internet connection and try again.";
    }
  }
  searchForm.addEventListener("submit", event => {
    event.preventDefault();
    searchMusic(searchInput.value);
  });
  function playSong(song) {
    if (!song.previewUrl) {
      alert("A playable preview is not available for this song.");
      return;
    }
    audio.src = song.previewUrl;
    audio.play().then(() => {
      document.getElementById("playBtn").textContent = "Ⅱ";
    }).catch(() => {
      alert("Unable to play this preview. Please try another song.");
    });
    document.getElementById("playerTitle").textContent = song.title;
    document.getElementById("playerArtist").textContent = song.artist;
    document.getElementById("playerArtwork").src = song.artwork;
    currentList = currentList.length ? currentList : [song];
    currentIndex = currentList.findIndex(item => item.id === song.id);
  }
  function toggleFavorite(song) {
    const exists = favorites.some(item => item.id === song.id);
    if (exists) {
      favorites = favorites.filter(item => item.id !== song.id);
    } else {
      favorites.push(song);
    }
    saveData();
    if (document.getElementById("sectionTitle").textContent === "Favourites") {
      displaySongs(favorites, results);
    } else {
      displaySongs(songs, results);
      displaySongs(featuredSongs, featured);
    }
  }
  function showFavorites() {
    document.getElementById("sectionTitle").textContent = "Favourites";
    document.getElementById("featuredSection").style.display = "none";
    status.textContent = favorites.length + " saved songs.";
    displaySongs(favorites, results);
  }
  function addToPlaylist(song) {
    const names = Object.keys(playlists);
    if (!names.length) {
      const name = prompt("Enter a name for your new playlist:");
      if (!name || !name.trim()) return;
      playlists[name.trim()] = [];
    }
    const playlistName = prompt(
      "Enter playlist name:\n" + Object.keys(playlists).join(", ")
    );
    if (!playlistName || !playlists[playlistName]) {
      alert("Playlist not found.");
      return;
    }
    if (!playlists[playlistName].some(item => item.id === song.id)) {
      playlists[playlistName].push(song);
      saveData();
      renderPlaylistNames();
      alert("Song added to " + playlistName);
    } else {
      alert("This song is already in that playlist.");
    }
  }
  function renderPlaylistNames() {
    const box = document.getElementById("playlistNames");
    box.replaceChildren();
    Object.keys(playlists).forEach(name => {
      const button = document.createElement("button");
      button.textContent = "♫ " + name;
      button.addEventListener("click", () => openPlaylist(name));
      box.appendChild(button);
    });
  }
  function createPlaylist() {
    const name = prompt("What would you like to call your playlist?");
    if (!name || !name.trim()) return;
    if (playlists[name.trim()]) {
      alert("That playlist already exists.");
      return;
    }
    playlists[name.trim()] = [];
    saveData();
    renderPlaylistNames();
    openPlaylist(name.trim());
  }
  function openPlaylist(name) {
    document.getElementById("sectionTitle").textContent = name;
    document.getElementById("featuredSection").style.display = "none";
    status.textContent = "Your playlist";
    displaySongs(playlists[name] || [], results);
  }
  document.getElementById("discoverBtn").addEventListener("click", () => {
    document.getElementById("sectionTitle").textContent = "Featured Music";
    document.getElementById("featuredSection").style.display = "block";
    status.textContent = "Explore music and discover something new.";
    results.replaceChildren();
    displaySongs(featuredSongs, featured);
  });
  document.getElementById("favoritesBtn")
    .addEventListener("click", showFavorites);
  document.getElementById("playlistsBtn").addEventListener("click", () => {
    document.getElementById("sectionTitle").textContent = "Your Playlists";
    document.getElementById("featuredSection").style.display = "none";
    status.textContent = "Choose a playlist from the left side.";
    results.replaceChildren();
    Object.keys(playlists).forEach(name => {
      const button = document.createElement("button");
      button.textContent = name;
      button.className = "account-btn";
      button.style.margin = "5px";
      button.addEventListener("click", () => openPlaylist(name));
      results.appendChild(button);
    });
  });
  document.getElementById("createPlaylistBtn")
    .addEventListener("click", createPlaylist);
  document.getElementById("playBtn").addEventListener("click", () => {
    if (!audio.src) {
      alert("Choose a song first.");
      return;
    }
    if (audio.paused) {
      audio.play();
      document.getElementById("playBtn").textContent = "Ⅱ";
    } else {
      audio.pause();
      document.getElementById("playBtn").textContent = "▶";
    }
  });
  function playNext(direction) {
    if (!currentList.length || currentIndex < 0) return;
    currentIndex =
      (currentIndex + direction + currentList.length) % currentList.length;
    playSong(currentList[currentIndex]);
  }
  document.getElementById("nextBtn")
    .addEventListener("click", () => playNext(1));
  document.getElementById("previousBtn")
    .addEventListener("click", () => playNext(-1));
  audio.addEventListener("ended", () => playNext(1));
  audio.addEventListener("timeupdate", () => {
    const progress = document.getElementById("progress");
    if (audio.duration) {
      progress.value = (audio.currentTime / audio.duration) * 100;
      document.getElementById("currentTime").textContent =
        formatTime(audio.currentTime);
      document.getElementById("duration").textContent =
        formatTime(audio.duration);
    }
  });
  document.getElementById("progress").addEventListener("input", event => {
    if (audio.duration) {
      audio.currentTime = (event.target.value / 100) * audio.duration;
    }
  });
  document.getElementById("volume").addEventListener("input", event => {
    audio.volume = Number(event.target.value);
  });
  function formatTime(seconds) {
    if (!Number.isFinite(seconds)) return "0:00";
    const minutes = Math.floor(seconds / 60);
    const remaining = Math.floor(seconds % 60);
    return minutes + ":" + String(remaining).padStart(2, "0");
  }
  audio.volume = 0.8;
  currentList = featuredSongs;
  displaySongs(featuredSongs, featured);
  renderPlaylistNames();
});