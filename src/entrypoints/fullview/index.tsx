import ReactDOM from 'react-dom/client';
import { initTheme } from '@/lib/theme';
import FullViewApp from '@/ui/fullview/App';
import '@/ui/global.css';

initTheme();
ReactDOM.createRoot(document.getElementById('root')!).render(<FullViewApp />);
