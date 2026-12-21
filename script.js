/*Backend Script*/
(function () {
  "use strict";

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => Array.from(document.querySelectorAll(selector));

  const DEFAULT_AVATAR = "assets/portrait.webp";
  const CHANNELS = {
    github: "GitHub",
    linkedin: "LinkedIn",
    instagram: "Instagram",
    email: "Email",
  };
  const EXTERNAL = 'target="_blank" rel="noopener noreferrer"';

  let state;
  let viewer;
  let currentPost = "";
  let ticking = false;

  /*Icons*/
  const ICONS = {
    spark:
      '<path fill="currentColor" stroke="none" d="M12 0Q13 11 23 12Q13 13 12 24Q11 13 1 12Q11 11 12 0Z"/>',
    stars:
      '<g fill="currentColor" stroke="none"><path d="M9 3Q10 13 18 14Q10 15 9 24Q8 15 0 14Q8 13 9 3M19 0Q19.5 5 24 6Q19.5 7 19 12Q18.5 7 14 6Q18.5 5 19 0"/></g>',
    cap: '<path d="m2 9 10-5 10 5-10 5ZM6 11v5c4 3 8 3 12 0v-5m4-2v7"/>',
    school:
      '<path d="m2 8 10-5 10 5H2Zm0 13h20M4 18h16M6 11v5m4-5v5m4-5v5m4-5v5"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h6"/>',
    github:
      '<path stroke="none" fill="currentColor" d="M12 .6A11.7 11.7 0 0 0 8.3 23.4c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.4-4-1.4-.5-1.3-1.3-1.7-1.3-1.7-1.1-.8.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.7 1.3 3.4 1 .1-.7.4-1.2.8-1.5-2.6-.3-5.4-1.3-5.4-5.8 0-1.3.5-2.3 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2A11 11 0 0 1 12 6.1c1 0 2 .1 2.9.4 2.3-1.5 3.3-1.2 3.3-1.2.6 1.7.2 2.9.1 3.2.7.9 1.2 1.9 1.2 3.2 0 4.5-2.8 5.5-5.4 5.8.4.4.8 1.1.8 2.2v3.1c0 .3.2.7.8.6A11.7 11.7 0 0 0 12 .6Z"/>',
    linkedin:
      '<path fill="currentColor" fill-rule="evenodd" stroke="none" d="M3.4 1.4h17.2q2 0 2 2v17.2q0 2-2 2H3.4q-2 0-2-2V3.4q0-2 2-2ZM6.3 4.4a1.76 1.76 0 1 0 .01 3.52 1.76 1.76 0 0 0-.01-3.52ZM4.77 9.37h3.1v10h-3.1ZM10 9.37h2.98v1.36h.05c.41-.8 1.43-1.61 2.94-1.61 3.14 0 3.72 2.07 3.72 4.76v5.49h-3.1v-4.86c0-1.16-.03-2.65-1.62-2.65-1.62 0-1.86 1.26-1.86 2.57v4.94H10Z"/>',
    instagram:
      '<rect x="2.8" y="2.8" width="18.4" height="18.4" rx="5" stroke-width="2.2"/><circle cx="12" cy="12" r="4.25" stroke-width="2.2"/><circle cx="17.7" cy="6.5" r="1.2" fill="currentColor" stroke="none"/>',
    email: '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/>',
    list: '<path d="M9 5h12M9 12h12M9 19h12" stroke-width="2"/><path d="M3 5h.1M3 12h.1M3 19h.1" stroke-width="3"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    link: '<path d="m9 15 6-6M7 11 5 13a4.3 4.3 0 0 0 6 6l2-2m-2-10 2-2a4.3 4.3 0 0 1 6 6l-2 2"/>',
  };

  const icon = (key) =>
    `<svg aria-hidden="true" class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${ICONS[key]}</svg>`;

  $$("[data-icon]").forEach((el) => {
    el.outerHTML = icon(el.dataset.icon);
  });

  /*Small helpers*/
  const esc = (value) =>
    String(value).replace(/[&<>"']/g, (char) => {
      const map = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      };
      return map[char];
    });

  const formatBody = (value) =>
    esc(value).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");

  const formatDate = (day) =>
    `<time datetime="${day}">${new Date(day + "T12:00:00").toLocaleDateString(
      "en-GB",
      {
        day: "numeric",
        month: "short",
        year: "numeric",
      }
    )}</time>`;

  const webAddress = (value) =>
    /^[a-z][a-z\d+.-]*:/i.test(value) ? value : "https://" + value;

  /*Check what was written in content.js*/
  function checkPortfolio(raw) {
    if (!raw || !raw.profile || !raw.contacts || !Array.isArray(raw.posts)) {
      throw Error("Expected profile, contacts and posts.");
    }

    const text = (value) => (typeof value === "string" ? value.trim() : "");
    const p = raw.profile;

    const profile = {
      name: text(p.name),
      program: text(p.program),
      university: text(p.university),
      bio: text(p.bio),
      photo: text(p.photo),
      cv: text(p.cv),
    };

    const contacts = {};
    for (const key of Object.keys(CHANNELS)) {
      const value = text(raw.contacts[key]);
      contacts[key] = key === "email" || !value ? value : webAddress(value);
    }

    const ids = new Set();
    const posts = raw.posts
      .map((entry, index) => {
        const id = text(entry.id) || "assignment-" + (index + 1);
        if (ids.has(id) || !/^[a-z0-9_-]+$/i.test(id)) {
          throw Error(
            'Each assignment needs a unique id using letters, numbers, hyphens or underscores (check "' +
              id +
              '").'
          );
        }
        ids.add(id);

        const date = text(entry.date);
        if (
          !/^\d{4}-\d\d-\d\d$/.test(date) ||
          !Number.isFinite(Date.parse(date)) ||
          new Date(date).toISOString().slice(0, 10) !== date
        ) {
          throw Error('Use YYYY-MM-DD for the date of "' + id + '".');
        }

        if (!text(entry.title)) {
          throw Error('Add a title for "' + id + '".');
        }

        const title = text(entry.title);
        const photos = (entry.photos || [])
          .map((item, i) => {
            const picture = typeof item === "string" ? { src: item } : item || {};
            return {
              src: text(picture.src),
              alt: text(picture.alt) || title + " — picture " + (i + 1),
            };
          })
          .filter((picture) => picture.src);

        const link = text(entry.link);
        return {
          id,
          title,
          subject: text(entry.subject),
          date,
          body: text(entry.body),
          photos,
          link: link && webAddress(link),
        };
      })
      .sort((a, b) => b.date.localeCompare(a.date));

    return { profile, contacts, posts };
  }

  /*Profile and contacts*/
  function contactLink(key, detailed) {
    const value = state.contacts[key];
    if (!value) return "";

    const label = CHANNELS[key];
    const shown = value.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");
    const inner =
      icon(key) +
      (detailed
        ? `<span><strong>${label}</strong><small>${esc(shown)}</small></span>`
        : "");
    const attrs = `aria-label="${label}" title="${label}" class="${
      detailed ? "contact" : "social"
    }"`;

    return `<a ${attrs} href="${key === "email" ? "mailto:" : ""}${esc(
      value
    )}" ${EXTERNAL}>${inner}</a>`;
  }

  function drawProfile() {
    const p = state.profile;
    $("#name").textContent = p.name;
    $("#name").classList.toggle("long", p.name.length > 15);

    for (const key of ["program", "university"]) {
      $("#" + key).textContent = p[key];
      $("#" + key).parentElement.hidden = !p[key];
    }

    $("#bio").textContent = p.bio;
    $("#portrait").src = p.photo || DEFAULT_AVATAR;
    $("#portrait").alt = p.photo
      ? "Profile picture of " + p.name
      : "Illustrated profile placeholder";

    $("#cv").innerHTML = p.cv
      ? `<a class="button primary" ${EXTERNAL} href="${esc(p.cv)}">${icon(
          "file"
        )}View CV</a>`
      : "";

    $("#quickLinks").innerHTML = Object.keys(CHANNELS)
      .map((k) => contactLink(k, false))
      .join("");
    $("#contactLinks").innerHTML = Object.keys(CHANNELS)
      .map((k) => contactLink(k, true))
      .join("");

    const hasLinks = !!$("#quickLinks").children.length;
    $(".divider").hidden = !hasLinks || !$("#cv").children.length;
    $("#contacts").hidden = !hasLinks;
    $('nav [href="#contacts"]').hidden = !hasLinks;
    $("#copyright").textContent = "© " + new Date().getFullYear() + " " + p.name;
  }

  /*Assignment and its posts*/
  function drawAssignments() {
    $("#count").textContent = state.posts.length;

    $("#list").innerHTML =
      state.posts
        .map(
          (p) => `
      <a class="entry" href="#post-${p.id}" data-post="${p.id}">
        ${
          p.photos.length
            ? `<img alt="" loading="lazy" src="${esc(p.photos[0].src)}">`
            : `<span class="no-img">${icon("file")}</span>`
        }
        <span><strong>${esc(p.title)}</strong>${formatDate(p.date)}</span>
      </a>`
        )
        .join("") || '<p class="empty">No assignments yet</p>';

    const avatar = esc(state.profile.photo || DEFAULT_AVATAR);

    $("#feed").innerHTML =
      state.posts
        .map(
          (p) => `
      <article class="paper post" id="post-${p.id}" aria-labelledby="title-${
            p.id
          }" tabindex="-1">
        <div class="byline">
          <img src="${avatar}" alt="">
          <div class="who">
            <strong>${esc(state.profile.name)}</strong>
            <div class="meta">${formatDate(p.date)}${
            p.subject ? "<span>" + esc(p.subject) + "</span>" : ""
          }</div>
          </div>
        </div>
        <h3 id="title-${p.id}">${esc(p.title)}</h3>
        <p>${formatBody(p.body)}</p>
        ${
          p.photos.length
            ? `<div class="gallery ${
                p.photos.length > 1 && p.photos.length % 2 === 1
                  ? "lead-photo"
                  : ""
              }">${p.photos
                .map(
                  (pic, i) => `
          <button data-action="view" data-id="${
            p.id
          }" data-idx="${i}" aria-label="Enlarge picture ${i + 1} of ${
                    p.photos.length
                  }">
            <img loading="lazy" src="${esc(pic.src)}" alt="${esc(pic.alt)}">
          </button>`
                )
                .join("")}</div>`
            : ""
        }
        ${
          p.link
            ? `<a class="resource" href="${esc(p.link)}" ${EXTERNAL}>${icon(
                "link"
              )}View assignment materials</a>`
            : ""
        }
      </article>`
        )
        .join("") || '<div class="paper empty"><h3>No posts yet</h3></div>';

    currentPost = "";
  }

  /*Highlight the navigation items*/
  function track() {
    const edge = $(".top").offsetHeight + 40;
    const atEnd =
      window.scrollY > 0 &&
      innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    const contacts =
      !$("#contacts").hidden &&
      ($("#contacts").getBoundingClientRect().top < edge || atEnd);
    const section = contacts
      ? "contacts"
      : $("#assignments").getBoundingClientRect().top < edge
      ? "assignments"
      : "profile";

    for (const a of $$("nav a")) {
      if (a.hash === "#" + section) {
        a.setAttribute("aria-current", "location");
      } else {
        a.removeAttribute("aria-current");
      }
    }

    const posts = $$(".post");
    const focus =
      posts.filter((p) => p.getBoundingClientRect().top <= edge + 40).pop() ||
      posts[0];
    if (!focus || focus.id === currentPost) return;

    currentPost = focus.id;
    for (const entry of $$(".entry")) {
      if (entry.hash === "#" + currentPost) {
        entry.setAttribute("aria-current", "true");
        const list = $("#list");
        if (list.scrollHeight > list.clientHeight) {
          list.scrollTop = entry.offsetTop - list.clientHeight / 2;
        }
        if (list.scrollWidth > list.clientWidth) {
          list.scrollLeft = entry.offsetLeft - 10;
        }
      } else {
        entry.removeAttribute("aria-current");
      }
    }
  }

  function scheduleTrack() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      track();
    });
  }

  window.addEventListener("scroll", scheduleTrack, { passive: true });
  window.addEventListener("resize", scheduleTrack);

  /*Full size picture viewer*/
  const lightbox = $("#lightbox");

  function drawImage(step = 0) {
    const photos = viewer.post.photos;
    viewer.index = (viewer.index + step + photos.length) % photos.length;
    $("#position").textContent = viewer.index + 1 + " / " + photos.length;
    $("#fullImage").src = photos[viewer.index].src;
    $("#fullImage").alt = photos[viewer.index].alt;
    $(".viewer-controls").hidden = photos.length < 2;
    if (!lightbox.open) lightbox.showModal();
  }

  lightbox.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") drawImage(-1);
    if (event.key === "ArrowRight") drawImage(1);
  });

  document.addEventListener("click", (event) => {
    if (event.target === lightbox) lightbox.close();

    const button = event.target.closest("[data-action]");
    if (!button) return;

    const { action, id, idx } = button.dataset;
    if (action === "view") {
      viewer = {
        post: state.posts.find((p) => p.id === id),
        index: Number(idx),
      };
      drawImage();
    }
    if (action === "prev") drawImage(-1);
    if (action === "next") drawImage(1);
    if (action === "close-view") lightbox.close();
  });

  /*Begin the website*/
  function start() {
    try {
      if (typeof portfolio === "undefined") {
        throw Error(
          "content.js did not load. Check for missing commas, unmatched quotes or brackets, and that the file is next to index.html."
        );
      }
      state = checkPortfolio(portfolio);
    } catch (e) {
      $("#notice").hidden = false;
      $("#notice").textContent = "Check content.js. " + e.message;
      return;
    }

    drawProfile();
    drawAssignments();
    track();

    if (location.hash) {
      document
        .getElementById(location.hash.slice(1))
        ?.scrollIntoView({ behavior: "instant" });
    }
  }

  start();
})();
