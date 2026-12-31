import axios from 'axios';
import keycloak from '../auth/keycloak';

const api = axios.create({
    baseURL: 'http://localhost:8080',
});

api.interceptors.request.use(async (config) => {
    if (keycloak.authenticated) {
        // Refresh the access token if necessary
        await keycloak.updateToken(30);

        config.headers.Authorization =
            `Bearer ${keycloak.token}`;
    }

    return config;
});

export default api;