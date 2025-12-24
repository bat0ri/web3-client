import React from 'react';
import './WalletConnection.css';

export default function WalletConnection({ onConnect, loading }) {
  return (
    <div className="wallet-connection">
      <button 
        className="btn-connect"
        onClick={onConnect}
        disabled={loading}
      >
        {loading ? 'Подключение...' : 'Подключить MetaMask'}
      </button>
    </div>
  );
}

