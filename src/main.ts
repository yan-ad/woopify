import './docs/inter.css';
import './docs/jetbrains-mono.css';
import { configureIcons } from './lib/components/content/icon-registry';
import { icons } from './docs/lucide-icons';
import { mount } from 'svelte';
import App from './App.svelte';
import './docs/app.css';
configureIcons(icons);
mount(App, { target: document.getElementById('app')! });
