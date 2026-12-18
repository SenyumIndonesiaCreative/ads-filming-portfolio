
/* ADS FILMING by SIC — Homepage */

const API_URL =
  'https://script.google.com/macros/s/AKfycbwQyqFgKM5Ls0klpPLS-TonNOE0OFpCosFcMiC2_Ug1LTrcAb5d_UcLZwZrf96Nua5G/exec';


/* --------------------------------------------------
   MOBILE NAVIGATION
-------------------------------------------------- */

const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');

if (menuToggle && navLinks) {

  menuToggle.addEventListener('click', () => {

    const isOpen = navLinks.classList.toggle('open');

    menuToggle.setAttribute('aria-expanded', String(isOpen));

    menuToggle.setAttribute(
      'aria-label',
      isOpen ? 'Close navigation' : 'Open navigation'
    );

  });

  navLinks.querySelectorAll('a').forEach(link => {

    link.addEventListener('click', () => {

      navLinks.classList.remove('open');

      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Open navigation');

    });

  });

}


/* --------------------------------------------------
   FOOTER YEAR
-------------------------------------------------- */

const yearElement = document.getElementById('year');

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}


/* --------------------------------------------------
   PORTFOLIO API
-------------------------------------------------- */

const featuredContainer = document.getElementById('featuredWorks');
const worksCount = document.getElementById('worksCount');

const videoModal = document.getElementById('videoModal');
const videoFrame = document.getElementById('videoFrame');
const modalTitle = document.getElementById('modalTitle');
const modalClient = document.getElementById('modalClient');
const modalClose = document.getElementById('modalClose');


function loadPortfolio() {

  if (!featuredContainer) return;

  featuredContainer.innerHTML = `
    <div class="works-loading">
      <span class="loading-dot"></span>
      Loading selected works...
    </div>
  `;

  const callbackName = 'sicPortfolioCallback';

  // Remove previous callback if any.
  delete window[callbackName];

  const script = document.createElement('script');

  let completed = false;

  const timeout = setTimeout(() => {

    if (completed) return;

    completed = true;

    delete window[callbackName];
    script.remove();

    showPortfolioError(
      'The portfolio could not be loaded. Please try again.'
    );

  }, 15000);


  // JSONP callback
  window[callbackName] = function(data) {

    if (completed) return;

    completed = true;

    clearTimeout(timeout);

    script.remove();
    delete window[callbackName];

    if (!Array.isArray(data)) {

      showPortfolioError(
        data && data.message
          ? data.message
          : 'Invalid portfolio response.'
      );

      return;
    }

    renderPortfolio(data);

  };


  script.onerror = () => {

    if (completed) return;

    completed = true;

    clearTimeout(timeout);

    delete window[callbackName];

    showPortfolioError(
      'Unable to connect to the portfolio database.'
    );

  };


  script.src =
    API_URL +
    '?callback=' +
    callbackName +
    '&_=' +
    Date.now();

  document.body.appendChild(script);

}


/* --------------------------------------------------
   PORTFOLIO RENDERING
-------------------------------------------------- */

function renderPortfolio(projects) {

  if (!featuredContainer) return;

  const featured = projects.filter(project => {
    return project.featured === true ||
      String(project.featured).toLowerCase() === 'true';
  });

  // Homepage displays only featured projects.
  const selectedProjects = featured.slice(0, 4);

  featuredContainer.replaceChildren();

  if (selectedProjects.length === 0) {

    featuredContainer.innerHTML = `
      <div class="works-error">
        No featured projects available yet.
      </div>
    `;

    return;
  }

  selectedProjects.forEach(project => {

    const card = createProjectCard(project);

    featuredContainer.appendChild(card);

  });

  if (worksCount) {
    worksCount.textContent =
      `${selectedProjects.length} selected projects`;
  }

}


/* --------------------------------------------------
   CREATE PROJECT CARD
-------------------------------------------------- */

function createProjectCard(project) {

  const card = document.createElement('button');

  card.type = 'button';
  card.className = 'work-card';

  card.setAttribute(
    'aria-label',
    `Play ${project.title || 'portfolio project'}`
  );

  const imageWrapper = document.createElement('div');
  imageWrapper.className = 'work-image';

  const image = document.createElement('img');

  image.src = project.thumbnailUrl || '';
  image.alt = project.title || 'Portfolio project';
  image.loading = 'lazy';

  image.onerror = () => {

    image.onerror = null;

    image.src =
      'https://placehold.co/1200x760/f0eee8/77766f?text=ADS+FILMING';

  };

  const playIcon = document.createElement('span');
  playIcon.className = 'play-icon';
  playIcon.setAttribute('aria-hidden', 'true');

  imageWrapper.appendChild(image);
  imageWrapper.appendChild(playIcon);


  const meta = document.createElement('div');
  meta.className = 'work-meta';

  const titleGroup = document.createElement('div');

  const title = document.createElement('h3');
  title.textContent = project.title || 'Untitled project';

  const category = document.createElement('p');
  category.textContent = project.category || 'Film Production';

  titleGroup.appendChild(title);
  titleGroup.appendChild(category);


  const client = document.createElement('span');
  client.className = 'work-client';
  client.textContent = project.client || 'SIC';

  meta.appendChild(titleGroup);
  meta.appendChild(client);

  card.appendChild(imageWrapper);
  card.appendChild(meta);


  card.addEventListener('click', () => {
    openVideo(project);
  });

  return card;

}


/* --------------------------------------------------
   VIDEO MODAL
-------------------------------------------------- */

function openVideo(project) {

  if (!videoModal || !videoFrame) return;

  const allowedHosts = [
    'www.youtube-nocookie.com',
    'drive.google.com'
  ];

  let embedUrl;

  try {

    embedUrl = new URL(project.embedUrl);

    if (
      embedUrl.protocol !== 'https:' ||
      !allowedHosts.includes(embedUrl.hostname)
    ) {
      throw new Error('Unsupported video URL.');
    }

  } catch (error) {

    console.error('Invalid video URL:', error);

    return;

  }

  if (project.videoType === 'youtube') {
    embedUrl.searchParams.set('autoplay', '1');
    embedUrl.searchParams.set('rel', '0');
  }

  if (project.videoType === 'google_drive') {
    embedUrl.searchParams.set('autoplay', '1');
  }

  modalTitle.textContent = project.title || 'Portfolio project';

  modalClient.textContent =
    project.client || project.category || 'ADS FILMING';

  videoFrame.src = embedUrl.toString();

  if (!videoModal.open) {
    videoModal.showModal();
  }

  document.body.classList.add('modal-open');

}


/* --------------------------------------------------
   CLOSE VIDEO MODAL
-------------------------------------------------- */

function closeVideo() {

  if (!videoModal) return;

  videoModal.close();

  // Stop playback when modal closes.
  if (videoFrame) {
    videoFrame.src = 'about:blank';
  }

  document.body.classList.remove('modal-open');

}


if (modalClose) {
  modalClose.addEventListener('click', closeVideo);
}

if (videoModal) {

  videoModal.addEventListener('click', event => {

    if (event.target === videoModal) {
      closeVideo();
    }

  });

  videoModal.addEventListener('close', () => {

    if (videoFrame) {
      videoFrame.src = 'about:blank';
    }

    document.body.classList.remove('modal-open');

  });

}


/* --------------------------------------------------
   INITIALIZE
-------------------------------------------------- */

loadPortfolio();
