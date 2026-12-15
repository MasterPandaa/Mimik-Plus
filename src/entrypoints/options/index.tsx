import ReactDOM from 'react-dom/client';
import { initTheme } from '@/lib/theme';
import App from '@/ui/options/App';
import '@/ui/options/index.css';

initTheme();
ReactDOM.createRoot(document.getElementById('root')!).render(<App />);
