const books = new Set([
  'fingerprint',
  'fingerprint-young-readers',
  'fingerprint-bible-study',
  'fingerprint-bible-study-leader',
]);
const analyticsSource = '/_vercel/insights/script.js';
const sent = new Set();

function trackOnce(name, book) {
  const key = `solomon-analytics:${name}:${book}`;
  if (sent.has(key)) return;
  try {
    if (sessionStorage.getItem(key)) return;
  } catch {
    // Fall back to deduplication for this page.
  }

  window.va = window.va || function () {
    (window.vaq = window.vaq || []).push(arguments);
  };
  if (!document.querySelector(`script[src="${analyticsSource}"]`)) {
    const script = document.createElement('script');
    script.src = analyticsSource;
    document.head.appendChild(script);
  }

  window.va('event', { name, data: { book } });
  sent.add(key);
  try {
    sessionStorage.setItem(key, '1');
  } catch {
    // A denied storage write does not affect the reader.
  }
}

export function trackBookUsage(section) {
  const [, reader, book, pathSection] = location.pathname.split('/');
  if (reader !== 'reader' || !books.has(book)) return;

  trackOnce('Publishing Book Opened', book);
  const unit = section || pathSection;
  if (unit === 'chapter-01' || unit === 'lesson-01') {
    trackOnce('Publishing First Section Opened', book);
  }
}
