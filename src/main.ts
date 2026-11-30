import './docs/inter.css';
import { mount } from 'svelte';
import App from './App.svelte';
import './lib/woopify.css';
mount(App, { target: document.getElementById('app')! });
