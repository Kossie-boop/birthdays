"use strict";

/*
=========================================================
   BIRTHDAY WEBSITE JAVASCRIPT

   Main systems:
   1. Background video
   2. Scroll reveal
   3. Crown wishes
   4. Jewel wishes
   5. Sealed cards
   6. Gallery / video modal
   7. Accessibility
=========================================================
*/


/* =========================================================
   DOM REFERENCES
========================================================= */

const backgroundVideo = document.getElementById("backgroundVideo");

const crownButton = document.getElementById("crownButton");
const wishMessage = document.getElementById("wishMessage");
const wishText = document.getElementById("wishText");

const jewelCards = document.querySelectorAll(".jewel-card");

const sealedCards = document.querySelectorAll(".sealed-card");

const galleryItems = document.querySelectorAll(".gallery-item");

const mediaModal = document.getElementById("mediaModal");
const modalBackdrop = document.querySelector(".modal-backdrop");
const modalClose = document.getElementById("modalClose");
const modalMedia = document.getElementById("modalMedia");
const modalCaption = document.getElementById("modalCaption");


/* =========================================================
   BACKGROUND VIDEO
========================================================= */

/*
   The video is intentionally handled only here.

   It is NOT connected to:
   - section changes
   - scroll reveal
   - gallery
   - cards
   - wishes
   - modal

   This ensures it remains a continuous background layer.
*/

function initializeBackgroundVideo() {

    if (!backgroundVideo) {
        return;
    }

    backgroundVideo.muted = true;

    const playVideo = () => {
        const playPromise = backgroundVideo.play();

        if (playPromise !== undefined) {
            playPromise.catch(() => {
                /*
                    Some browsers may block autoplay.

                    Because the video is muted and has autoplay,
                    most modern browsers should allow it.
                */
            });
        }
    };

    playVideo();

    /*
        If the browser pauses the video because of a temporary
        playback interruption, attempt to resume it.

        This does not restart the video.
        It simply continues from its current position.
    */
    backgroundVideo.addEventListener("pause", () => {

        if (!document.hidden) {
            playVideo();
        }

    });

}


/* =========================================================
   SCROLL REVEAL
========================================================= */

function initializeScrollReveal() {

    const revealElements = document.querySelectorAll(".reveal");

    if (!revealElements.length) {
        return;
    }


    /*
        Respect users who prefer reduced motion.
    */

    const prefersReducedMotion =
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;


    if (prefersReducedMotion) {

        revealElements.forEach((element) => {
            element.classList.add("visible");
        });

        return;
    }


    const observer = new IntersectionObserver(
        (entries, observerInstance) => {

            entries.forEach((entry) => {

                if (!entry.isIntersecting) {
                    return;
                }

                entry.target.classList.add("visible");

                observerInstance.unobserve(entry.target);

            });

        },
        {
            threshold: 0.12,
            rootMargin: "0px 0px -40px 0px"
        }
    );


    revealElements.forEach((element) => {
        observer.observe(element);
    });

}


/* =========================================================
   CROWN WISH SYSTEM
========================================================= */

const crownWishes = [
    "May this new chapter bring you closer to every dream that makes your heart race.",

    "May you always have the courage to choose the life that makes you genuinely happy.",

    "May the coming year surprise you with opportunities bigger than anything you planned for.",

    "May you never forget how much beauty you bring into the lives of the people around you.",

    "May every difficult road eventually lead you somewhere worth remembering.",

    "May the person you become tomorrow always make the person you are today proud."
];


let currentWishIndex = -1;


function revealCrownWish() {

    if (!crownButton || !wishMessage || !wishText) {
        return;
    }


    let nextIndex;

    do {
        nextIndex =
            Math.floor(Math.random() * crownWishes.length);
    } while (
        crownWishes.length > 1 &&
        nextIndex === currentWishIndex
    );


    currentWishIndex = nextIndex;


    crownButton.classList.remove("active");

    /*
        Force a reflow so the animation can replay.
    */
    void crownButton.offsetWidth;

    crownButton.classList.add("active");


    wishMessage.classList.remove("visible");


    setTimeout(() => {

        wishText.textContent =
            crownWishes[currentWishIndex];

        wishMessage.classList.add("visible");

    }, 180);

}


function initializeCrownWish() {

    if (!crownButton) {
        return;
    }

    crownButton.addEventListener(
        "click",
        revealCrownWish
    );

}


/* =========================================================
   JEWEL WISHES
========================================================= */

function initializeJewelCards() {

    if (!jewelCards.length) {
        return;
    }


    jewelCards.forEach((card) => {

        card.addEventListener("click", () => {

            const message = card.dataset.wish;

            if (!message) {
                return;
            }


            /*
                Toggle the visual state.

                The message appears using a temporary tooltip-like
                replacement. This keeps the layout clean.
            */

            const originalName =
                card.querySelector(".jewel-name");

            const originalHint =
                card.querySelector(".jewel-hint");


            if (!originalName || !originalHint) {
                return;
            }


            const isRevealed =
                card.classList.contains("revealed");


            if (isRevealed) {

                card.classList.remove("revealed");

                originalName.textContent =
                    card.dataset.originalName ||
                    originalName.dataset.defaultText ||
                    originalName.textContent;

                originalHint.textContent =
                    "Tap to reveal";

                return;
            }


            /*
                Store original title the first time.
            */

            if (!card.dataset.originalName) {
                card.dataset.originalName =
                    originalName.textContent;
            }


            card.classList.add("revealed");


            originalName.textContent = "A Wish For You";

            originalHint.textContent = message;

        });

    });

}


/* =========================================================
   SEALED CARDS
========================================================= */

function toggleSealedCard(card) {

    if (!card) {
        return;
    }

    card.classList.toggle("open");

}


function initializeSealedCards() {

    if (!sealedCards.length) {
        return;
    }


    sealedCards.forEach((card) => {

        card.addEventListener("click", () => {
            toggleSealedCard(card);
        });


        /*
            Keyboard support:
            Enter and Space can open the cards.
        */

        card.addEventListener("keydown", (event) => {

            if (
                event.key === "Enter" ||
                event.key === " "
            ) {

                event.preventDefault();

                toggleSealedCard(card);

            }

        });

    });

}


/* =========================================================
   GALLERY MODAL
========================================================= */

let previouslyFocusedElement = null;


function openMediaModal(item) {

    if (!item || !mediaModal) {
        return;
    }


    const type = item.dataset.type;
    const source = item.dataset.src;
    const caption = item.dataset.caption || "";


    if (!source) {
        return;
    }


    previouslyFocusedElement =
        document.activeElement;


    /*
        Clear previous media.
    */

    modalMedia.innerHTML = "";


    if (type === "video") {

        const video =
            document.createElement("video");

        video.src = source;

        video.controls = true;

        video.autoplay = true;

        video.playsInline = true;

        video.setAttribute(
            "aria-label",
            caption || "Birthday memory video"
        );

        modalMedia.appendChild(video);

    } else {

        const image =
            document.createElement("img");

        image.src = source;

        image.alt =
            caption || "Birthday memory";

        image.loading = "eager";

        modalMedia.appendChild(image);

    }


    modalCaption.textContent = caption;


    mediaModal.classList.add("open");

    mediaModal.setAttribute(
        "aria-hidden",
        "false"
    );

    document.body.classList.add("modal-open");


    /*
        Move keyboard focus to close button.
    */

    setTimeout(() => {

        if (modalClose) {
            modalClose.focus();
        }

    }, 50);

}


function closeMediaModal() {

    if (!mediaModal) {
        return;
    }


    /*
        Stop video playback and completely remove it.
    */

    const activeVideo =
        modalMedia.querySelector("video");


    if (activeVideo) {

        activeVideo.pause();

        activeVideo.removeAttribute("src");

        activeVideo.load();

    }


    modalMedia.innerHTML = "";

    modalCaption.textContent = "";


    mediaModal.classList.remove("open");

    mediaModal.setAttribute(
        "aria-hidden",
        "true"
    );

    document.body.classList.remove("modal-open");


    /*
        Return keyboard focus to the element that opened
        the modal.
    */

    if (
        previouslyFocusedElement &&
        typeof previouslyFocusedElement.focus === "function"
    ) {

        previouslyFocusedElement.focus();

    }

}


function initializeGallery() {

    if (!galleryItems.length) {
        return;
    }


    galleryItems.forEach((item) => {

        item.addEventListener("click", () => {

            openMediaModal(item);

        });

    });


    if (modalClose) {

        modalClose.addEventListener(
            "click",
            closeMediaModal
        );

    }


    if (modalBackdrop) {

        modalBackdrop.addEventListener(
            "click",
            closeMediaModal
        );

    }

}


/* =========================================================
   ESCAPE KEY
========================================================= */

function initializeKeyboardControls() {

    document.addEventListener("keydown", (event) => {

        if (
            event.key === "Escape" &&
            mediaModal &&
            mediaModal.classList.contains("open")
        ) {

            closeMediaModal();

        }

    });

}


/* =========================================================
   SMOOTH INTERNAL NAVIGATION
========================================================= */

function initializeNavigation() {

    const internalLinks =
        document.querySelectorAll(
            'a[href^="#"]'
        );


    internalLinks.forEach((link) => {

        link.addEventListener("click", (event) => {

            const targetId =
                link.getAttribute("href");


            if (
                !targetId ||
                targetId === "#"
            ) {
                return;
            }


            const target =
                document.querySelector(targetId);


            if (!target) {
                return;
            }


            event.preventDefault();


            target.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        });

    });

}


/* =========================================================
   INITIALIZATION
========================================================= */

function initializeWebsite() {

    initializeBackgroundVideo();

    initializeScrollReveal();

    initializeCrownWish();

    initializeJewelCards();

    initializeSealedCards();

    initializeGallery();

    initializeKeyboardControls();

    initializeNavigation();

}


/*
    Wait until the document is ready before initializing.
*/

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeWebsite
    );

} else {

    initializeWebsite();

}