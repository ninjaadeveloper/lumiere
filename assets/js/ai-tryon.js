/**
 * LUMIÈRE — AI Virtual Try-On
 * Light theme only · Connects to existing backend API
 */

/**
 * Render/Railway deploy ke baad yahan apna backend URL paste karo.
 * Example: 'https://lumiere-api.onrender.com'
 * Khali chhoro = sirf local npm start par kaam karega.
 */
const LIVE_API_BASE = '';

function getTryonApiUrl() {
  const { hostname, port } = window.location;
  const isLocal = hostname === 'localhost' || hostname === '127.0.0.1';

  if (isLocal) {
    return port === '3000' ? '/api/try-on' : 'http://localhost:3000/api/try-on';
  }

  if (LIVE_API_BASE) {
    return LIVE_API_BASE.replace(/\/$/, '') + '/api/try-on';
  }

  return 'http://localhost:3000/api/try-on';
}

function getHealthUrl() {
  const api = getTryonApiUrl();
  return api.replace(/\/api\/try-on$/, '/health');
}

const BADGE_CLASSES = {
  Sale: 'badge-sale',
  New: 'badge-new',
  Luxury: 'badge-luxury',
  Trending: 'badge-trending',
  Hot: 'badge-hot',
  Bestseller: 'badge-bestseller',
  Winter: 'badge-winter',
  Bridal: 'badge-bridal',
  Premium: 'badge-premium',
};

/** Same catalog as the main LUMIÈRE shop (assets/images) */
function getWebsiteProducts() {
  const catalog = [
    {
      id: 1,
      name: 'Ethereal Rose Unstitched',
      price: 4500,
      category: 'unstitched',
      tryOnCategory: 'dresses',
      garmentDes: 'Pink embroidered lawn shalwar kameez suit with dupatta',
      image: 'assets/images/Ethereal Rose Unstitched.webp',
      badge: 'Sale',
    },
    {
      id: 2,
      name: 'Midnight Velvet Pret',
      price: 8900,
      category: 'pret',
      tryOnCategory: 'dresses',
      garmentDes: 'Midnight blue velvet eastern formal shalwar kameez',
      image: 'assets/images/Midnight Velvet Pret.webp',
      badge: 'New',
    },
    {
      id: 3,
      name: 'Golden Festive Luxury',
      price: 15500,
      category: 'luxury',
      tryOnCategory: 'dresses',
      garmentDes: 'Golden festive embroidered eastern formal suit',
      image: 'assets/images/Golden Festive Luxury.webp',
      badge: 'Luxury',
    },
    {
      id: 4,
      name: 'Spring Bloom Cotton',
      price: 3200,
      category: 'unstitched',
      tryOnCategory: 'dresses',
      garmentDes: 'Spring bloom cotton shalwar kameez lawn suit',
      image: 'assets/images/Spring Bloom Cotton.webp',
      badge: '',
    },
    {
      id: 5,
      name: 'Royal Bridal Collection',
      price: 45000,
      category: 'luxury',
      tryOnCategory: 'dresses',
      garmentDes: 'Royal bridal embroidered lehenga eastern dress',
      image: 'assets/images/Royal Bridal Collection.jpg',
      badge: 'Bridal',
    },
    {
      id: 6,
      name: 'Casual Chic Kurti',
      price: 2800,
      category: 'pret',
      tryOnCategory: 'upper_body',
      garmentDes: 'Casual chic cotton kurti top',
      image: 'assets/images/Casual Chic Kurti.webp',
      badge: 'Trending',
    },
    {
      id: 7,
      name: 'Winter Shawl Collection',
      price: 6700,
      category: 'unstitched',
      tryOnCategory: 'dresses',
      garmentDes: 'Winter shawl with embroidered shalwar kameez suit',
      image: 'assets/images/Winter Shawl Collection.webp',
      badge: 'Winter',
    },
    {
      id: 8,
      name: 'Pastel Dream Formal',
      price: 12000,
      category: 'pret',
      tryOnCategory: 'dresses',
      garmentDes: 'Pastel pink eastern formal embroidered shalwar kameez',
      image: 'assets/images/Pastel Dream Formal.webp',
      badge: 'Bestseller',
    },
    {
      id: 9,
      name: 'Sapphire Embroidered Suit',
      price: 5800,
      category: 'unstitched',
      tryOnCategory: 'dresses',
      garmentDes: 'Sapphire blue embroidered lawn shalwar kameez suit',
      image: 'assets/images/Sapphire Embroidered Suit.jpg',
      badge: 'Hot',
    },
    {
      id: 10,
      name: 'Noir Evening Gown',
      price: 22000,
      category: 'luxury',
      tryOnCategory: 'dresses',
      garmentDes: 'Black silk eastern evening formal dress',
      image: 'assets/images/Noir Evening Gown.webp',
      badge: 'Premium',
    },
    {
      id: 11,
      name: 'Daisy Print Lawn',
      price: 2500,
      category: 'unstitched',
      tryOnCategory: 'dresses',
      garmentDes: 'Daisy print lawn cotton shalwar kameez',
      image: 'assets/images/5423-DAISY.webp',
      badge: '',
    },
    {
      id: 12,
      name: 'Karandi Winter Elegance',
      price: 7500,
      category: 'pret',
      tryOnCategory: 'dresses',
      garmentDes: 'Karandi winter embroidered shalwar kameez',
      image: 'assets/images/44.webp',
      badge: 'Sale',
    },
  ];

  let adminProducts = [];
  try {
    adminProducts = JSON.parse(localStorage.getItem('lumiere_admin_products')) || [];
  } catch {
    adminProducts = [];
  }

  if (!adminProducts.length) return catalog;

  const merged = [...catalog];
  adminProducts.forEach((ap) => {
    if (!merged.find((p) => p.id === ap.id)) {
      merged.push(ap);
    }
  });
  return merged;
}

function productImageSrc(imagePath) {
  if (!imagePath) return '';
  if (imagePath.startsWith('http') || imagePath.startsWith('data:')) return imagePath;
  return encodeURI(imagePath);
}

const state = {
  userPhoto: null,
  userPhotoUrl: null,
  selectedDress: null,
  isGenerating: false,
};

// Light theme on AI Try-On page only (does not change site-wide theme)
document.documentElement.setAttribute('data-theme', 'light');

const els = {
  uploadDropzone: document.getElementById('uploadDropzone'),
  userImageInput: document.getElementById('userImage'),
  uploadPlaceholder: document.getElementById('uploadPlaceholder'),
  uploadPreviewWrap: document.getElementById('uploadPreviewWrap'),
  preview: document.getElementById('preview'),
  uploadBtn: document.getElementById('uploadBtn'),
  changePhotoBtn: document.getElementById('changePhotoBtn'),
  dressGrid: document.getElementById('dressGrid'),
  generateBtn: document.getElementById('generateBtn'),
  generateHint: document.getElementById('generateHint'),
  summaryPhoto: document.getElementById('summaryPhoto'),
  summaryDress: document.getElementById('summaryDress'),
  resultArea: document.getElementById('resultArea'),
  resultImage: document.getElementById('output') || document.querySelector('.result-image'),
  resultPlaceholder: document.getElementById('resultPlaceholder'),
  resultLoading: document.getElementById('resultLoading'),
  tryonAlert: document.getElementById('tryonAlert'),
};

function getBadgeClass(badge) {
  return BADGE_CLASSES[badge] || 'badge-new';
}

function updateGenerateButton() {
  const ready = Boolean(state.userPhoto && state.selectedDress && !state.isGenerating);
  els.generateBtn.disabled = !ready;

  if (state.isGenerating) {
    els.generateHint.textContent = 'Generating your look…';
  } else if (!state.userPhoto && !state.selectedDress) {
    els.generateHint.textContent = 'Upload your photo and select an outfit to continue';
  } else if (!state.userPhoto) {
    els.generateHint.textContent = 'Upload your photo to continue';
  } else if (!state.selectedDress) {
    els.generateHint.textContent = 'Select an outfit from the collection';
  } else {
    els.generateHint.textContent = 'Ready — tap to generate your AI try-on';
  }
}

function showAlert(message, type) {
  els.tryonAlert.textContent = message;
  els.tryonAlert.className = 'tryon-alert is-visible tryon-alert-' + type;
}

function hideAlert() {
  els.tryonAlert.className = 'tryon-alert';
  els.tryonAlert.textContent = '';
}

function revokePhotoUrl() {
  if (state.userPhotoUrl) {
    URL.revokeObjectURL(state.userPhotoUrl);
    state.userPhotoUrl = null;
  }
}

function setUserPhoto(file) {
  if (!file || !file.type.startsWith('image/')) {
    showAlert('Please choose a valid image file (JPG, PNG, or WEBP).', 'error');
    return;
  }

  revokePhotoUrl();
  state.userPhoto = file;
  state.userPhotoUrl = URL.createObjectURL(file);

  els.preview.src = state.userPhotoUrl;
  els.preview.alt = 'Your uploaded photo';
  els.uploadPlaceholder.classList.add('d-none');
  els.uploadPreviewWrap.classList.remove('d-none');
  els.uploadDropzone.classList.add('has-image');

  els.summaryPhoto.innerHTML = '<img src="' + state.userPhotoUrl + '" alt="Your photo">';
  els.summaryPhoto.classList.remove('is-empty');

  hideAlert();
  updateGenerateButton();
}

function selectDress(product) {
  state.selectedDress = product;

  document.querySelectorAll('.tryon-dress-card').forEach((card) => {
    card.classList.toggle('is-selected', Number(card.dataset.id) === product.id);
    const btn = card.querySelector('.btn-select-dress');
    if (btn) {
      btn.textContent = Number(card.dataset.id) === product.id ? 'Selected' : 'Select';
    }
  });

  els.summaryDress.innerHTML =
    '<img src="' + productImageSrc(product.image) + '" alt="' + product.name + '">';
  els.summaryDress.classList.remove('is-empty');

  localStorage.setItem(
    'selectedDress',
    JSON.stringify({ id: product.id, name: product.name, image: product.image })
  );

  hideAlert();
  updateGenerateButton();
}

function renderDressCard(product) {
  const col = document.createElement('div');
  col.className = 'col-6 col-md-4 col-lg-3';

  const badgeHtml = product.badge
    ? '<span class="product-badge tryon-dress-badge ' +
      getBadgeClass(product.badge) +
      '">' +
      product.badge +
      '</span>'
    : '';

  col.innerHTML =
    '<article class="tryon-dress-card" data-id="' +
    product.id +
    '" role="button" tabindex="0" aria-label="Select ' +
    product.name +
    '">' +
    '<div class="tryon-dress-img">' +
    badgeHtml +
    '<img src="' +
    productImageSrc(product.image) +
    '" alt="' +
    product.name +
    '" loading="lazy">' +
    '</div>' +
    '<div class="tryon-dress-body">' +
    '<h6>' +
    product.name +
    '</h6>' +
    '<button type="button" class="btn-select-dress">Select</button>' +
    '</div>' +
    '</article>';

  const card = col.querySelector('.tryon-dress-card');
  const selectBtn = col.querySelector('.btn-select-dress');

  const handleSelect = (e) => {
    e.stopPropagation();
    selectDress(product);
  };

  card.addEventListener('click', handleSelect);
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      selectDress(product);
    }
  });
  selectBtn.addEventListener('click', handleSelect);

  return col;
}

function loadDresses() {
  const products = getWebsiteProducts();

  els.dressGrid.innerHTML = '';

  if (!products.length) {
    els.dressGrid.innerHTML =
      '<div class="col-12 text-center text-muted py-4">No outfits found in the collection.</div>';
    return;
  }

  products.forEach((product) => {
    els.dressGrid.appendChild(renderDressCard(product));
  });

  restorePreviousDress(products);
}

function restorePreviousDress(products) {
  const stored = localStorage.getItem('selectedDress');
  if (!stored) return;

  try {
    const parsed = JSON.parse(stored);
    const match = products.find((p) => p.id === parsed.id || p.image === parsed.image);
    if (match) {
      selectDress(match);
      return;
    }
    if (parsed.image) {
      selectDress({ id: parsed.id || 0, name: parsed.name || 'Selected outfit', image: parsed.image });
    }
  } catch {
    if (stored.startsWith('http')) {
      selectDress({ id: 0, name: 'Selected outfit', image: stored });
    }
  }
}

function initUpload() {
  els.uploadBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    els.userImageInput.click();
  });

  els.changePhotoBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    els.userImageInput.click();
  });

  els.uploadDropzone.addEventListener('click', () => {
    if (!state.userPhoto) els.userImageInput.click();
  });

  els.userImageInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) setUserPhoto(file);
    e.target.value = '';
  });

  ['dragenter', 'dragover'].forEach((evt) => {
    els.uploadDropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      e.stopPropagation();
      els.uploadDropzone.classList.add('is-dragover');
    });
  });

  ['dragleave', 'drop'].forEach((evt) => {
    els.uploadDropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      e.stopPropagation();
      els.uploadDropzone.classList.remove('is-dragover');
    });
  });

  els.uploadDropzone.addEventListener('drop', (e) => {
    const file = e.dataTransfer.files[0];
    if (file) setUserPhoto(file);
  });
}

function setResultLoading(isLoading) {
  state.isGenerating = isLoading;
  els.resultLoading.classList.toggle('d-none', !isLoading);

  if (isLoading) {
    els.resultPlaceholder.classList.add('d-none');
    els.resultImage.classList.add('d-none');
    els.generateBtn.innerHTML =
      '<span class="tryon-loading-spinner" style="width:20px;height:20px;border-width:2px;margin:0"></span> Generating…';
  } else {
    els.generateBtn.innerHTML = '<i class="fas fa-wand-magic-sparkles"></i> Generate Try-On';
  }

  updateGenerateButton();
}

function showResult(imageUrl) {
  console.log('[try-on] Rendering result:', imageUrl);

  els.resultLoading.classList.add('d-none');
  els.resultPlaceholder.classList.add('d-none');

  els.resultImage.onload = function () {
    console.log('[try-on] Result image loaded successfully');
    els.resultImage.classList.remove('d-none');
  };

  els.resultImage.onerror = function () {
    console.error('[try-on] Result image failed to load:', imageUrl);
    showAlert('Generated image could not be displayed. Please try again.', 'error');
    els.resultPlaceholder.classList.remove('d-none');
    els.resultImage.classList.add('d-none');
  };

  els.resultImage.src = imageUrl;
  els.resultImage.classList.remove('d-none');

  els.resultArea.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function resetResultView() {
  els.resultImage.classList.add('d-none');
  els.resultImage.removeAttribute('src');
  els.resultImage.onload = null;
  els.resultImage.onerror = null;
  els.resultPlaceholder.classList.remove('d-none');
  els.resultLoading.classList.add('d-none');
}

function inferTryOnCategory(product) {
  if (product.tryOnCategory) return product.tryOnCategory;
  const name = String(product.name || '').toLowerCase();
  if (/kurti only|kurti top/.test(name)) return 'upper_body';
  if (/kurti/.test(name) && !/suit|formal|bridal|lawn|shalwar|lehenga|gown/.test(name)) {
    return 'upper_body';
  }
  return 'dresses';
}

function buildGarmentDescription(product) {
  if (product.garmentDes) return product.garmentDes;
  const name = product.name || 'eastern outfit';
  if (inferTryOnCategory(product) === 'upper_body') {
    return name + ' eastern kurti top';
  }
  return name + ' eastern shalwar kameez formal suit';
}

function loadImageElement(src) {
  return new Promise(function (resolve, reject) {
    const img = new Image();
    img.onload = function () { resolve(img); };
    img.onerror = function () { reject(new Error('Could not read your photo.')); };
    img.src = src;
  });
}

/** Crop and resize to 3:4 — IDM-VTON works best with this ratio */
async function preprocessUserPhoto(file) {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(objectUrl);
    const targetRatio = 3 / 4;
    const maxWidth = 768;
    const maxHeight = 1024;

    let srcX = 0;
    let srcY = 0;
    let srcW = img.width;
    let srcH = img.height;
    const imgRatio = img.width / img.height;

    if (imgRatio > targetRatio) {
      srcW = img.height * targetRatio;
      srcX = (img.width - srcW) / 2;
    } else if (imgRatio < targetRatio) {
      srcH = img.width / targetRatio;
      srcY = (img.height - srcH) / 2;
    }

    let outW = maxWidth;
    let outH = maxHeight;
    if (srcW < maxWidth) {
      outW = Math.round(srcW);
      outH = Math.round(outW / targetRatio);
    }

    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, srcX, srcY, srcW, srcH, 0, 0, outW, outH);

    return canvas.toDataURL('image/jpeg', 0.92);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Could not read your photo.'));
    reader.readAsDataURL(file);
  });
}

/** Send dress image as base64 so the backend can forward it to Hugging Face */
async function resolveGarmentImageForApi(imagePath) {
  if (!imagePath) throw new Error('No outfit image selected.');
  if (imagePath.startsWith('data:')) return imagePath;

  const isPublicUrl =
    imagePath.startsWith('http') &&
    !imagePath.includes('localhost') &&
    !imagePath.includes('127.0.0.1');

  if (isPublicUrl) return imagePath;

  const fetchUrl = imagePath.startsWith('http')
    ? imagePath
    : new URL(imagePath, window.location.href).href;

  const response = await fetch(fetchUrl);
  if (!response.ok) throw new Error('Could not load outfit image from your collection.');
  const blob = await response.blob();
  return fileToDataUrl(blob);
}

async function checkBackendOnline() {
  try {
    const res = await fetch(getHealthUrl(), { method: 'GET' });
    return res.ok;
  } catch {
    return false;
  }
}

function extractResultUrl(data) {
  if (!data) return null;
  if (data.success === false) return null;

  const candidate =
    data.image ||
    data.imageUrl ||
    data.result ||
    data.output ||
    data.url ||
    (Array.isArray(data.output) ? data.output[0] : null);

  if (typeof candidate === 'string' && candidate.length > 0) return candidate;
  if (candidate && typeof candidate === 'object' && candidate.url) return candidate.url;
  return null;
}

async function callTryOnApi(payload, attempt) {
  const apiUrl = getTryonApiUrl();
  console.log('[try-on] POST', apiUrl, '(attempt ' + attempt + ')');

  const controller = new AbortController();
  const timeoutId = setTimeout(function () {
    controller.abort();
  }, 180000);

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const data = await response.json().catch(function () {
      return {};
    });

    console.log('[try-on] Response status:', response.status, data);

    if (!response.ok) {
      const errMsg = data.error || data.message || ('Try-on failed (server error ' + response.status + ')');
      if (response.status === 503 && errMsg.includes('busy') && !errMsg.includes('quota') && !errMsg.includes('GPU')) {
        throw new Error('Try-on service is busy. Wait 30 seconds and try again.');
      }
      throw new Error(errMsg);
    }

    const resultUrl = extractResultUrl(data);
    if (!resultUrl && attempt < 2) {
      console.warn('[try-on] Empty response — retrying once…');
      return callTryOnApi(payload, attempt + 1);
    }

    if (!resultUrl) {
      throw new Error('No result image returned from the server.');
    }

    return { resultUrl, model: data.model };
  } finally {
    clearTimeout(timeoutId);
  }
}

async function generateTryOn() {
  if (!state.userPhoto || !state.selectedDress || state.isGenerating) return;

  hideAlert();
  resetResultView();
  setResultLoading(true);

  try {
    const human_img = await preprocessUserPhoto(state.userPhoto);
    const garm_img = await resolveGarmentImageForApi(state.selectedDress.image);
    const tryOnCategory = inferTryOnCategory(state.selectedDress);
    const garment_des = buildGarmentDescription(state.selectedDress);
    const seed = Math.floor(Math.random() * 100000);

    console.log('[try-on] Payload ready:', {
      humanSize: human_img.length,
      garmentSize: garm_img.length,
      dress: state.selectedDress.name,
      tryOnCategory: tryOnCategory,
      garment_des: garment_des,
      seed: seed,
    });

    const payload = {
      human_img: human_img,
      garm_img: garm_img,
      garment_des: garment_des,
      try_on_category: tryOnCategory,
      category: tryOnCategory,
      seed: seed,
    };

    const { resultUrl, model } = await callTryOnApi(payload, 1);

    console.log('[try-on] Final image URL:', resultUrl, model ? '(' + model + ')' : '');
    showResult(resultUrl);
    showAlert('Your AI try-on is ready!', 'success');
  } catch (err) {
    console.error('[try-on] Error:', err);
    const isNetworkError =
      (err instanceof TypeError && err.message === 'Failed to fetch') ||
      err.name === 'AbortError';
    showAlert(
      isNetworkError
        ? 'Request timed out or backend is offline. Run npm start, then open http://localhost:3000/ai-tryon.html'
        : err.message || 'Could not generate try-on. Please try again.',
      'error'
    );
    els.resultPlaceholder.classList.remove('d-none');
    els.resultImage.classList.add('d-none');
  } finally {
    setResultLoading(false);
  }
}

function initGenerate() {
  if (!els.generateBtn) {
    console.error('[try-on] Generate button not found (#generateBtn)');
    return;
  }
  els.generateBtn.addEventListener('click', function (e) {
    e.preventDefault();
    generateTryOn();
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  initUpload();
  initGenerate();
  loadDresses();
  updateGenerateButton();

  const online = await checkBackendOnline();
  if (!online) {
    showAlert(
      'Backend offline hai. Terminal: npm start — phir http://localhost:3000/ai-tryon.html kholo.',
      'error'
    );
  }
});
