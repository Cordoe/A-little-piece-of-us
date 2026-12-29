
document.addEventListener("DOMContentLoaded", () => {

  // =====================================
  // 1. STEP INSIDE
  // =====================================

  const beginButton = document.getElementById("beginButton");

  if (beginButton) {
    beginButton.addEventListener("click", () => {
      document.body.classList.add("entered");

      beginButton.innerHTML = 'Welcome in <span>♡</span>';

      const memories = document.getElementById("memories");

      if (memories) {
        setTimeout(() => {
          memories.scrollIntoView({ behavior: "smooth" });
        }, 250);
      }
    });
  }


  // =====================================
  // 2. MOBILE NAVIGATION
  // =====================================

  const menuToggle = document.getElementById("menuToggle");
  const mainNav = document.getElementById("mainNav");

  if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("active");

      menuToggle.setAttribute("aria-expanded", isOpen);
      menuToggle.textContent = isOpen ? "✕" : "☰";
    });

    mainNav.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        mainNav.classList.remove("active");
        menuToggle.textContent = "☰";
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }


  // =====================================
  // 3. BACKGROUND MUSIC - THREE TRACKS
  // =====================================

  const musicButton = document.getElementById("musicButton");
  const musicLabel = document.getElementById("musicLabel");
  const backgroundMusic = document.getElementById("backgroundMusic");
  const nextTrackButton = document.getElementById("nextTrackButton");

  const musicTracks = [
    "assets/music/track-1.mp3",
    "assets/music/track-2.mp3",
    "assets/music/track-3.mp3"
  ];

  let currentTrack = 0;
  let userPausedMusic = false;
  let musicTransitioning = false;
  let activeFadeCancel = null;

  const musicVolume = 0.35;
  const fadeDuration = 2000;

  if (musicButton && backgroundMusic) {

    backgroundMusic.src = musicTracks[currentTrack];
    backgroundMusic.loop = false;
    // Automatically play the next track when the current one ends

backgroundMusic.addEventListener("ended", async () => {

  if (musicTransitioning) return;

  musicTransitioning = true;

  try {

    currentTrack = (currentTrack + 1) % musicTracks.length;

    backgroundMusic.src = musicTracks[currentTrack];
    backgroundMusic.load();

    backgroundMusic.volume = 0;

    await backgroundMusic.play();

    updateMusicButton(true);

    await fadeMusic(musicVolume);

  } catch (error) {

    console.error("Automatic track change failed:", error);

    backgroundMusic.pause();
    backgroundMusic.volume = musicVolume;

    updateMusicButton(false);

  } finally {

    musicTransitioning = false;

  }

});
    backgroundMusic.volume = musicVolume;
    backgroundMusic.preload = "auto";

    // Safely cancel an existing fade

    function stopFade() {
      if (activeFadeCancel) {
        activeFadeCancel();
      }
    }


    // Smooth and interruptible volume fade

    function fadeMusic(targetVolume) {

      stopFade();

      return new Promise(resolve => {

        const startingVolume = backgroundMusic.volume;
        const startTime = performance.now();

        let animationFrame = null;
        let completed = false;

        function finishFade() {

          if (completed) return;

          completed = true;

          if (animationFrame !== null) {
            cancelAnimationFrame(animationFrame);
          }

          if (activeFadeCancel === finishFade) {
            activeFadeCancel = null;
          }

          resolve();
        }

        activeFadeCancel = finishFade;

        function animateFade(currentTime) {

          if (completed) return;

          const progress = Math.min(
            (currentTime - startTime) / fadeDuration,
            1
          );

          const newVolume =
            startingVolume +
            (targetVolume - startingVolume) * progress;

          backgroundMusic.volume = Math.max(
            0,
            Math.min(1, newVolume)
          );

          if (progress < 1) {

            animationFrame = requestAnimationFrame(animateFade);

          } else {

            backgroundMusic.volume = Math.max(
              0,
              Math.min(1, targetVolume)
            );

            finishFade();

          }
        }

        animationFrame = requestAnimationFrame(animateFade);

      });
    }


    // Update music button appearance

    function updateMusicButton(isPlaying) {

      if (musicLabel) {
        musicLabel.textContent = isPlaying
          ? "Pause music"
          : "Play music";
      }

      musicButton.setAttribute(
        "aria-pressed",
        String(isPlaying)
      );
    }


    // Start music

    async function startMusic() {

      if (musicTransitioning || !backgroundMusic.paused) return;

      musicTransitioning = true;

      try {

        backgroundMusic.volume = 0;

        await backgroundMusic.play();

        updateMusicButton(true);

        await fadeMusic(musicVolume);

      } catch (error) {

        console.error("Music playback failed:", error);

        backgroundMusic.pause();
        backgroundMusic.volume = musicVolume;

        updateMusicButton(false);

      } finally {

        musicTransitioning = false;

      }
    }


    // Play and pause button

    musicButton.addEventListener("click", async () => {

      if (musicTransitioning) return;

      if (backgroundMusic.paused) {

        userPausedMusic = false;

        await startMusic();

      } else {

        userPausedMusic = true;
        musicTransitioning = true;

        try {

          await fadeMusic(0);

          backgroundMusic.pause();

          updateMusicButton(false);

        } finally {

          musicTransitioning = false;

        }
      }

    });


    // Next track button

    if (nextTrackButton) {

      nextTrackButton.addEventListener("click", async () => {

        if (musicTransitioning) return;

        const wasPlaying = !backgroundMusic.paused;

        musicTransitioning = true;
        nextTrackButton.disabled = true;

        try {

          // Fade out current track if playing

          if (wasPlaying) {

            await fadeMusic(0);

            backgroundMusic.pause();

          }

          // Select next track

          currentTrack = (currentTrack + 1) % musicTracks.length;

          backgroundMusic.src = musicTracks[currentTrack];

          backgroundMusic.load();

          // Continue playing if the previous track was playing

          if (wasPlaying) {

            backgroundMusic.volume = 0;

            await backgroundMusic.play();

            updateMusicButton(true);

            await fadeMusic(musicVolume);

          } else {

            backgroundMusic.volume = musicVolume;

            updateMusicButton(false);

          }

        } catch (error) {

          console.error("Track switching failed:", error);

          backgroundMusic.pause();
          backgroundMusic.volume = musicVolume;

          updateMusicButton(false);

        } finally {

          stopFade();

          nextTrackButton.disabled = false;
          musicTransitioning = false;

        }

      });

    }


    // Start music after visitor enters the website

    if (beginButton) {

      beginButton.addEventListener("click", () => {

        if (!userPausedMusic && backgroundMusic.paused) {
          startMusic();
        }

      });

    }

  }


  // =====================================
  // 4. LITTLE THINGS - TURN THE CARDS
  // =====================================

  const reasonCards = document.querySelectorAll(".reason-card");

  reasonCards.forEach(card => {
    card.addEventListener("click", () => {
      const isFlipped = card.classList.toggle("flipped");

      card.setAttribute("aria-pressed", String(isFlipped));
    });
  });


  // =====================================
  // 5. FIND A LITTLE MEMORY
  // =====================================

  const memoryButton = document.getElementById("memoryButton");
  const memoryReveal = document.getElementById("memoryReveal");
  const memoryResult = document.getElementById("memoryResult");
  const memoryPhoto = document.getElementById("memoryPhoto");
  const memoryPhotoImage = document.getElementById("memoryPhotoImage");

  const memoryMessages = [
    {
      text: "I hope you know that even the smallest moments with you can become the ones I remember most. ♡",
      image: "assets/images/memory-1.jpg"
    },
    {
      text: "If I could keep one thing from an ordinary day, it would be the happiness hidden in the little moments we share.",
      image: "assets/images/memory-2.jpg"
    },
    {
      text: "I hope we keep growing, not away from each other, but into something even more beautiful together Ama nakuweka kwa chupa. ✿",
      image: "assets/images/memory-3.jpg"
    },
    {
      text: "I hope we never run out of random conversations, unexpected laughs and little memories to look back on.",
      image: "assets/images/memory-4.jpg"
    },
    {
      text: "On the easy days, let's celebrate us. On the difficult ones, let's remember where we started.",
      image: "assets/images/memory-5.jpg"
    },
    {
      text: "If today feels ordinary, remember that you are still My favourite part of the day. ♡",
      image: "assets/images/memory-6.jpg"
    },
    {
      text: "One day, I hope we look back at all these little moments and realise how much they meant.",
      image: "assets/images/memory-7.jpg"
    },
    {
      text: "There's so much more ahead of us. More laughter, more adventures, more lessons and more reasons to choose us.✨",
      image: "assets/images/memory-8.jpg"
    }
  ];

  let lastMemoryIndex = -1;

  if (memoryButton && memoryReveal && memoryResult) {

    memoryButton.addEventListener("click", () => {

      let randomIndex;

      do {
        randomIndex = Math.floor(
          Math.random() * memoryMessages.length
        );
      } while (
        memoryMessages.length > 1 &&
        randomIndex === lastMemoryIndex
      );

      lastMemoryIndex = randomIndex;

      const selectedMemory = memoryMessages[randomIndex];

      memoryReveal.textContent = selectedMemory.text;

      memoryResult.hidden = false;

      if (memoryPhoto) {
        memoryPhoto.hidden = true;
      }

      memoryButton.textContent = "Find another little memory ↗";

      memoryResult.classList.remove("show");

      if (memoryPhotoImage && memoryPhoto) {

        memoryPhotoImage.onload = () => {
          memoryPhoto.hidden = false;
        };

        memoryPhotoImage.onerror = () => {
          memoryPhoto.hidden = true;
        };

        memoryPhotoImage.alt = "Photograph accompanying a little memory";
        memoryPhotoImage.src = selectedMemory.image;
      }

      requestAnimationFrame(() => {
        memoryResult.classList.add("show");
      });

    });
  }


  // =====================================
  // 6. LETTER POPUP
  // =====================================

  const openLetterButton = document.getElementById("openLetterButton");
  const envelopeButton = document.getElementById("envelopeButton");
  const letterModal = document.getElementById("letterModal");
  const closeLetterButton = document.getElementById("closeLetterButton");

  const letterTitle = document.getElementById("letterTitle");
  const letterContent = document.getElementById("letterContent");
  const letterDate = document.getElementById("letterDate");
  const letterSignoff = document.getElementById("letterSignoff");

  let letterCloseTimer;

  // Create flower animation

  function createFlowers() {

    const flowers = ["✿", "❀", "🌸", "✾", "♡"];

    for (let i = 0; i < 14; i++) {

      const flower = document.createElement("span");

      flower.className = "flower-burst";

      flower.textContent = flowers[
        Math.floor(Math.random() * flowers.length)
      ];

      flower.style.left = Math.random() * 100 + "vw";

      flower.style.animationDelay = Math.random() * 0.8 + "s";

      flower.style.setProperty(
        "--drift",
        (Math.random() * 160 - 80) + "px"
      );

      document.body.appendChild(flower);

      setTimeout(() => {
        flower.remove();
      }, 3500);
    }
  }


  // Set letter content

  function setLetterContent(title, message, dateText = "A NOTE, JUST FOR YOU") {

    if (letterTitle) {
      letterTitle.textContent = title;
    }

    if (letterContent) {

      letterContent.replaceChildren();

      const paragraphs = message
        .split("\n")
        .filter(paragraph => paragraph.trim() !== "");

      paragraphs.forEach(paragraph => {

        const p = document.createElement("p");

        p.textContent = paragraph;

        letterContent.appendChild(p);
      });
    }

    if (letterDate) {
      letterDate.textContent = dateText;
    }

    if (letterSignoff) {
      letterSignoff.innerHTML = "With love From Maweu, <span>♡</span>";
    }
  }


  // Open popup

  function openLetter() {

    if (!letterModal) return;

    clearTimeout(letterCloseTimer);

    letterModal.hidden = false;

    letterModal.classList.add("active");

    document.body.classList.add("modal-open");

    createFlowers();
  }


  // Close popup

  function closeLetter() {

    if (!letterModal || letterModal.hidden) return;

    letterModal.classList.remove("active");

    document.body.classList.remove("modal-open");

    clearTimeout(letterCloseTimer);

    letterCloseTimer = setTimeout(() => {

      if (!letterModal.classList.contains("active")) {
        letterModal.hidden = true;
      }

    }, 250);
  }


  // Default main letter

  const defaultLetterMessage = [
    `I don't think I've ever properly explained why I fell in love with you. It wasn't simply because you felt the same way or because of the beautiful moments we've shared. It was because of how you made me feel, in ways I didn't even know I needed, and how you inspired me to become a better version of myself.

Somewhere along the way, you healed something in me I hadn't realised was broken. Whether you know it or not, you've changed me. You've made me want to do better, reach higher and become someone I'm proud of. You've become one of the reasons I look at my goals differently, someone who makes me want to achieve more and build something meaningful.

With you, I've found the courage to pour my heart out without constantly being afraid of what it might mean to be vulnerable. You make me feel heard, valued and special, and I hope you never underestimate how much that means to me.

I respect you in ways words will probably never fully capture. Not just for what you do, but for the person you are and the impact you've had on me without even trying.

And if there's one thing I hope you never doubt, it's this: I love you. For how you make me feel, for the person you've inspired me to become, and for the beautiful difference you've made in my life.

Thank you for being someone I never knew I needed, but will always be grateful I met. ♡`
  ].join("\n\n");


  // Main letter buttons

  function openMainLetter() {

    setLetterContent(
      "Dear Mrs. Maweu,",
      defaultLetterMessage,
      "A NOTE, JUST FOR YOU"
    );

    openLetter();
  }

  if (openLetterButton) {
    openLetterButton.addEventListener("click", openMainLetter);
  }

  if (envelopeButton) {
    envelopeButton.addEventListener("click", openMainLetter);
  }


  // =====================================
  // 7. FOUR-LETTER COLLECTION
  // =====================================

  const letterStackItems = document.querySelectorAll(".letter-stack-item");

  letterStackItems.forEach(item => {

    item.addEventListener("click", () => {

      const selectedTitle = item.dataset.letterTitle;
      const selectedMessage = item.dataset.letterBody;

      if (!selectedTitle || !selectedMessage) return;

      setLetterContent(
        selectedTitle,
        selectedMessage,
        "A LETTER FOR THIS MOMENT"
      );

      openLetter();
    });

  });


  // =====================================
  // 8. HIDDEN ENVELOPES
  // =====================================

  const hiddenEnvelopes = document.querySelectorAll(".hidden-envelope");

  hiddenEnvelopes.forEach(envelope => {

    envelope.addEventListener("click", () => {

      const noteTitle = envelope.dataset.noteTitle;
      const noteBody = envelope.dataset.noteBody;

      if (!noteTitle || !noteBody) return;

      setLetterContent(
        noteTitle,
        noteBody,
        "A LITTLE SECRET"
      );

      openLetter();
    });

  });


  // Close letter popup

  if (closeLetterButton) {
    closeLetterButton.addEventListener("click", closeLetter);
  }

  if (letterModal) {

    letterModal.addEventListener("click", event => {

      if (event.target === letterModal) {
        closeLetter();
      }

    });
  }


  // =====================================
  // 9. THERE'S MORE TO COME
  // =====================================

  const moreToComeButton = document.getElementById("moreToComeButton");
  const moreToComeMessage = document.getElementById("moreToComeMessage");

  if (moreToComeButton && moreToComeMessage) {

    moreToComeButton.addEventListener("click", () => {

      const isExpanded =
        moreToComeButton.getAttribute("aria-expanded") === "true";

      if (isExpanded) {

        moreToComeMessage.hidden = true;

        moreToComeButton.setAttribute("aria-expanded", "false");

        moreToComeButton.innerHTML =
          'There\'s something else... <span>♡</span>';

      } else {

        moreToComeMessage.hidden = false;

        moreToComeButton.setAttribute("aria-expanded", "true");

        moreToComeButton.innerHTML =
          'A little more to come <span>✧</span>';

        moreToComeMessage.scrollIntoView({
          behavior: "smooth",
          block: "nearest"
        });
      }

    });
  }


  // =====================================
  // 10. PHOTO PREVIEW
  // =====================================

  const lightbox = document.getElementById("lightbox");
  const lightboxClose = document.getElementById("lightboxClose");
  const lightboxCaption = document.getElementById("lightboxCaption");

  document.querySelectorAll(".gallery-image").forEach(photo => {

    photo.addEventListener("click", () => {

      if (!lightbox) return;

      const caption =
        photo.dataset.photo ||
        photo.getAttribute("aria-label") ||
        "A little memory";

      if (lightboxCaption) {
        lightboxCaption.textContent = caption;
      }

      const existingImage = lightbox.querySelector("img");

      if (existingImage) {
        existingImage.remove();
      }

      const image = photo.querySelector("img");

      if (image && image.src) {

        const preview = document.createElement("img");

        preview.src = image.src;

        preview.alt = image.alt || caption;

        const lightboxContent =
          lightbox.querySelector(".lightbox-content");

        if (lightboxContent) {
          lightboxContent.prepend(preview);
        }
      }

      lightbox.hidden = false;

      lightbox.classList.add("active");

      document.body.classList.add("modal-open");
    });
  });


  function closeLightbox() {

    if (!lightbox || lightbox.hidden) return;

    lightbox.classList.remove("active");

    document.body.classList.remove("modal-open");

    setTimeout(() => {

      if (!lightbox.classList.contains("active")) {
        lightbox.hidden = true;
      }

    }, 250);
  }


  if (lightboxClose) {
    lightboxClose.addEventListener("click", closeLightbox);
  }

  if (lightbox) {

    lightbox.addEventListener("click", event => {

      if (event.target === lightbox) {
        closeLightbox();
      }

    });
  }


  // =====================================
  // 11. CLOSE POPUPS WITH ESCAPE
  // =====================================

  document.addEventListener("keydown", event => {

    if (event.key === "Escape") {

      closeLetter();

      closeLightbox();
    }

  });


  // =====================================
  // 12. GENTLE HERO PHOTO MOVEMENT
  // =====================================

  const supportsHover = window.matchMedia(
    "(hover: hover) and (pointer: fine)"
  ).matches;

  if (supportsHover) {

    document.querySelectorAll(".hero-photo").forEach(photo => {

      photo.addEventListener("mousemove", event => {

        const rect = photo.getBoundingClientRect();

        const x = (event.clientX - rect.left) / rect.width - 0.5;

        const y = (event.clientY - rect.top) / rect.height - 0.5;

        photo.style.translate = `${x * 8}px ${y * 8}px`;
      });

      photo.addEventListener("mouseleave", () => {

        photo.style.translate = "0 0";

      });

    });
  }


  // =====================================
  // 13. FINISH
  // =====================================

  console.log("A Little Piece of Us is ready.");


  // =====================================
  // 14. MEMORY PHOTO CURSOR TRAIL
  // FINAL PAGE ONLY
  // =====================================

  const finalPage = document.getElementById("finalPage");

  if (finalPage) {

    const trailPhotos = [
      "assets/images/memory-1.jpg",
      "assets/images/memory-2.jpg",
      "assets/images/memory-3.jpg",
      "assets/images/memory-4.jpg",
      "assets/images/memory-5.jpg",
      "assets/images/memory-6.jpg",
      "assets/images/memory-7.jpg",
      "assets/images/memory-8.jpg",
      "assets/images/trail-1.jpg",
      "assets/images/trail-2.jpg",
      "assets/images/trail-3.jpg",
      "assets/images/trail-4.jpg",
      "assets/images/trail-5.jpg"
    ];

    let lastTrailX = 0;
    let lastTrailY = 0;
    let lastTrailTime = 0;
    let photoIndex = 0;

    const trailSpacing = 65;
    const trailDelay = 100;
    const maxTrailPhotos = 12;

    function createMemoryTrail(x, y) {

      const now = Date.now();

      const distance = Math.hypot(
        x - lastTrailX,
        y - lastTrailY
      );

      if (distance < trailSpacing || now - lastTrailTime < trailDelay) {
        return;
      }

      lastTrailX = x;
      lastTrailY = y;
      lastTrailTime = now;

      const photo = document.createElement("img");

      photo.src = trailPhotos[photoIndex];

      photo.className = "memory-photo-trail";

      photo.alt = "";

      photo.style.left = `${x}px`;
      photo.style.top = `${y}px`;

      photo.style.setProperty(
        "--trail-rotation",
        `${Math.random() * 24 - 12}deg`
      );

      photo.style.setProperty(
        "--trail-drift",
        `${Math.random() * 50 - 25}px`
      );

      photoIndex = (photoIndex + 1) % trailPhotos.length;

      finalPage.appendChild(photo);

      const existingPhotos = finalPage.querySelectorAll(
        ".memory-photo-trail"
      );

      if (existingPhotos.length > maxTrailPhotos) {
        existingPhotos[0].remove();
      }

      photo.addEventListener("animationend", () => {
        photo.remove();
      });

    }

    finalPage.addEventListener("mousemove", event => {
      createMemoryTrail(event.clientX, event.clientY);
    });

    finalPage.addEventListener("touchmove", event => {

      if (event.touches.length > 0) {

        const touch = event.touches[0];

        createMemoryTrail(touch.clientX, touch.clientY);

      }

    }, { passive: true });

  }
 // =====================================
// FALLING PETALS — WELCOME PAGE
// =====================================

const welcomePage = document.querySelector(".hero");

if (welcomePage) {

    let petalInterval = null;

    function createWelcomePetal() {

        const petal = document.createElement("span");

        petal.classList.add("falling-petal");
        petal.textContent = "🌸";

        petal.style.left = Math.random() * 100 + "%";
        petal.style.animationDuration = (6 + Math.random() * 5) + "s";
        petal.style.fontSize = (14 + Math.random() * 12) + "px";

        welcomePage.appendChild(petal);

        petal.addEventListener("animationend", () => {
            petal.remove();
        });
    }

    const welcomeObserver = new IntersectionObserver((entries) => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {

                if (!petalInterval) {
                    createWelcomePetal();
                    petalInterval = setInterval(createWelcomePetal, 700);
                }

            } else {

                clearInterval(petalInterval);
                petalInterval = null;

            }

        });

    }, {
        threshold: 0.1
    });

    welcomeObserver.observe(welcomePage);
}

});
