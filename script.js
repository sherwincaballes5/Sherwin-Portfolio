// Mobile menu
const menu = document.querySelector(".menu-btn"),
  nav = document.querySelector(".navbar");
const setMenu = (open) => {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", open);
};
menu.onclick = () => setMenu(!nav.classList.contains("open"));
nav.onclick = (e) => {
  if (e.target.closest("a")) setMenu(false);
};

// Highlight the current section in the navigation
const sections = document.querySelectorAll("main > section");
function markActive() {
  let current = "home";
  sections.forEach((s) => {
    if (s.getBoundingClientRect().top < innerHeight / 3) current = s.id;
  });
  if (innerHeight + scrollY >= document.body.scrollHeight - 5)
    current = "contact";
  nav
    .querySelectorAll("a:not(.btn)")
    .forEach((a) => a.classList.toggle("active", a.hash === "#" + current));
}
addEventListener("scroll", markActive, { passive: true });
markActive();

// Gentle one-time reveal while scrolling
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((list) =>
    list.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    }),
  );
  document
    .querySelectorAll(
      ".section h2, .cards, .group h3, .about-photo, .brands, .photos",
    )
    .forEach((el) => {
      el.classList.add("reveal");
      io.observe(el);
    });
}

// Pop the chosen video after pressing a service card
document.querySelectorAll('.tray a[href^="#ugc-"]').forEach((a) =>
  a.addEventListener("click", () => {
    const clip = document.querySelector(a.hash);
    clip.classList.remove("pop");
    setTimeout(() => clip.classList.add("pop"), 600);
  }),
);

// Videos: show a first-frame preview, and play only one at a time
const videos = document.querySelectorAll("video");
videos.forEach((v) => {
  const src = v.getAttribute("src").trim();
  // Google Drive links can't play in <video>, so swap in Drive's player
  const drive =
    src.includes("drive.google.com") && src.match(/(?:\/d\/|[?&]id=)([\w-]+)/);
  if (drive) {
    const frame = document.createElement("iframe");
    frame.src = `https://drive.google.com/file/d/${drive[1]}/preview`;
    frame.title = v.closest("figure").querySelector("figcaption").textContent;
    frame.loading = "lazy";
    frame.allow = "autoplay; fullscreen";
    frame.allowFullscreen = true;
    frame.style.cssText =
      "position:absolute;inset:0;width:100%;height:100%;border:0";
    v.nextElementSibling.remove(); // the "coming soon" label
    v.replaceWith(frame);
    return;
  }
  if (src && !src.includes("#")) v.src = src + "#t=0.1";
  v.addEventListener("play", () =>
    videos.forEach((other) => {
      if (other !== v) other.pause();
    }),
  );
});

// Tap to copy contact details
// The Clipboard API is missing on plain http and blocked in some in-app browsers
function oldCopy(text) {
  const box = document.createElement("textarea");
  box.value = text;
  box.readOnly = true; // keeps the phone keyboard closed
  box.style.cssText = "position:fixed;opacity:0";
  document.body.append(box);
  box.select();
  box.setSelectionRange(0, text.length); // needed on iOS
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {}
  box.remove();
  return ok;
}

const note = document.querySelector(".details small");
let noteTimer;
function showNote(message) {
  note.textContent = message;
  clearTimeout(noteTimer);
  noteTimer = setTimeout(() => (note.textContent = "Tap to copy"), 2500);
}

document.querySelectorAll("[data-copy]").forEach(
  (b) =>
    (b.onclick = async () => {
      const text = b.dataset.copy;
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        if (!oldCopy(text)) return showNote("Press and hold to copy");
      }
      showNote("Copied " + text);
    }),
);
