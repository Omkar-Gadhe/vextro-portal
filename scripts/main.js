document.addEventListener("DOMContentLoaded", () => {
  let currentPage = 1;
  const totalPages = 3;
  let quoteIndex = 0;
  const STORAGE_KEY = "vextro_sponsor_inquiries";

  const pages = document.querySelectorAll(".book-page");
  const tabs = document.querySelectorAll(".page-tab");
  const pageCounter = document.getElementById("pageCounter");

  function showPage(pageNumber) {
    currentPage = pageNumber;
    pages.forEach((page, idx) => {
      page.classList.toggle("active", idx + 1 === currentPage);
    });
    tabs.forEach((tab) => {
      tab.classList.toggle("active", Number(tab.dataset.page) === currentPage);
    });
    pageCounter.textContent = `Page ${currentPage} of ${totalPages}`;
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => showPage(Number(tab.dataset.page)));
  });

  document.getElementById("prevPageBtn").addEventListener("click", () => {
    const prev = currentPage > 1 ? currentPage - 1 : totalPages;
    showPage(prev);
  });

  document.getElementById("nextPageBtn").addEventListener("click", () => {
    const next = currentPage < totalPages ? currentPage + 1 : 1;
    showPage(next);
  });

  document.getElementById("goToSponsorBtn").addEventListener("click", () => {
    showPage(3);
  });

  const statsContainer = document.getElementById("statsContainer");
  statsContainer.innerHTML = VEXTRO_DATA.stats
    .map(
      (item) => `
      <div class="stat-card">
        <div class="stat-value">${item.value}</div>
        <div class="stat-label">${item.label}</div>
      </div>
    `
    )
    .join("");

  const quoteDisplay = document.getElementById("quoteDisplay");
  const quoteTag = document.getElementById("quoteTag");
  document.getElementById("nextQuoteBtn").addEventListener("click", () => {
    quoteIndex = (quoteIndex + 1) % VEXTRO_DATA.quotes.length;
    const current = VEXTRO_DATA.quotes[quoteIndex];
    quoteDisplay.textContent = `"${current.text}"`;
    quoteTag.textContent = current.tag;
  });

  const videoGrid = document.getElementById("videoGrid");
  const filterBtns = document.querySelectorAll(".filter-btn");

  function renderVideos(filterType = "all") {
    const filtered =
      filterType === "all"
        ? VEXTRO_DATA.videos
        : VEXTRO_DATA.videos.filter((v) => v.category === filterType);

    videoGrid.innerHTML = filtered
      .map(
        (video) => `
        <article class="video-card">
          <iframe 
            class="video-frame"
            src="https://www.youtube.com/embed/${video.id}" 
            title="${video.title}"
            loading="lazy"
            allowfullscreen>
          </iframe>
          <div class="video-info">
            <h4>${video.title}</h4>
            <div class="video-meta">
              <span class="views-pill">${video.views}</span>
              <a href="${video.url}" target="_blank" rel="noopener" class="text-btn">Open Short &nearr;</a>
            </div>
          </div>
        </article>
      `
      )
      .join("");
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderVideos(btn.dataset.filter);
    });
  });

  renderVideos("all");

  const sponsorForm = document.getElementById("sponsorForm");
  const formStatus = document.getElementById("formStatus");
  const inquiryCount = document.getElementById("inquiryCount");
  const inboxDrawer = document.getElementById("inboxDrawer");
  const inboxList = document.getElementById("inboxList");

  function getInquiries() {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  }

  function updateInboxUI() {
    const list = getInquiries();
    inquiryCount.textContent = list.length;
    if (list.length === 0) {
      inboxList.innerHTML = `<p class="muted">No saved sponsor inquiries yet.</p>`;
      return;
    }
    inboxList.innerHTML = list
      .map(
        (item) => `
        <div class="inbox-item">
          <strong>${item.brand}</strong> (${item.budget})<br>
          <span>${item.type} &bull; ${item.email}</span>
          <p class="muted">${item.brief}</p>
        </div>
      `
      )
      .join("");
  }

  sponsorForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const newEntry = {
      brand: document.getElementById("brandName").value.trim(),
      email: document.getElementById("brandEmail").value.trim(),
      type: document.getElementById("collabType").value,
      budget: document.getElementById("budgetRange").value,
      brief: document.getElementById("campaignBrief").value.trim(),
      date: new Date().toLocaleDateString()
    };

    const currentList = getInquiries();
    currentList.unshift(newEntry);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(currentList));

    updateInboxUI();
    formStatus.textContent = "Proposal saved locally & ready for email dispatch!";
    sponsorForm.reset();
  });

  document.getElementById("toggleInboxBtn").addEventListener("click", () => {
    inboxDrawer.classList.toggle("hidden");
  });

  document.getElementById("clearInboxBtn").addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    updateInboxUI();
  });

  updateInboxUI();
});
