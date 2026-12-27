const tabList = document.querySelector('.sections');
const tabs = Array.from(tabList.querySelectorAll('a'));
const panels = tabs.map(tab => document.querySelector(tab.hash));

function selectTab(active) {
  tabs.forEach((tab, index) => {
    const selected = tab === active;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    panels[index].hidden = !selected;
  });
}

function syncTabs() {
  selectTab(tabs.find(tab => tab.hash === location.hash) || tabs[0]);
}

tabList.setAttribute('role', 'tablist');
tabs.forEach((tab, index) => {
  const panel = panels[index];
  tab.id = 'tab-' + panel.id;
  tab.setAttribute('role', 'tab');
  tab.setAttribute('aria-controls', panel.id);
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', tab.id);
  panel.tabIndex = 0;

  tab.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.hash !== tab.hash) history.pushState(null, '', tab.hash);
    selectTab(tab);
  });

  tab.addEventListener('keydown', event => {
    let next;
    switch (event.key) {
      case 'ArrowRight': next = (index + 1) % tabs.length; break;
      case 'ArrowLeft': next = (index + tabs.length - 1) % tabs.length; break;
      case 'Home': next = 0; break;
      case 'End': next = tabs.length - 1; break;
      case ' ': next = index; break;
      default: return;
    }
    event.preventDefault();
    tabs[next].focus();
    tabs[next].click();
  });
});

syncTabs();
window.addEventListener('hashchange', syncTabs);

const themeButton = document.querySelector('#theme');
function applyTheme(light) {
  document.documentElement.classList.toggle('light', light);
  themeButton.textContent = light ? '☾' : '☼';
  themeButton.setAttribute('aria-label', light ? 'Ativar tema escuro' : 'Ativar tema claro');
}
let light = false;
try { light = localStorage.getItem('theme') === 'light'; } catch {}
applyTheme(light);
themeButton.hidden = false;
themeButton.addEventListener('click', () => {
  light = !light;
  applyTheme(light);
  try { localStorage.setItem('theme', light ? 'light' : 'dark'); } catch {}
});

// A linha do tempo também fornece os nomes e logos do carrossel.
const companyList = document.querySelector('#company-list');
const clients = [
  ['Petrobras', 'petrobras.png'],
  ['Postos Ipiranga', 'ipiranga.svg'],
  ['Grupo Souza Lima', 'gruposouzalima.png'],
  ['Premier Pet', 'premierpet.png'],
  ['TopMed', 'topmed.png'],
  ['Kobold', 'kobold.png'],
  ['Foxbit', 'foxbit.png'],
  ['Linx', 'linx.png'],
  ['Hering', 'hering.png'],
  ['Moderna Farmacêutica', 'modernatx.png'],
  ['Malwee', 'malwee.png'],
  ['Itaú', 'itau.png'],
  ['Unibanco', 'unibanco.png']
];

function addCompany(name, src) {
  const item = document.createElement('li');
  const logo = new Image(88, 88);
  logo.alt = '';
  logo.src = src;
  item.append(logo, name);
  companyList.append(item);
}

clients.forEach(([name, file]) => addCompany(name, 'logos/' + file));
document.querySelectorAll('#experience .job').forEach(job => {
  addCompany(job.querySelector('h3').textContent, job.querySelector('.company-logo').src);
});

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
function moveCarousel(direction) {
  const step = companyList.firstElementChild.getBoundingClientRect().width;
  const end = companyList.scrollWidth - companyList.clientWidth;
  let left = companyList.scrollLeft + direction * step;
  if (left > end + 1) left = 0;
  if (left < -1) left = end;
  companyList.scrollTo({
    left,
    behavior: reducedMotion.matches ? 'instant' : 'smooth'
  });
}

let visible = false;
let timer;

function updateRotation() {
  clearInterval(timer);
  if (visible && !document.hidden && !reducedMotion.matches) {
    timer = setInterval(() => moveCarousel(1), 3000);
  }
}

function navigateCarousel(direction) {
  moveCarousel(direction);
  updateRotation();
}

companyList.previousElementSibling.onclick = () => navigateCarousel(-1);
companyList.nextElementSibling.onclick = () => navigateCarousel(1);
companyList.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    navigateCarousel(event.key === 'ArrowLeft' ? -1 : 1);
  }
});

document.addEventListener('visibilitychange', updateRotation);
reducedMotion.addEventListener('change', updateRotation);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  updateRotation();
}).observe(companyList);
