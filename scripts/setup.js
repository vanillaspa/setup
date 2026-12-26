/**
 * @fileoverview Application entry point for the @vanillaspa/setup.
 *
 * @module main
 */
import { registerComponents } from '@vanillaspa/web-components';
import '@fortawesome/fontawesome-free/css/all.min.css';
import hostCss from '../stylesheets/host.css?inline';

if (!document.documentElement.lang) {
    document.documentElement.lang = 'de';
}

window.loadPdfjs = async () => {
    const [pdfjs, worker] = await Promise.all([
        import('pdfjs-dist'),
        import('pdfjs-dist/build/pdf.worker.min.mjs?url')
    ]);
    pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
    window.pdfjs = pdfjs;
    return pdfjs;
};

const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const syncReducedMotion = () => {
    document.documentElement.dataset.reducedMotion = String(reducedMotionQuery.matches);
};
syncReducedMotion();
reducedMotionQuery.addEventListener('change', syncReducedMotion);

// 2. Zugängliche Live-Region für Boot-Status und Fehler erzeugen
function createBootAnnouncer() {
    const el = document.createElement('div');
    el.id = 'app-boot-status';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    el.setAttribute('aria-atomic', 'true');
    // Visuell verborgen, für Screenreader lesbar
    el.style.cssText = [
        'position:fixed',
        'width:1px',
        'height:1px',
        'overflow:hidden',
        'clip-path:inset(50%)',
        'white-space:nowrap'
    ].join(';');

    return {
        announce(message, assertive = false) {
            el.setAttribute('aria-live', assertive ? 'assertive' : 'polite');
            el.textContent = '';
            // Kurzer Tick hilft Screenreadern, identische oder aufeinanderfolgende Texte zuverlässig vorzulesen
            requestAnimationFrame(() => {
                el.textContent = message;
            });
        },
        mount() {
            if (!el.isConnected) {
                document.body.appendChild(el);
            }
        }
    };
}

const announcer = createBootAnnouncer();
announcer.mount();
announcer.announce('Anwendung wird initialisiert.');

await registerComponents({
    'error-404.sfc.html': `<template><h1>Error 404.</h1></template>`
});

const globalSheet = new CSSStyleSheet();
globalSheet.replaceSync(hostCss.replaceAll(':root', ':host')); // patch known Tailwind issue with :root selector in shadow DOM
const myComponents = import.meta.glob('/components/**/*.sfc.html', { eager: true, query: '?raw' });
await registerComponents(myComponents, globalSheet);

let rootElement = 'router-app'; // gets mounted into index.html's body tag
await customElements.whenDefined(rootElement);

const modulesToLoad = [
    { load: () => import('@vanillaspa/event-bus') },
    { load: () => import('@vanillaspa/sqlite-database') }
]

let failedModules = 0;

try {
    const results = await Promise.allSettled( // Promise.allSettled saves from blocking on error
        modulesToLoad.map(m => m.load())
    );

    results.forEach((result, index) => {
        if (result.status === 'rejected') {
            failedModules += 1;
            console.error(`Error loading module ${index}:`, result.reason);
            return;
        }

        const mod = result.value;
        const name = modulesToLoad[index].name || mod.name; // use defined alias OR exported name 
        if (name) { // OR ignore
            window[name] = Object.freeze({ ...mod });
        }
    });
} catch (error) {
    failedModules += 1;
    console.error('Critical error during module initialization:', error);
} finally {
    const appEl = document.createElement(rootElement);
    document.body.replaceChildren(appEl);

    // Announcer nach replaceChildren wieder einhängen
    announcer.mount();

    if (failedModules > 0) {
        announcer.announce(
            `Anwendung gestartet, aber ${failedModules} Modul(e) konnten nicht geladen werden.`,
            true
        );
    } else {
        announcer.announce('Anwendung bereit.');
    }

    // Fokus sauber auf die Root-App legen, falls noch nichts fokussiert ist
    if (!document.activeElement || document.activeElement === document.body) {
        if (!appEl.hasAttribute('tabindex')) {
            appEl.setAttribute('tabindex', '-1');
        }
        appEl.focus({ preventScroll: true });
    }
};
