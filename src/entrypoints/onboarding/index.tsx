import ReactDOM from 'react-dom/client';
import { initTheme } from '@/lib/theme';
import OnboardingApp from '@/ui/onboarding/App';
import '@/ui/global.css';

initTheme();
ReactDOM.createRoot(document.getElementById('root')!).render(<OnboardingApp />);
