import './docs/inter.css';
import './docs/jetbrains-mono.css';
import { mount } from 'svelte';
import App from './App.svelte';
import './docs/app.css';
mount(App, { target: document.getElementById('app')! });
