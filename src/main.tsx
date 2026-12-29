import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import './styles/motion.css';
import { tryAutoReloadForChunk } from './utils/chunkReload';

window.addEventListener('vite:preloadError', (event) => {
  if (tryAutoReloadForChunk()) {
    event.preventDefault();
  }
});

createRoot(document.getElementById('root')!).render(<App />);
