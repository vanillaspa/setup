/**
 * @fileoverview Application entry point for the @vanillaspa/boilerplate.
 *
 * Boot sequence:
 * 1. Every raw component from the @vanillaspa/components-library will be
 *    registered. The shared @vanillaspa/web-components runtime is imported. 
 * 2. The Tailwind stylesheet is converted into a `CSSStyleSheet` and passed to
 *    the component registry.
 * 3. All custom `.sfc.html` files under `/src/components` are discovered with
 *    `import.meta.glob(...)` and registered with the tailwindSheet.
 * 4. Optional runtime modules are loaded in parallel and exposed on `window`
 *    under their exported `name` value or alias.
 *
 * @module main
 */
import { registerComponents } from '@vanillaspa/web-components'; // always starts with import;
import '@fortawesome/fontawesome-free/css/all.min.css'; // make it available
import hostCss from '../stylesheets/host.css?inline'; // merge into adoptable Stylesheet

registerComponents({'error-404.sfc.html': `<template><h1>Error 404.</h1></template>`});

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

try {
    const results = await Promise.allSettled( // Promise.allSettled saves from blocking on error
        modulesToLoad.map(m => m.load())
    );

    results.forEach((result, index) => {
        if (result.status === 'rejected') {
            return console.error('Error loading module ${index}:', result.reason);
        }

        const mod = result.value;
        const name = modulesToLoad[index].name || mod.name; // use defined alias OR exported name 
        if (name) { // OR ignore
            window[name] = Object.freeze({ ...mod });
        }
    });
} catch (error) {
    console.error('Critical error during module initialization:', error);
} finally {
    document.body.replaceChildren(document.createElement(rootElement));
};
