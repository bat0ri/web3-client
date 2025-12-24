import React from 'react';
import './UserData.css';

export default function UserData({ address, balance, userData }) {
  return (
    <div className="user-data">
      <div className="user-data-section">
        <div className="user-data-label">Адрес</div>
        <code className="user-address">
          {address}
        </code>
      </div>
      
      <div className="user-data-section">
        <div className="user-data-label">Баланс</div>
        <div className="user-balance">
          {parseFloat(balance).toFixed(4)} ETH
        </div>
      </div>
      
      <div className="user-stats">
        <div className="user-stat">
          <div className="user-stat-label">Поинты</div>
          <div className="user-stat-value points">
            {userData.points}
          </div>
        </div>
        
        <div className="user-stat">
          <div className="user-stat-label">Страйк</div>
          <div className="user-stat-value strike">
            {userData.strike}
          </div>
        </div>
      </div>
    </div>
  );
}

