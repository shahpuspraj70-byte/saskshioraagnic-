import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const fontLink = document.getElementById('sakshi-google-fonts') as HTMLLinkElement | null;
if (fontLink && fontLink.media !== 'all') {
  fontLink.media = 'all';
}

createRoot(document.getElementById('root')!).render(<App />);

