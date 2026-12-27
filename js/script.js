console.log("Spotify Clone JavaScript Loaded");

let currentSong = new Audio();
let songs = [];
let currFolder = "";
let currentIndex = -1;
let currentPlaylistTitle = "";

const playButton = document.querySelector("#play");
const previousButton = document.querySelector("#previous");
const nextButton = document.querySelector("#next");


// CONVERT SECONDS INTO MINUTES:SECONDS

function secondsToMinutesSeconds(seconds) {
    if (isNaN(seconds) || seconds < 0) {
        return "00:00";
    }

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}


// PLAY MUSIC

function playMusic(track) {
    if (!track || !currFolder) return;

    currentIndex = songs.indexOf(track);

    currentSong.src = `/${currFolder}/${encodeURIComponent(track)}`;

    document.querySelector(".songinfo").innerHTML =
        track.replace(/\.mp3$/i, "");

    document.querySelector(".songtime").innerHTML = "00:00 / 00:00";

    playButton.src = "img/play.svg";

    currentSong.play()
        .then(() => {
            playButton.src = "img/pause.svg";
        })
        .catch(error => {
            console.error("Music playback error:", error);
            playButton.src = "img/play.svg";
        });
}


// DISPLAY SONGS

function displaySongs() {
    const songUL = document.querySelector(".songList ul");

    songUL.innerHTML = "";

    songs.forEach((song, index) => {
        const li = document.createElement("li");

        li.innerHTML = `
            <img class="invert" width="34"
                src="img/music.svg" alt="">

            <div class="info">
                <div>${song.replace(/\.mp3$/i, "")}</div>
                <div>${currentPlaylistTitle}</div>
            </div>

            <div class="playnow">
                <span>Play Now</span>
                <img class="invert" src="img/play.svg" alt="">
            </div>
        `;

        li.addEventListener("click", () => {
            playMusic(songs[index]);
        });

        songUL.appendChild(li);
    });
}


// DISPLAY ALBUMS

async function displayAlbums() {

    // FOUR PLAYLISTS

    const folders = [
        "Diljit",
        "karan aujla",
        "Sidhu Moosewala",
        "Arijit Singh"
    ];

    const cardContainer = document.querySelector(".cardContainer");

    cardContainer.innerHTML = "";

    for (const folder of folders) {
        try {
            const response = await fetch(
                `/songs/${encodeURIComponent(folder)}/info.json`
            );

            if (!response.ok) {
                console.error("Album not found:", folder);
                continue;
            }

            const data = await response.json();

            const card = document.createElement("div");

            card.className = "card";
            card.dataset.folder = folder;

            card.innerHTML = `
                <div class="play">
                    <svg width="16" height="16" viewBox="0 0 24 24"
                        fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M5 20V4L19 12L5 20Z"
                            stroke="#141B34"
                            fill="#000"
                            stroke-width="1.5"
                            stroke-linejoin="round" />
                    </svg>
                </div>

                <img src="/songs/${encodeURIComponent(folder)}/cover.jpg" alt="">

                <h2>${data.title}</h2>
                <p>${data.description}</p>
            `;

            cardContainer.appendChild(card);


            // PLAYLIST CARD CLICK EVENT

            card.addEventListener("click", () => {
                console.log("Selected playlist:", folder);

                currFolder = `songs/${folder}`;
                currentPlaylistTitle = data.title;

                // LOAD SONGS ACCORDING TO PLAYLIST

                if (folder === "Diljit") {
                    songs = [
                        "GOAT.mp3",
                        "Born To Shine.mp3"
                    ];
                }

                else if (folder === "karan aujla") {
                    songs = [
                        "Winning Speech.mp3",
                        "Low Fade.mp3"
                    ];
                }

                else if (folder === "Sidhu Moosewala") {
                    songs = [
                        "Levels.mp3",
                        "295.mp3"
                    ];
                }

                else if (folder === "Arijit Singh") {
                    songs = [
                        "Kesariya.mp3",
                        "Tum Hi Ho.mp3"
                    ];
                }

                // STOP PREVIOUS SONG

                currentSong.pause();
                currentSong.removeAttribute("src");
                currentSong.load();

                currentIndex = -1;

                // DISPLAY SONGS

                displaySongs();

                // UPDATE PLAYER INFORMATION

                document.querySelector(".songinfo").innerHTML = data.title;
                document.querySelector(".songtime").innerHTML = "00:00 / 00:00";

                playButton.src = "img/play.svg";

                // HIGHLIGHT SELECTED CARD

                document.querySelectorAll(".card").forEach(item => {
                    item.classList.remove("selected");
                });

                card.classList.add("selected");

                console.log("Playlist loaded:", data.title);
                console.log("Songs:", songs);
            });

        }

        catch (error) {
            console.error("Error loading album:", folder, error);
        }
    }
}


// MAIN FUNCTION

async function main() {
    await displayAlbums();


    // PLAY / PAUSE

    playButton.addEventListener("click", () => {
        if (!currentSong.src) return;

        if (currentSong.paused) {
            currentSong.play()
                .then(() => {
                    playButton.src = "img/pause.svg";
                })
                .catch(error => console.error(error));
        }

        else {
            currentSong.pause();
            playButton.src = "img/play.svg";
        }
    });


    // UPDATE SONG TIME

    currentSong.addEventListener("timeupdate", () => {
        document.querySelector(".songtime").innerHTML =
            `${secondsToMinutesSeconds(currentSong.currentTime)} / ${secondsToMinutesSeconds(currentSong.duration)}`;

        if (currentSong.duration) {
            document.querySelector(".circle").style.left =
                (currentSong.currentTime / currentSong.duration) * 100 + "%";
        }
    });


    // AUTOMATICALLY PLAY NEXT SONG

    currentSong.addEventListener("ended", () => {
        if (currentIndex >= 0 && currentIndex < songs.length - 1) {
            playMusic(songs[currentIndex + 1]);
        }

        else {
            playButton.src = "img/play.svg";
        }
    });


    // SEEKBAR

    document.querySelector(".seekbar").addEventListener("click", e => {
        if (!currentSong.duration) return;

        const percent =
            (e.offsetX / e.currentTarget.getBoundingClientRect().width) * 100;

        document.querySelector(".circle").style.left = percent + "%";

        currentSong.currentTime =
            (currentSong.duration * percent) / 100;
    });


    // HAMBURGER MENU

    document.querySelector(".hamburger").addEventListener("click", () => {
        document.querySelector(".left").style.left = "0";
    });


    // CLOSE MENU

    document.querySelector(".close").addEventListener("click", () => {
        document.querySelector(".left").style.left = "-120%";
    });


    // PREVIOUS SONG

    previousButton.addEventListener("click", () => {
        if (currentIndex > 0) {
            playMusic(songs[currentIndex - 1]);
        }
    });


    // NEXT SONG

    nextButton.addEventListener("click", () => {
        if (currentIndex >= 0 && currentIndex < songs.length - 1) {
            playMusic(songs[currentIndex + 1]);
        }
    });


    // VOLUME CONTROL

    document.querySelector(".range input").addEventListener("input", e => {
        currentSong.volume = Number(e.target.value) / 100;

        document.querySelector(".volume img").src =
            currentSong.volume === 0
                ? "img/mute.svg"
                : "img/volume.svg";
    });


    // MUTE / UNMUTE

    document.querySelector(".volume img").addEventListener("click", e => {
        if (currentSong.volume > 0) {
            currentSong.volume = 0;
            e.target.src = "img/mute.svg";

            document.querySelector(".range input").value = 0;
        }

        else {
            currentSong.volume = 0.1;
            e.target.src = "img/volume.svg";

            document.querySelector(".range input").value = 10;
        }
    });
}


// START APPLICATION

main();