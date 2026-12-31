import Keycloak from 'keycloak-js';

const keycloak = new Keycloak({
    url: 'http://localhost:8180',
    realm: 'cybershield',
    clientId: 'cybershield-frontend',
});

export default keycloak;