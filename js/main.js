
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

const allWorksGrid = document.getElementById('allWorksGrid');
const allWorksCount = document.getElementById('allWorksCount');
const projectSearch = document.getElementById('projectSearch');
const categoryFilters = document.getElementById('categoryFilters');

let allProjects = [];
let activeCategory = 'all';
let searchQuery = '';

function loadPortfolio() {

  const isHomepage = !!featuredContainer;
  const isAllWorksPage = !!allWorksGrid;

  if (!isHomepage && !isAllWorksPage) return;

  const target = isHomepage ? featuredContainer : allWorksGrid;

  target.innerHTML = `
    <div class="works-loading">
      <span class="loading-dot"></span>
      Loading portfolio...
    </div>
  `;

  const callbackName = 'sicPortfolioCallback';

  delete window[callbackName];

  const script = document.createElement('script');

  let completed = false;

  const timeout = setTimeout(() => {

    if (completed) return;

    completed = true;

    delete window[callbackName];
    script.remove();

    if (isHomepage) {
      showPortfolioError('The portfolio could not be loaded. Please try again.');
    } else {
      target.innerHTML = '<div class="works-error">Unable to load portfolio. Please try again.</div>';
    }

  }, 15000);

  window[callbackName] = function(data) {

    if (completed) return;

    completed = true;
    clearTimeout(timeout);

    script.remove();
    delete window[callbackName];

    if (!Array.isArray(data)) {

      const message = data?.message || 'Invalid portfolio response.';

      if (isHomepage) {
        showPortfolioError(message);
      } else {
        target.innerHTML = `<div class="works-error">${message}</div>`;
      }

      return;
    }

    allProjects = data;

    if (isHomepage) {
      renderPortfolio(data);
    } else {
      initializeAllWorks(data);
    }

  };

  script.onerror = () => {

    if (completed) return;

    completed = true;
    clearTimeout(timeout);

    delete window[callbackName];

    target.innerHTML = '<div class="works-error">Unable to connect to the portfolio database.</div>';

  };

  script.src =
    API_URL +
    '?callback=' +
    callbackName +
    '&_=' +
    Date.now();

  document.body.appendChild(script);

}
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

  // Randomize all available projects.
  const selectedProjects = shuffleArray(projects).slice(0, 4);

  featuredContainer.replaceChildren();

  if (selectedProjects.length === 0) {

    featuredContainer.innerHTML = `
      <div class="works-error">
        No projects available yet.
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
   ALL WORKS PAGE
-------------------------------------------------- */

function initializeAllWorks(projects) {

  if (!allWorksGrid) return;

  const categories = [
    ...new Set(
      projects
        .map(project => project.category)
        .filter(Boolean)
    )
  ];

  categoryFilters.innerHTML = '';

  createFilterButton('all', 'All');

  categories.forEach(category => {
    createFilterButton(category, category);
  });

  renderAllWorks();
}


function createFilterButton(category, label) {

  const button = document.createElement('button');

  button.type = 'button';
  button.className =
    'filter-button' +
    (category === 'all' ? ' active' : '');

  button.textContent = label;
  button.dataset.category = category;

  button.addEventListener('click', () => {

    activeCategory = category;

    categoryFilters
      .querySelectorAll('.filter-button')
      .forEach(item => {
        item.classList.toggle(
          'active',
          item.dataset.category === category
        );
      });

    renderAllWorks();

  });

  categoryFilters.appendChild(button);

}


function renderAllWorks() {

  if (!allWorksGrid) return;

  const filteredProjects = allProjects.filter(project => {

    const matchesCategory =
      activeCategory === 'all' ||
      project.category === activeCategory;

    const searchableText = [
      project.title,
      project.client,
      project.category
    ].join(' ').toLowerCase();

    const matchesSearch =
      searchableText.includes(searchQuery);

    return matchesCategory && matchesSearch;

  });

  allWorksGrid.replaceChildren();

  if (filteredProjects.length === 0) {

    allWorksGrid.innerHTML = `
      <div class="works-error">
        No projects found.
      </div>
    `;

  } else {

    filteredProjects.forEach(project => {

      allWorksGrid.appendChild(
        createProjectCard(project)
      );

    });

  }

  if (allWorksCount) {

    allWorksCount.textContent =
      `${filteredProjects.length} projects`;

  }

}


if (projectSearch) {

  projectSearch.addEventListener('input', () => {

    searchQuery = projectSearch.value.trim().toLowerCase();

    renderAllWorks();

  });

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
   HERO BTS SLIDESHOW
-------------------------------------------------- */

const HERO_API_URL = API_URL + '?action=hero';

const heroContainer = document.querySelector('.hero-image');


function shuffleArray(array) {
  const shuffled = [...array];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
}


function loadHeroSlideshow() {

  if (!heroContainer) return;

  const callbackName = 'sicHeroCallback';
  const script = document.createElement('script');

  let completed = false;

  const timeout = setTimeout(() => {

    if (completed) return;

    completed = true;
    delete window[callbackName];
    script.remove();

    console.warn('Hero API timeout. Using fallback image.');

  }, 12000);


  window[callbackName] = function(data) {

    if (completed) return;

    completed = true;
    clearTimeout(timeout);

    script.remove();
    delete window[callbackName];

    if (
      !data ||
      data.success !== true ||
      !Array.isArray(data.images) ||
      data.images.length === 0
    ) {
      console.warn('No hero images found. Using fallback image.');
      return;
    }

    initializeHeroSlideshow(data.images);

  };


  script.onerror = () => {

    if (completed) return;

    completed = true;
    clearTimeout(timeout);

    delete window[callbackName];

    console.warn('Hero API unavailable. Using fallback image.');

  };


  script.src =
    HERO_API_URL +
    '&callback=' +
    callbackName +
    '&_=' +
    Date.now();

  document.body.appendChild(script);

}


function initializeHeroSlideshow(images) {

  const imageList = images.filter(image => image.thumbnailUrl);

  if (imageList.length === 0) return;




  // Create two alternating image layers.
  const layers = [];

  for (let i = 0; i < 2; i++) {

    const layer = document.createElement('img');

    layer.className = 'hero-slideshow-layer';
    layer.alt = '';
    layer.setAttribute('aria-hidden', 'true');
    layer.loading = 'eager';

    heroContainer.appendChild(layer);
    layers.push(layer);

  }


  let shuffledImages = shuffleArray(imageList);
  let imageIndex = 0;
  let activeLayer = 0;
  let hasStarted = false;


  // Avoid repeating images before all have been displayed.
  function getNextImage() {

    if (imageIndex >= shuffledImages.length) {

      const previousLastImage =
        shuffledImages[shuffledImages.length - 1];

      shuffledImages = shuffleArray(imageList);
      imageIndex = 0;

      // Avoid the same image appearing at the shuffle boundary.
      if (
        shuffledImages.length > 1 &&
        shuffledImages[0].id === previousLastImage.id
      ) {
        [shuffledImages[0], shuffledImages[1]] =
          [shuffledImages[1], shuffledImages[0]];
      }

    }

    return shuffledImages[imageIndex++];
  }


  // Preload an image before displaying it.
  function prepareNextImage(attempts = 0) {

    if (attempts >= imageList.length) {
      return Promise.resolve(null);
    }

    const imageData = getNextImage();
    const preload = new Image();

    return new Promise(resolve => {

      preload.onload = () => {
        resolve({
          data: imageData,
          src: preload.src
        });
      };

      preload.onerror = () => {

        console.warn(
          'Unable to load hero image:',
          imageData.name
        );

        resolve(prepareNextImage(attempts + 1));

      };

      preload.src = imageData.thumbnailUrl;

    });

  }


  function displayImage(preparedImage) {

    const nextLayerIndex = activeLayer === 0 ? 1 : 0;

    const nextLayer = layers[nextLayerIndex];
    const previousLayer = layers[activeLayer];

    const duration = 5000 + Math.random() * 1000;

    nextLayer.classList.remove('is-visible', 'is-zooming');

    nextLayer.style.setProperty(
      '--hero-duration',
      `${duration}ms`
    );

    nextLayer.src = preparedImage.src;

    // Restart the zoom animation.
    void nextLayer.offsetWidth;

    nextLayer.classList.add('is-visible', 'is-zooming');

    previousLayer.classList.remove('is-visible');

   hasStarted = true;

    activeLayer = nextLayerIndex;

    return duration;

  }


  async function runSlideshow(preparedImage) {

    if (!preparedImage) {
      console.warn('No accessible hero images. Keeping fallback.');
      return;
    }

    const duration = displayImage(preparedImage);

    // Start loading the next image while current image is visible.
    const nextImagePromise = prepareNextImage();

    // Display each image for 5–6 seconds.
    await new Promise(resolve => {
      setTimeout(resolve, duration);
    });

    // Wait for the next image if its download is not finished.
    const nextImage = await nextImagePromise;

    if (nextImage) {
      runSlideshow(nextImage);
    }

  }


  // Start slideshow.
  prepareNextImage().then(runSlideshow);

}

/* --------------------------------------------------
   INITIALIZE
-------------------------------------------------- */

loadPortfolio();

if (heroContainer) {
  loadHeroSlideshow();
}
