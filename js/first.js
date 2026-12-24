// Runs before the page is drawn, so the still picture never flashes under the live metal.
document.documentElement.classList.add('js');
try { if (sessionStorage.getItem('seen')) document.documentElement.classList.add('seen'); } catch {}
