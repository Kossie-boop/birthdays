const $ = (selector) => document.querySelector(selector);
const envelope = $("#envelope");
const letterPaper = $(".letter-paper");
const envelopeHint = $("#envelopeHint");
const music = $("#backgroundMusic");
const musicToggle = $("#musicToggle");
const musicLabel = $("#musicLabel");
const heroVideo = $("#heroVideo");
const videoStatus = $("#videoStatus");
let envelopeOpened = false;

// The fallback gradient stays behind the video. If streaming fails, the gradient remains visible.
function showVideoStatus(message) {
  videoStatus.textContent = message;
  videoStatus.classList.add("show");
  setTimeout(() => videoStatus.classList.remove("show"), 3500);
}
heroVideo.addEventListener("loadeddata", () =>
  videoStatus.classList.remove("show"),
);
heroVideo.addEventListener("error", () =>
  showVideoStatus(
    "Video unavailable — showing the background artwork instead.",
  ),
);
heroVideo.addEventListener("waiting", () =>
  showVideoStatus("Loading background video…"),
);
heroVideo
  .play()
  .catch(() =>
    showVideoStatus("Tap or refresh to start the background video."),
  );

function scrollToSection(selector) {
  $(selector).scrollIntoView({ behavior: "smooth", block: "start" });
}
function petals(count = 18) {
  const symbols = ["✦", "✧", "✶", "❋", "♡"];
  for (let i = 0; i < count; i++) {
    const item = document.createElement("span");
    item.className = "petal";
    item.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    item.style.left = `${Math.random() * 100}vw`;
    item.style.fontSize = `${12 + Math.random() * 16}px`;
    item.style.setProperty("--drift", `${(Math.random() - 0.5) * 180}px`);
    item.style.animationDuration = `${4 + Math.random() * 3}s`;
    document.body.appendChild(item);
    setTimeout(() => item.remove(), 7500);
  }
}
$("#beginButton").addEventListener("click", () => {
  scrollToSection("#surprise");
  petals(15);
});
envelope.addEventListener("click", () => {
  if (envelopeOpened) {
    scrollToSection("#letter");
    return;
  }
  envelopeOpened = true;
  envelope.classList.add("open");
  envelopeHint.textContent = "YOUR CONGRATULATIONS ARE READY ✦";
  setTimeout(() => {
    letterPaper.classList.add("visible");
    scrollToSection("#letter");
    petals(24);
  }, 950);
});
$("#finalButton").addEventListener("click", () => {
  const message = $("#finalMessage");
  const opened = message.classList.toggle("show");
  $("#finalButton").innerHTML = opened
    ? "A little reminder, always <span>♡</span>"
    : "Reveal your final surprise <span>✧</span>";
  if (opened) petals(30);
});
musicToggle.addEventListener("click", async () => {
  if (music.paused) {
    try {
      await music.play();
      musicLabel.textContent = "Music on";
      musicToggle.classList.add("playing");
    } catch {
      musicLabel.textContent = "";
    }
  } else {
    music.pause();
    musicLabel.textContent = "Music off";
    musicToggle.classList.remove("playing");
  }
});
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.13 },
);
document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
document.querySelectorAll(".photo-card").forEach((card) => {
  card.addEventListener("click", () => {
    const img = card.querySelector("img");
    $("#lightboxImage").src = img.src;
    $("#lightboxImage").alt = img.alt;
    $("#lightboxCaption").textContent =
      card.querySelector(".photo-caption").textContent;
    $("#lightbox").classList.add("open");
    $("#lightbox").setAttribute("aria-hidden", "false");
  });
});
function closeLightbox() {
  $("#lightbox").classList.remove("open");
  $("#lightbox").setAttribute("aria-hidden", "true");
}
$("#lightboxClose").addEventListener("click", closeLightbox);
$("#lightbox").addEventListener("click", (e) => {
  if (e.target.id === "lightbox") closeLightbox();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeLightbox();
});
document.title = "Her Moment to Shine | Nurse Alima";
