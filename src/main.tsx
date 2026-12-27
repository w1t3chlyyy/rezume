import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import './mobile.css';

const isCatalog = /^\/cases(?:\/|$)/.test(location.pathname);
const Page = isCatalog ? (await import('./Cases')).default : App;
createRoot(document.getElementById('root')!).render(<Page />);
