function initMenu() {
const nav = document.querySelector("nav.greedy");
const btn = nav.querySelector("button");
const vlinks = nav.querySelector(".links");
const hlinks = nav.querySelector(".hidden-links");

let numOfItems = 0;
let totalSpace = 0;
const breakWidths = [];

// Calculate the total width of visible links
Array.from(vlinks.children).forEach((child) => {
  const width = child.offsetWidth;
  totalSpace += width;
  numOfItems += 1;
  breakWidths.push(totalSpace);
});

let availableSpace, numOfVisibleItems, requiredSpace;

function check() {
  availableSpace = vlinks.clientWidth - 10; // Subtracting some padding
  numOfVisibleItems = vlinks.children.length;
  requiredSpace = breakWidths[numOfVisibleItems - 1];

  if (requiredSpace > availableSpace) {
    // Move last item to hidden links
    hlinks.insertBefore(vlinks.lastElementChild, hlinks.firstChild);
    numOfVisibleItems -= 1;
    check();
  } else if (availableSpace > breakWidths[numOfVisibleItems]) {
    // Move first hidden item to visible links
    vlinks.appendChild(hlinks.firstElementChild);
    numOfVisibleItems += 1;
  }

  // Update button count and visibility
  btn.setAttribute("count", numOfItems - numOfVisibleItems);
  if (numOfVisibleItems === numOfItems) {
    btn.classList.add("hidden");
  } else {
    btn.classList.remove("hidden");
  }
}

// Resize event listener
window.addEventListener("resize", check);

// Open / close the "More" dropdown
function setOpen(open) {
  hlinks.classList.toggle("hidden", !open);
  btn.setAttribute("aria-expanded", open ? "true" : "false");
}

btn.addEventListener("click", (e) => {
  e.stopPropagation();
  setOpen(hlinks.classList.contains("hidden"));
});

// Close when clicking outside or pressing Escape
document.addEventListener("click", (e) => {
  if (!hlinks.classList.contains("hidden") && !nav.contains(e.target)) {
    setOpen(false);
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !hlinks.classList.contains("hidden")) {
    setOpen(false);
    btn.focus();
  }
});

// Initial check
check();
}

initMenu();

// Highlight the header link for the page being viewed
(function markCurrentNavLink() {
  const path = window.location.pathname;
  document.querySelectorAll(".navbar-nav .nav-link").forEach((link) => {
    if (link.getAttribute("href") === path) {
      link.classList.add("is-current");
      link.setAttribute("aria-current", "page");
    }
  });
})();