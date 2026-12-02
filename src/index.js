/**
 * Application entry point for Create React App.
 * Mounts the root <App /> component into the #root DOM element defined in public/index.html.
 */
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';

const root = createRoot(document.getElementById('root'));
root.render(<App />);
