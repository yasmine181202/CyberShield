import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import keycloak from './auth/keycloak';

const root = createRoot(
    document.getElementById('root')!
);

keycloak.init({
    onLoad: 'login-required',
    pkceMethod: 'S256',
    checkLoginIframe: false,
})
    .then(() => {
        root.render(<App />);
    })
    .catch((error) => {
        console.error('Authentication failed', error);
        root.render(
            <p>Unable to connect to authentication server.</p>
        );
    });