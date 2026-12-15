import ReactDOM from 'react-dom/client';
import { startSidepanelVoiceHost } from '@/lib/sidepanel-voice-host';
import { initTheme } from '@/lib/theme';
import App from '@/ui/sidepanel/App';
import '@/ui/global.css';

initTheme();
startSidepanelVoiceHost();

ReactDOM.createRoot(document.getElementById('root')!).render(<App />);
