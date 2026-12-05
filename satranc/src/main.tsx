import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter';
import '@fontsource-variable/space-grotesk';
import './index.css';
import { App } from './App';

document.documentElement.lang = 'tr';
createRoot(document.getElementById('root')!).render(<App />);
