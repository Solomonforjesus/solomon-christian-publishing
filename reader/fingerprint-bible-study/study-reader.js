(() => {
  "use strict";

  const root = document.documentElement;
  const readerRoute = document.body.dataset.studyRoot;
  const route = readerRoute || "/reader/fingerprint-bible-study/";
  const bookSlug = readerRoute ? route.split("/").filter(Boolean).at(-1) : "fingerprint-bible-study-participant";
  const storageKey = `solomon-reader:${bookSlug}`;
  const unit = document.body.dataset.readingUnit === "chapter" ? "chapter" : "lesson";
  const unitLabel = unit === "chapter" ? "Chapter" : "Lesson";
  const baseSize = parseFloat(getComputedStyle(document.body).fontSize);
  const status = document.getElementById("study-status");
  const sizeButtons = document.querySelectorAll("[data-size]");
  const themeButton = document.getElementById("study-theme");
  const shareButton = document.getElementById("study-share");
  const resumeLink = document.getElementById("study-resume");
  let preferences = {};

  try {
    preferences = JSON.parse(localStorage.getItem(storageKey)) || {};
  } catch {
    // Reading controls still work when storage is unavailable.
  }

  const currentLesson = Number(document.body.dataset.lesson);
  const clampSize = (size) => Math.max(16, Math.min(28, size));

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(preferences));
    } catch {
      // Keep the preferences for the current page.
    }
  }

  function apply() {
    const dark = preferences.dark === true;
    const size = clampSize(Number(preferences.size) || baseSize);
    document.body.classList.toggle("dark", dark);
    themeButton.setAttribute("aria-pressed", String(dark));
    root.style.setProperty("--size", `${size}px`);
    sizeButtons.forEach((button) => {
      button.disabled = size === clampSize(size + Number(button.dataset.size));
    });
  }

  sizeButtons.forEach((button) => {
    button.hidden = false;
    button.addEventListener("click", () => {
      const size = Number(preferences.size) || baseSize;
      preferences.size = clampSize(size + Number(button.dataset.size));
      apply();
      save();
    });
  });

  themeButton.hidden = false;
  themeButton.addEventListener("click", () => {
    preferences.dark = !preferences.dark;
    apply();
    save();
  });

  shareButton.hidden = false;
  shareButton.addEventListener("click", async () => {
    const url = document.querySelector('link[rel="canonical"]').href;
    try {
      if (navigator.share) {
        await navigator.share({title: document.title, url});
      } else {
        await navigator.clipboard.writeText(url);
        status.textContent = "Link copied.";
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        status.textContent = "Copy this page’s web address to share it.";
      }
    }
  });

  if (Number.isInteger(currentLesson) && currentLesson >= 1 && currentLesson <= 16) {
    preferences.lesson = currentLesson;
    save();
  }
  const lastLesson = preferences.lesson;
  if (resumeLink && Number.isInteger(lastLesson) && lastLesson >= 1 && lastLesson <= 16) {
    resumeLink.href = `${route}${unit}-${String(lastLesson).padStart(2, "0")}/`;
    resumeLink.textContent = `Resume ${unitLabel} ${lastLesson}`;
    resumeLink.hidden = false;
  }
  apply();
})();

import('/reader/usage-analytics.js')
  .then(({ trackBookUsage }) => trackBookUsage())
  .catch(() => {});
