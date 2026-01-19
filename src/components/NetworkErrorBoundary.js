// src/components/NetworkErrorBoundary.js
import React from 'react';

class NetworkErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { 
      hasError: false,
      errorCount: 0,
      maxErrors: 3
    };
    this.errorTimeout = null;
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Network Error Boundary caught:', error, errorInfo);
    
    // Increment error count
    this.setState(prevState => ({
      errorCount: prevState.errorCount + 1
    }));

    // If too many errors, stop trying to render
    if (this.state.errorCount >= this.state.maxErrors) {
      console.error('Too many network errors. Stopping retry attempts.');
      return;
    }

    // Clear any existing timeout
    if (this.errorTimeout) {
      clearTimeout(this.errorTimeout);
    }

    // Try to recover after a delay
    this.errorTimeout = setTimeout(() => {
      this.setState({ hasError: false });
    }, 5000);
  }

  componentWillUnmount() {
    if (this.errorTimeout) {
      clearTimeout(this.errorTimeout);
    }
  }

  render() {
    if (this.state.hasError) {
      if (this.state.errorCount >= this.state.maxErrors) {
        return (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100vh',
            fontFamily: 'Arial, sans-serif',
            backgroundColor: '#f5f5f5',
            padding: '20px'
          }}>
            <div style={{
              backgroundColor: 'white',
              padding: '40px',
              borderRadius: '8px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
              maxWidth: '500px',
              textAlign: 'center'
            }}>
              <h1 style={{ color: '#f44336', marginBottom: '20px' }}>
                ⚠️ Erreur de Connexion
              </h1>
              <p style={{ marginBottom: '20px', color: '#666' }}>
                Impossible de se connecter au serveur backend.
              </p>
              <div style={{
                backgroundColor: '#fff3cd',
                border: '1px solid #ffc107',
                borderRadius: '4px',
                padding: '15px',
                marginBottom: '20px',
                textAlign: 'left'
              }}>
                <strong>Vérifiez que :</strong>
                <ul style={{ marginTop: '10px', paddingLeft: '20px' }}>
                  <li>Le serveur backend est démarré sur le port 8080</li>
                  <li>L'URL de l'API est correcte dans .env</li>
                  <li>Il n'y a pas de problème de CORS</li>
                  <li>Votre pare-feu autorise les connexions localhost</li>
                </ul>
              </div>
              <button
                onClick={() => window.location.reload()}
                style={{
                  backgroundColor: '#2196f3',
                  color: 'white',
                  border: 'none',
                  padding: '12px 24px',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '16px'
                }}
              >
                Réessayer
              </button>
            </div>
          </div>
        );
      }

      return (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100vh',
          fontFamily: 'Arial, sans-serif'
        }}>
          <div style={{ textAlign: 'center' }}>
            <h2>Reconnexion en cours...</h2>
            <p>Tentative {this.state.errorCount}/{this.state.maxErrors}</p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default NetworkErrorBoundary;