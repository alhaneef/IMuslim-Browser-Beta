import { mount } from 'svelte';
import './app.css';
import App from './App.svelte';
import { installRouter } from './lib/core/router';
import { initSettings } from './lib/stores/settings.svelte';

installRouter();
initSettings();

const app = mount(App, {
  target: document.getElementById('app') as HTMLElement
});

export default app;
