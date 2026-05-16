// =============================================
// script.js — Image Gallery Project
// Author : Suggu V S S Charan Reddy
// College: LBRCE | Branch: CSE
// =============================================

// =============================================
// STEP 1: COLLECT ALL THE ELEMENTS WE NEED
// document.querySelectorAll grabs multiple elements
// document.getElementById grabs one specific element
// =============================================

// All gallery cards
const allCards = document.querySelectorAll(".gallery-card");

// All filter buttons (All, Nature, City, etc.)
const filterBtns = document.querySelectorAll(".filter-btn");

// The count text (e.g. "12 photos")
const galleryCount = document.getElementById("gallery-count");

// The "no results" message block
const noResults = document.getElementById("no-results");

// Lightbox elements
const lightbox   = document.getElementById("lightbox");
const lbBackdrop = document.getElementById("lightbox-backdrop");
const lbImg      = document.getElementById("lb-img");
const lbTitle    = document.getElementById("lb-title");
const lbCategory = document.getElementById("lb-category");
const lbCounter  = document.getElementById("lb-counter");
const lbClose    = document.getElementById("lb-close");
const lbPrev     = document.getElementById("lb-prev");
const lbNext     = document.getElementById("lb-next");


// =============================================
// STEP 2: SET UP THE IMAGE DATA ARRAY
// This stores info about every image.
// It matches the cards in the HTML (same order, same index).
// =============================================
const images = [
  // Nature
  { src: "https://picsum.photos/seed/nature1/1200/800", title: "Mountain Sunrise",  category: "Nature"       },
  { src: "https://picsum.photos/seed/nature2/1200/800", title: "Forest Path",       category: "Nature"       },
  { src: "https://picsum.photos/seed/nature3/1200/800", title: "Ocean Horizon",     category: "Nature"       },
  // City
  { src: "https://picsum.photos/seed/city1/1200/800",   title: "Night Street",      category: "City"         },
  { src: "https://picsum.photos/seed/city2/1200/800",   title: "Skyline Dusk",      category: "City"         },
  { src: "https://picsum.photos/seed/city3/1200/800",   title: "Busy Junction",     category: "City"         },
  // Architecture
  { src: "https://picsum.photos/seed/arch1/1200/800",   title: "Glass Tower",       category: "Architecture" },
  { src: "https://picsum.photos/seed/arch2/1200/800",   title: "Stone Bridge",      category: "Architecture" },
  { src: "https://picsum.photos/seed/arch3/1200/800",   title: "Old Cathedral",     category: "Architecture" },
  // Abstract
  { src: "https://picsum.photos/seed/abstract1/1200/800", title: "Colour Waves",    category: "Abstract"     },
  { src: "https://picsum.photos/seed/abstract2/1200/800", title: "Geometric Light", category: "Abstract"     },
  { src: "https://picsum.photos/seed/abstract3/1200/800", title: "Fluid Forms",     category: "Abstract"     },
];

// Track which image is currently open in the lightbox
let currentIndex = 0;

// Track which filter is active ("all", "nature", etc.)
let activeFilter = "all";


// =============================================
// FUNCTION 1: revealCards()
// Adds the "visible" CSS class to each card
// with a small delay between each one.
// This creates a staggered "fade in" effect on load.
// =============================================
function revealCards() {
  allCards.forEach(function(card, i) {
    // setTimeout delays each card by 60ms × its position
    // So card 0 appears at 0ms, card 1 at 60ms, card 2 at 120ms, etc.
    setTimeout(function() {
      card.classList.add("visible");
    }, i * 60);
  });
}

// Run reveal when the page loads
revealCards();


// =============================================
// FUNCTION 2: filterGallery(category)
// Shows only the cards matching the chosen category.
// Called when a filter button is clicked.
// =============================================
function filterGallery(category) {
  activeFilter = category;  // remember the current filter

  let visibleCount = 0;  // how many cards are currently showing

  // Loop through every card
  allCards.forEach(function(card) {
    const cardCategory = card.getAttribute("data-category"); // e.g. "nature"

    // "all" shows everything; otherwise match the category
    if (category === "all" || cardCategory === category) {
      card.classList.remove("hidden");    // show this card
      card.classList.add("visible");      // make sure it's animated in
      visibleCount++;
    } else {
      card.classList.add("hidden");       // hide this card
      card.classList.remove("visible");
    }
  });

  // Update the photo count text
  galleryCount.textContent = visibleCount + (visibleCount === 1 ? " photo" : " photos");

  // Show "no results" message if nothing matches
  if (visibleCount === 0) {
    noResults.classList.add("show");
  } else {
    noResults.classList.remove("show");
  }
}


// =============================================
// STEP 3: ATTACH CLICK EVENTS TO FILTER BUTTONS
// When a button is clicked → run filterGallery()
// =============================================
filterBtns.forEach(function(btn) {
  btn.addEventListener("click", function() {

    // Remove "active" class from all buttons first
    filterBtns.forEach(function(b) {
      b.classList.remove("active");
    });

    // Add "active" to the clicked button
    btn.classList.add("active");

    // Get the filter value from data-filter attribute
    const filter = btn.getAttribute("data-filter");

    // Run the filter function
    filterGallery(filter);
  });
});


// =============================================
// FUNCTION 3: openLightbox(index)
// Opens the lightbox and shows the image at [index]
// =============================================
function openLightbox(index) {
  currentIndex = index;

  // Get the image data from our array
  const imgData = images[index];

  // Set the lightbox image source and alt text
  lbImg.src = imgData.src;
  lbImg.alt = imgData.title;

  // Set caption text
  lbTitle.textContent    = imgData.title;
  lbCategory.textContent = imgData.category;

  // Update counter (human-readable: "3 / 12")
  updateCounter();

  // Show the lightbox by adding the "active" class
  lightbox.classList.add("active");

  // Prevent background page from scrolling while lightbox is open
  document.body.style.overflow = "hidden";
}


// =============================================
// FUNCTION 4: closeLightbox()
// Hides the lightbox popup
// =============================================
function closeLightbox() {
  lightbox.classList.remove("active");

  // Allow background scrolling again
  document.body.style.overflow = "";

  // Clear the image so it doesn't flash old image next time
  lbImg.src = "";
}


// =============================================
// FUNCTION 5: showNext()
// Moves to the next image in the current filtered set
// =============================================
function showNext() {
  // Get list of currently visible card indices
  const visibleIndices = getVisibleIndices();

  // Find where we are in that list
  let pos = visibleIndices.indexOf(currentIndex);

  // Move forward, wrap around to start if at end
  pos = (pos + 1) % visibleIndices.length;

  // Load the next image
  changeImage(visibleIndices[pos]);
}


// =============================================
// FUNCTION 6: showPrev()
// Moves to the previous image in the current filtered set
// =============================================
function showPrev() {
  const visibleIndices = getVisibleIndices();

  let pos = visibleIndices.indexOf(currentIndex);

  // Move backward; if at start, wrap to the end
  pos = (pos - 1 + visibleIndices.length) % visibleIndices.length;

  changeImage(visibleIndices[pos]);
}


// =============================================
// HELPER: getVisibleIndices()
// Returns an array of indices for the currently
// visible (non-hidden) cards.
// This is used so Prev/Next only go through
// the filtered images, not all 12.
// =============================================
function getVisibleIndices() {
  const indices = [];

  allCards.forEach(function(card) {
    if (!card.classList.contains("hidden")) {
      // data-index attribute tells us the image array index
      const idx = parseInt(card.getAttribute("data-index"));
      indices.push(idx);
    }
  });

  return indices;
}


// =============================================
// HELPER: changeImage(index)
// Swaps the lightbox image to a new one
// =============================================
function changeImage(index) {
  currentIndex = index;
  const imgData = images[index];

  // Update image — the CSS animation makes it fade in
  lbImg.src = imgData.src;
  lbImg.alt = imgData.title;

  // Update captions
  lbTitle.textContent    = imgData.title;
  lbCategory.textContent = imgData.category;

  // Update counter
  updateCounter();
}


// =============================================
// HELPER: updateCounter()
// Updates the "X / Y" counter in the lightbox caption
// =============================================
function updateCounter() {
  const visibleIndices = getVisibleIndices();

  // Find our position (1-based, so +1 for display)
  const pos = visibleIndices.indexOf(currentIndex) + 1;

  lbCounter.textContent = pos + " / " + visibleIndices.length;
}


// =============================================
// STEP 4: ATTACH CLICK EVENTS TO GALLERY CARDS
// When any card is clicked → open lightbox
// =============================================
allCards.forEach(function(card) {
  card.addEventListener("click", function() {
    // data-index tells us which image in the array
    const index = parseInt(card.getAttribute("data-index"));
    openLightbox(index);
  });
});


// =============================================
// STEP 5: LIGHTBOX BUTTON EVENTS
// =============================================

// Close button click
lbClose.addEventListener("click", closeLightbox);

// Backdrop click (clicking outside the box)
lbBackdrop.addEventListener("click", closeLightbox);

// Previous button
lbPrev.addEventListener("click", showPrev);

// Next button
lbNext.addEventListener("click", showNext);


// =============================================
// STEP 6: KEYBOARD NAVIGATION
// Arrow keys and Escape key for accessibility
// =============================================
document.addEventListener("keydown", function(event) {

  // Only act if lightbox is actually open
  if (!lightbox.classList.contains("active")) return;

  if (event.key === "ArrowRight") {
    showNext();
  }
  else if (event.key === "ArrowLeft") {
    showPrev();
  }
  else if (event.key === "Escape") {
    closeLightbox();
  }
});


// =============================================
// STEP 7: SWIPE SUPPORT (Mobile touch)
// Detects left/right swipes to navigate images
// =============================================
let touchStartX = 0;  // where finger touched down

lightbox.addEventListener("touchstart", function(e) {
  touchStartX = e.changedTouches[0].screenX;  // record start X position
});

lightbox.addEventListener("touchend", function(e) {
  const touchEndX = e.changedTouches[0].screenX;  // where finger lifted
  const diff = touchStartX - touchEndX;

  // Swipe left (next) or swipe right (prev)
  if (Math.abs(diff) > 50) {  // only count if finger moved more than 50px
    if (diff > 0) {
      showNext();  // swiped left → next image
    } else {
      showPrev();  // swiped right → prev image
    }
  }
});
