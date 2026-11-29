const template = document.getElementById("popup");
template.remove();               // the original block is only a template
const FADE = 300;                // keep in sync with the opacity transition in your CSS
let topZ = 20;                   // counter used to bring the newest popup to the front
const timers = new Map();        // per-item timers for the fade-out cleanup

function applyNudge(popup) {
    popup.style.removeProperty("--nudge-x");
    const r = popup.getBoundingClientRect();
    const margin = 8;
    const vw = document.documentElement.clientWidth;
    let nudge = 0;
    if (r.left < margin) nudge = margin - r.left;
    else if (r.right > vw - margin) nudge = (vw - margin) - r.right;
    popup.style.setProperty("--nudge-x", nudge + "px");
}

function openItem(item) {
    clearTimeout(timers.get(item));
    const popup = item._popup;

    applyNudge(popup);

    item.style.zIndex = ++topZ;    // newest popup goes on top
    item.classList.add("popup-open");
    popup.classList.add("open");
    }

    function closeItem(item) {
    item._popup.classList.remove("open");
    // keep the item raised until the fade-out finishes
    timers.set(item, setTimeout(() => {
        item.classList.remove("popup-open");
        item.style.zIndex = "";
    }, FADE));
}

function toggle(item) {
    item._popup.classList.contains("open") ? closeItem(item) : openItem(item);
}

document.querySelectorAll(".item.has-popup").forEach(item => {
    // give every popup item its own copy of the popup
    const popup = template.cloneNode(true);
    popup.removeAttribute("id");   // ids must be unique, so strip it from the copies
    popup.querySelector(".popup-title").textContent = item.dataset.title || "";
    popup.querySelector(".popup-body").textContent  = item.dataset.text || "";

    if (item.dataset.link) {
        const a = document.createElement("a");
        a.className = "popup-link";
        a.href = item.dataset.link;
        a.textContent = item.dataset.linkText || "Sources";
        a.target = "_blank";           // opens in a new tab so the person keeps their open popups
        a.rel = "noopener";
        popup.querySelector(".popup-text").appendChild(a);
    }

    if (item.dataset.bg) {
        popup.style.backgroundImage = `url("${item.dataset.bg}")`;
        const img = new Image();
        img.onload = () => {
        // match the popup's shape to the artwork
        popup.style.aspectRatio = `${img.naturalWidth} / ${img.naturalHeight}`;
        popup.classList.toggle("portrait", img.naturalHeight > img.naturalWidth);
        };
        img.src = item.dataset.bg;
    }

    item.appendChild(popup);
    item._popup = popup;

    item.addEventListener("click", e => {
        if (e.target.closest("a")) return;   // let links work without toggling the popup
        toggle(item);
    });
    item.addEventListener("keydown", e => {
        if (e.target !== item) return;
        if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggle(item);
        }
    });
});

document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    document.querySelectorAll(".item.has-popup").forEach(item => {
        if (item._popup.classList.contains("open")) closeItem(item);
    });
    // drop focus from a popup item so no focus ring appears after Escape
    const el = document.activeElement;
    if (el && el.classList.contains("has-popup")) el.blur();
});

let nudgeTimer;
function nudgeAll() {
    clearTimeout(nudgeTimer);
    nudgeTimer = setTimeout(() => {
        document.querySelectorAll(".item.has-popup").forEach(i => applyNudge(i._popup));
    }, 150);
}
window.addEventListener("load", nudgeAll);
window.addEventListener("resize", nudgeAll);