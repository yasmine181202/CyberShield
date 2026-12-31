import { useState } from 'react';
import keycloak from './auth/keycloak';
import api from './api/axios';

function App() {
  const [result, setResult] = useState('');

  const testApi = async () => {
    try {
      const response = await api.get(
          '/asset-service/api/assets'
      );

      setResult(
          JSON.stringify(response.data, null, 2)
      );
    } catch (error) {
      console.error(error);
      setResult('API request failed');
    }
  };

  return (
      <div style={{ padding: '40px' }}>
        <h1>CyberShield</h1>

        <h2>Authentication successful</h2>

        <p>
          Welcome, {keycloak.tokenParsed?.preferred_username}
        </p>

        <button onClick={testApi}>
          Test secured API
        </button>

        <button
            onClick={() => keycloak.logout({
              redirectUri: window.location.origin
            })}
        >
          Logout
        </button>

        <pre>{result}</pre>
      </div>
  );
}

export default App;