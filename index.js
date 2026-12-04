import { Router } from './router.js';
const router = new Router();
router.add('/', './home.html');
router.add('/about', './about.html');
router.add('/contact', './contact.html');
router.add('404', './404.html');
window.addEventListener('popstate', () => router.handle());
document.querySelectorAll('nav a').forEach(link => link.addEventListener('click', event => router.route(event)));
router.handle();
