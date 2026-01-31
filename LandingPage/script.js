/* ---------- DOM refs ---------- */
const navbar = document.getElementById('navbar');
const navLinksEl = document.getElementById('navLinks');
const navLinks = document.querySelectorAll('.nav-links a');
const hamburger = document.getElementById('hamburger');
const exploreBtn = document.getElementById('exploreBtn');
const sections = document.querySelectorAll('section, header.hero');

/* ---------- Mobile menu toggle ---------- */
hamburger.addEventListener('click', () => {
  const expanded = hamburger.getAttribute('aria-expanded') === 'true';
  hamburger.setAttribute('aria-expanded', String(!expanded));
  navLinksEl.classList.toggle('show');
});

// Close mobile menu when a link is clicked (good UX)
navLinks.forEach(link => {
  link.addEventListener('click', () => {
    if (navLinksEl.classList.contains('show')) {
      navLinksEl.classList.remove('show');
      hamburger.setAttribute('aria-expanded', 'false');
    }
  });
});

/* ---------- Explore button: smooth scroll to destinations ---------- */
exploreBtn.addEventListener('click', () => {
  document.getElementById('destinations').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

/* ---------- Navbar transparent -> solid on scroll ---------- */
const SCROLL_THRESHOLD = 60;
function handleNavbarScroll(){
  if (window.scrollY > SCROLL_THRESHOLD) navbar.classList.add('scrolled');
  else navbar.classList.remove('scrolled');
}
window.addEventListener('scroll', handleNavbarScroll, { passive:true });
handleNavbarScroll();

/* ---------- Active link highlight on scroll ---------- */
function updateActiveLink(){
  let currentId = '';
  sections.forEach(sec => {
    const top = sec.offsetTop - 90; // account for navbar height
    const bottom = top + sec.offsetHeight;
    if (window.scrollY >= top && window.scrollY < bottom) currentId = sec.id;
  });
  navLinks.forEach(a => {
    a.classList.remove('active');
    const href = a.getAttribute('href') || '';
    if (href === '#' + currentId) a.classList.add('active');
  });
}
window.addEventListener('scroll', updateActiveLink, { passive:true });
updateActiveLink();

/* ---------- Modal logic with focus trap & expanded histories ---------- */
const modal = document.getElementById('modal');
const modalClose = document.getElementById('modalClose');
const placeName = document.getElementById('placeName');
const placeInfo = document.getElementById('placeInfo');
const placeImg = document.getElementById('placeImg');

let previouslyFocused = null;

// Expanded histories (3-5 rich sentences per place)
const expandedHistories = {
  "Araku Valley": `Araku Valley sits in the Eastern Ghats and is celebrated for its rolling coffee plantations and tribal culture. The Borra Caves nearby are ancient limestone caverns formed over millions of years, with dramatic stalactites and stalagmites that have fascinated explorers. During colonial times the valley's coffee gained prominence and today it remains a center for specialty coffee and eco-tourism. Visitors often combine scenic train journeys, tribal craft markets, and nature treks to experience the valley's layered heritage.`,
  "Visakhapatnam": `Visakhapatnam, commonly called Vizag, grew from a coastal trading post into a major port city with a rich maritime legacy. Its beaches, naval base, and hilltop parks reflect centuries of trade, strategic importance, and cultural exchange. Colonial-era infrastructure and modern development sit side by side, giving the city a unique blend of history and contemporary life. Local museums and waterfront promenades tell stories of seafaring, shipbuilding, and the communities that shaped the region.`,
  "Tirupati": `Tirupati is home to the Tirumala Venkateswara Temple, one of the most revered pilgrimage sites in the world. The temple's history spans many centuries, with royal patronage, elaborate rituals, and architectural evolution reflecting dynasties that supported it. Pilgrims travel from across India and beyond, contributing to a living tradition of devotion, festivals, and community service. The surrounding hills and ancient inscriptions offer insights into the temple's cultural and religious significance.`,
  "Gandikota": `Gandikota is famed for its dramatic gorge carved by the Pennar River and the medieval fort perched on its rim. The site was an important stronghold in regional politics and trade during the medieval period, and its ruins reveal layers of architectural styles and defensive works. The canyon's sheer cliffs and riverine landscape create a striking natural amphitheater that has inspired local legends and historical accounts. Today Gandikota blends adventure tourism with archaeological interest.`,
  "Srisailam": `Srisailam sits deep in the Nallamala Hills and is sacred for the Mallikarjuna Swamy Temple, a center of Shaiva and Shakta traditions. The temple complex and surrounding forests have been pilgrimage destinations for centuries, with mythological associations and ritual practices that continue today. The region's geography shaped its spiritual culture, with river valleys and hills forming natural retreats for hermits and devotees. Srisailam's festivals and temple art reflect a long continuity of devotion and regional craftsmanship.`,
  "Vijayawada": `Vijayawada has long been a commercial and cultural hub on the banks of the Krishna River, with a history of trade, temples, and civic life. The Kanaka Durga Temple on Indrakeeladri hill is a focal point of devotion and local identity, drawing pilgrims and visitors. Over time the city evolved into a crossroads of languages, markets, and political activity, reflected in its architecture and public spaces. Vijayawada's riverfront and historic neighborhoods preserve traces of its layered past.`,
  "Kurnool": `Kurnool and its surroundings are known for striking rock formations, ancient caves, and archaeological remains that speak to early human activity. The Belum Caves, one of India's longest cave systems, contain vast chambers and subterranean passages that have drawn explorers and researchers. The region's strategic location made it a crossroads for dynasties and trade routes, leaving behind forts, temples, and inscriptions. Kurnool's landscape and heritage continue to attract geologists, historians, and curious travelers.`,
  "Anantapur (Lepakshi)": `Lepakshi near Anantapur is a jewel of Vijayanagara-era art and architecture, famed for its frescoes, carved pillars, and the remarkable hanging pillar in the Veerabhadra Temple. The site showcases the technical skill and aesthetic sensibilities of medieval craftsmen, with sculptural narratives carved into stone. Lepakshi's monuments reflect religious devotion, royal patronage, and a thriving cultural milieu that flourished centuries ago. Visitors come to admire the artistry and to study the engineering marvels preserved in the temple complex.`
};

function openModal(name, info, img){
  previouslyFocused = document.activeElement;
  placeName.textContent = name;
  // If a specific expanded history exists, use it; otherwise use the short info
  placeInfo.textContent = expandedHistories[name] || info || '';
  placeImg.src = img;
  placeImg.alt = name;
  modal.setAttribute('aria-hidden', 'false');
  modal.style.display = 'flex';
  // focus management: focus first focusable element inside modal
  trapFocus(modal);
  // set focus to close button
  const first = modal.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
  if (first) first.focus();
  document.body.style.overflow = 'hidden';
}

function closeModal(){
  modal.setAttribute('aria-hidden', 'true');
  modal.style.display = 'none';
  document.body.style.overflow = '';
  releaseFocusTrap();
  if (previouslyFocused && typeof previouslyFocused.focus === 'function') previouslyFocused.focus();
  previouslyFocused = null;
}

modalClose.addEventListener('click', closeModal);
modal.addEventListener('click', (e) => {
  if (e.target === modal) closeModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modal.getAttribute('aria-hidden') === 'false') closeModal();
});

// Expose openModal to inline onclick handlers on cards
window.openModal = openModal;

/* ---------- Keyboard support for cards ---------- */
function cardKeyHandler(e, cardEl){
  if (e.key === 'Enter' || e.key === ' ') {
    cardEl.click();
    e.preventDefault();
  }
  if (e.key === 'ArrowDown') {
    const overlay = cardEl.querySelector('.overlay');
    if (overlay) {
      const readmore = overlay.querySelector('.overlay-readmore');
      if (readmore) {
        readmore.focus();
        e.preventDefault();
      }
    }
  }
}

/* ---------- Focus trap implementation ---------- */
let focusableElements = [];
let firstFocusable = null;
let lastFocusable = null;
let focusTrapActive = false;

function trapFocus(container) {
  focusableElements = Array.from(container.querySelectorAll('a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'))
    .filter(el => el.offsetParent !== null);
  if (focusableElements.length === 0) return;
  firstFocusable = focusableElements[0];
  lastFocusable = focusableElements[focusableElements.length - 1];
  focusTrapActive = true;
  document.addEventListener('keydown', handleFocusTrap);
}

function releaseFocusTrap() {
  focusTrapActive = false;
  document.removeEventListener('keydown', handleFocusTrap);
}

function handleFocusTrap(e) {
  if (!focusTrapActive) return;
  if (e.key !== 'Tab') return;
  if (focusableElements.length === 0) {
    e.preventDefault();
    return;
  }
  const active = document.activeElement;
  if (e.shiftKey) {
    if (active === firstFocusable || active === modal) {
      lastFocusable.focus();
      e.preventDefault();
    }
  } else {
    if (active === lastFocusable) {
      firstFocusable.focus();
      e.preventDefault();
    }
  }
}

/* ---------- Simple auto-scroll for carousel (non-blocking) ---------- */
const car = document.querySelector('.carousel');
if (car) {
  let autoScroll;
  const startAuto = () => {
    autoScroll = setInterval(() => {
      if (car.scrollWidth - car.clientWidth - car.scrollLeft < 2) car.scrollTo({ left:0, behavior:'smooth' });
      else car.scrollBy({ left: 220, behavior:'smooth' });
    }, 3000);
  };
  const stopAuto = () => clearInterval(autoScroll);
  car.addEventListener('mouseenter', stopAuto);
  car.addEventListener('mouseleave', startAuto);
  startAuto();
}
