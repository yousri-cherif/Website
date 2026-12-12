// Site behaviour. No animations: things simply appear and disappear.
// Each feature runs only on pages that have its elements.

initMenu();
initHome();
initHoverPreview(".projects", ".preview img"); // Index
initProjectCounter();
initMoreThumbs();
initGridOverlay();

// Small screens: Menu opens a full-screen menu and turns into Close.
// The visible word is the button's name, so only aria-expanded changes.
function initMenu() {
  const toggle = document.querySelector(".nav__toggle");
  if (!toggle) return;

  const setOpen = (open) => {
    document.body.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
  };

  toggle.addEventListener("click", () => setOpen(!document.body.classList.contains("menu-open")));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setOpen(false);
  });
}

// Home: click the left half for the previous image, the right half for the next.
// With a mouse, the counter is the pointer (see createCounterCursor).
// The nav names and links the project of the current image, if it has one.
function initHome() {
  const stage = document.querySelector(".stage");
  if (!stage) return;

  const images = [...stage.querySelectorAll("img")];
  const counter = document.querySelector(".counter");
  const projectLink = document.querySelector(".nav-title a");
  const cursor = createCounterCursor();
  let current = 0;

  const show = (index) => {
    images[current].hidden = true;
    current = (index + images.length) % images.length;
    const image = images[current];
    image.hidden = false;
    counter.textContent = `${current + 1}/${images.length}`;
    cursor.set(counter.textContent);

    const { project, url } = image.dataset;
    projectLink.hidden = !project;
    projectLink.textContent = project ?? "";
    projectLink.href = url ?? "";
  };

  document.addEventListener("click", (e) => {
    if (isOverControl(e.target)) return;
    show(e.clientX < window.innerWidth / 2 ? current - 1 : current + 1);
  });

  // Right and up go forward (the counter goes up), left and down go back.
  const steps = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 };
  document.addEventListener("keydown", (e) => {
    if (e.key in steps) show(current + steps[e.key]);
  });

  show(0);
}

// The counter that replaces the mouse pointer (Home, project pages).
// It follows the mouse and steps aside over anything clickable, where
// the normal pointer shows. CSS shows it only with a mouse
// (.has-counter-cursor in site.css). The caller sets its text with set().
function createCounterCursor() {
  const cursor = document.createElement("div");
  cursor.className = "cursor";
  cursor.setAttribute("aria-hidden", "true");
  document.body.append(cursor);

  document.addEventListener("mousemove", (e) => {
    cursor.style.left = `${e.clientX}px`;
    cursor.style.top = `${e.clientY}px`;
    cursor.classList.toggle("is-visible", !isOverControl(e.target));
  });

  document.documentElement.addEventListener("mouseleave", () => {
    cursor.classList.remove("is-visible");
  });

  return {
    set(text) {
      cursor.textContent = text;
    },
  };
}

// Links, buttons, the nav and the end of a project page keep the
// normal pointer.
function isOverControl(target) {
  return target.closest("a, button, .nav, .menu, .project__more");
}

// Index: hovering a line of the list
// shows that project's preview image. Moving from one line to the next
// only swaps the image; it hides only when the mouse leaves the list,
// so nothing flickers in between. The italic is pure CSS.
function initHoverPreview(listSelector, previewSelector) {
  const list = document.querySelector(listSelector);
  const preview = document.querySelector(previewSelector);
  if (!list || !preview) return;

  for (const row of list.querySelectorAll("li")) {
    new Image().src = row.dataset.preview; // preload, so the preview appears instantly

    row.addEventListener("mouseenter", () => {
      preview.src = row.dataset.preview;
      preview.hidden = false;
    });
  }

  list.addEventListener("mouseleave", () => {
    preview.hidden = true;
  });
}

// Project page: the counter pointer (3/13) shows the image at the middle
// of the screen. Between two images it keeps the one just passed.
function initProjectCounter() {
  const images = [...document.querySelectorAll(".project__images img")];
  if (!images.length) return;

  const cursor = createCounterCursor();

  function update() {
    const middle = window.innerHeight / 2;
    const reached = images.filter((image) => image.getBoundingClientRect().top <= middle).length;
    cursor.set(`${Math.max(reached, 1)}/${images.length}`);
  }

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
}

// Project page, the ending: shuffles the other projects on each visit
// and fills the --project-thumb-count slots with them. Hovering a preview
// puts that project's name in the nav title, in ( ) as on Home; moving
// from one preview to the next only swaps the name, and the page's own
// name comes back when the mouse leaves the previews.
function initMoreThumbs() {
  const thumbs = document.querySelector(".project__more-thumbs");
  if (!thumbs) return;

  const links = [...thumbs.children];
  for (let i = links.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [links[i], links[j]] = [links[j], links[i]];
  }
  // Fill the slots: a portrait preview takes one, a landscape one two.
  // A landscape one must start a grid column (an even number of slots
  // before it), so it never straddles the gutter between columns; if it
  // can't yet, it waits for the next portrait one. The image's width
  // and height attributes tell its shape.
  const slots = Number(getComputedStyle(thumbs).getPropertyValue("--project-thumb-count"));
  const kept = [];
  let used = 0;
  let waiting = null;
  const place = (link, span) => {
    kept.push(link);
    used += span;
  };
  for (const link of links) {
    if (used === slots) break;
    const image = link.querySelector("img");
    const landscape = Number(image.getAttribute("width")) > Number(image.getAttribute("height"));
    link.classList.toggle("is-landscape", landscape);
    if (!landscape) {
      place(link, 1);
      if (waiting && used % 2 === 0 && used + 2 <= slots) {
        place(waiting, 2);
        waiting = null;
      }
    } else if (used % 2 === 0 && used + 2 <= slots) {
      place(link, 2);
    } else if (!waiting) {
      waiting = link;
    }
  }
  thumbs.replaceChildren(...kept);

  const title = document.querySelector(".nav-title .brackets");
  if (!title) return;
  const own = title.textContent;

  for (const link of thumbs.children) {
    link.addEventListener("mouseenter", () => {
      title.textContent = link.dataset.title;
      title.classList.add("is-selected");
    });
  }

  thumbs.addEventListener("mouseleave", () => {
    title.textContent = own;
    title.classList.remove("is-selected");
  });
}

// TRIAL ONLY: press G to show or hide the grid columns over the page.
// Remove before launch.
function initGridOverlay() {
  const grid = document.createElement("div");
  grid.className = "grid-overlay";
  grid.hidden = true;
  grid.setAttribute("aria-hidden", "true");
  document.body.append(grid);

  document.addEventListener("keydown", (e) => {
    if (e.key !== "g" || e.metaKey || e.ctrlKey) return;
    const columns = Number(getComputedStyle(grid).getPropertyValue("--grid-columns")); // 6, 4 on tablets, 2 on phones
    grid.replaceChildren(...Array.from({ length: columns }, () => document.createElement("span")));
    grid.hidden = !grid.hidden;
  });
}
