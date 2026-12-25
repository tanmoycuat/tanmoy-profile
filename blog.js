const BLOG_POSTS = [
  {
    date: "2016-01-18",
    title: "Standardizing KPI definitions across BI teams",
    summary:
      "A practical approach to aligning metrics, ownership, and reporting logic so business decisions stay consistent across teams.",
    format: "article",
    readUrl: "https://www.linkedin.com/in/tanmoysantra/recent-activity/articles/",
  },
  {
    date: "2016-04-07",
    title: "Making ETL pipelines easier to monitor in production",
    summary:
      "Lessons from improving reliability and observability for daily enterprise ETL runs under strict delivery timelines.",
    format: "article",
    readUrl: "https://www.linkedin.com/in/tanmoysantra/recent-activity/articles/",
  },
  {
    date: "2016-08-16",
    title: "From reporting requests to decision workflows",
    summary:
      "How to reframe dashboards as end-to-end decision systems with clear business outcomes and measurable adoption.",
    format: "article",
    readUrl: "https://www.linkedin.com/in/tanmoysantra/recent-activity/articles/",
  },
  {
    date: "2016-11-24",
    title: "Year-end notes on data quality accountability",
    summary:
      "A lightweight model for assigning data quality ownership that improves trust without slowing delivery.",
    format: "article",
    readUrl: "https://www.linkedin.com/in/tanmoysantra/recent-activity/articles/",
  },
];

function formatPostDate(value) {
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime())
    ? value
    : new Intl.DateTimeFormat("en-GB", {
        year: "numeric",
        month: "short",
        day: "2-digit",
      }).format(parsed);
}

function renderPostMedia(post) {
  if (post.format === "audio" && post.mediaSrc) {
    return `
      <audio class="blog-media" controls preload="none">
        <source src="${post.mediaSrc}">
        Your browser does not support audio playback.
      </audio>`;
  }

  if (post.format === "video" && post.mediaSrc) {
    return `
      <video class="blog-media" controls preload="metadata">
        <source src="${post.mediaSrc}">
        Your browser does not support video playback.
      </video>`;
  }

  if (post.format === "audio" || post.format === "video") {
    return `<p class="blog-media-placeholder">Media file pending. Add <code>mediaSrc</code> to publish this ${post.format} post.</p>`;
  }

  return "";
}

function renderBlogPosts() {
  const feed = document.querySelector("#blog-feed");
  if (!feed) return;

  const posts = [...BLOG_POSTS].sort((a, b) => new Date(b.date) - new Date(a.date));
  const years = new Map();
  posts.forEach((post) => {
    const year = post.date.slice(0, 4);
    if (!years.has(year)) years.set(year, []);
    years.get(year).push(post);
  });

  const sections = Array.from(years.entries())
    .sort((a, b) => Number(b[0]) - Number(a[0]))
    .map(([year, yearPosts]) => {
      const cards = yearPosts
        .map((post) => {
          const readLink = post.readUrl
            ? `<a class="badge-link" href="${post.readUrl}" target="_blank" rel="noreferrer">Read post <span aria-hidden="true">↗</span></a>`
            : "";
          const label = post.format === "audio" ? "Audio" : post.format === "video" ? "Video" : "Article";
          return `
            <article class="blog-post-card">
              <p class="blog-post-type">${label}</p>
              <h3>${post.title}</h3>
              <time datetime="${post.date}">${formatPostDate(post.date)}</time>
              <p>${post.summary}</p>
              ${renderPostMedia(post)}
              ${readLink}
            </article>`;
        })
        .join("");

      return `
        <section class="blog-year-group" aria-labelledby="blog-year-${year}">
          <h3 id="blog-year-${year}" class="blog-year-title">${year}</h3>
          <div class="blog-post-grid">${cards}</div>
        </section>`;
    })
    .join("");

  feed.innerHTML = `
    ${sections}
    <section class="blog-add-guide" aria-label="How to add new posts">
      <h3>Add new posts later</h3>
      <p>Update the <code>BLOG_POSTS</code> array in <code>blog.js</code>. Supported formats are <code>article</code>, <code>audio</code>, and <code>video</code>. Audio and video posts are published by adding a valid <code>mediaSrc</code>.</p>
    </section>`;
}

renderBlogPosts();
