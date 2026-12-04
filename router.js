const allowed = new Set(['H1','P','FORM','DIV','INPUT','TEXTAREA','BUTTON']);
function sanitizeHtml(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const fragment = document.createDocumentFragment();
  function copy(node, parent) {
    if (node.nodeType === Node.TEXT_NODE) {
      parent.append(document.createTextNode(node.textContent));
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE || !allowed.has(node.tagName)) return;
    const element = document.createElement(node.tagName.toLowerCase());
    for (const name of ['class','id','placeholder','name','rows','cols','required']) {
      if (node.hasAttribute(name)) element.setAttribute(name, node.getAttribute(name));
    }
    if (node.tagName === 'INPUT') {
      const type = node.getAttribute('type') || 'text';
      element.type = ['text','email','tel'].includes(type) ? type : 'text';
    }
    if (node.tagName === 'BUTTON') element.type = 'button';
    if (node.tagName === 'FORM') element.addEventListener('submit', event => event.preventDefault());
    for (const child of node.childNodes) copy(child, element);
    parent.append(element);
  }
  for (const node of doc.body.childNodes) copy(node, fragment);
  return fragment;
}
export class Router {
  routes = Object.create(null);
  add(name, page) { this.routes[name] = new URL(page, import.meta.url); }
  route(event) {
    const link = event.currentTarget;
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const url = new URL(link.href);
    if (url.origin !== location.origin) return;
    event.preventDefault();
    history.pushState({}, '', url);
    this.handle();
  }
  async handle() {
    const route = this.routes[location.pathname] || this.routes['404'];
    const app = document.querySelector('#app');
    try {
      if (!route || route.origin !== location.origin) throw new Error('Invalid route');
      const response = await fetch(route, { redirect: 'error' });
      if (!response.ok) throw new Error('Page unavailable');
      app.replaceChildren(sanitizeHtml(await response.text()));
    } catch { app.textContent = 'Página indisponível.'; }
  }
}
