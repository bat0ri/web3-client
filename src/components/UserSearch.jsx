import React, { useState } from 'react';
import { getUserAccount, isSubscribed } from '../services/contractService';
import './UserSearch.css';

export default function UserSearch() {
  const [searchAddress, setSearchAddress] = useState('');
  const [userAccount, setUserAccount] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isSubscribedStatus, setIsSubscribedStatus] = useState(null);

  const checkSubscription = async () => {
    try {
      const subscribed = await isSubscribed();
      setIsSubscribedStatus(subscribed);
      if (!subscribed) {
        setError('У вас нет активной подписки. Купите подписку для просмотра данных других пользователей.');
      }
    } catch (err) {
      console.error('Error checking subscription:', err);
      setIsSubscribedStatus(false);
    }
  };

  const handleSearch = async () => {
    if (!searchAddress || !searchAddress.trim()) {
      setError('Введите адрес пользователя');
      return;
    }

    // Проверяем формат адреса
    if (!/^0x[a-fA-F0-9]{40}$/.test(searchAddress.trim())) {
      setError('Неверный формат адреса. Адрес должен начинаться с 0x и содержать 40 символов.');
      return;
    }

    setLoading(true);
    setError('');
    setUserAccount(null);

    try {
      // Проверяем подписку перед поиском
      const subscribed = await isSubscribed();
      setIsSubscribedStatus(subscribed);

      if (!subscribed) {
        setError('У вас нет активной подписки. Купите подписку для просмотра данных других пользователей.');
        setLoading(false);
        return;
      }

      const account = await getUserAccount(searchAddress.trim());
      setUserAccount(account);
    } catch (err) {
      console.error('Error searching user:', err);
      setError(err.message || 'Ошибка при получении данных пользователя');
    }
    setLoading(false);
  };

  const formatTimestamp = (timestamp) => {
    const ts = BigInt(timestamp);
    if (ts === 0n) return 'Никогда';
    const date = new Date(Number(ts) * 1000);
    return date.toLocaleString('ru-RU');
  };

  return (
    <div className="user-search">
      <h2 className="user-search-title">Поиск пользователя</h2>
      <p className="user-search-description">
        Для просмотра данных других пользователей требуется активная подписка (0.1 ETH)
      </p>

      <div className="subscription-check">
        <button 
          className="btn-check-subscription"
          onClick={checkSubscription}
        >
          Проверить статус подписки
        </button>
        {isSubscribedStatus !== null && (
          <div className={`subscription-status ${isSubscribedStatus ? 'active' : 'inactive'}`}>
            {isSubscribedStatus ? '✓ У вас есть активная подписка' : '✗ У вас нет активной подписки'}
          </div>
        )}
      </div>

      <div className="search-form">
        <input
          type="text"
          className="search-input"
          value={searchAddress}
          onChange={(e) => setSearchAddress(e.target.value)}
          placeholder="Введите адрес пользователя (0x...)"
          onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
        />
        <button 
          className="btn-search"
          onClick={handleSearch}
          disabled={loading}
        >
          {loading ? 'Поиск...' : 'Найти'}
        </button>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {userAccount && (
        <div className="user-account-card">
          <h3 className="user-account-title">Данные пользователя</h3>
          <div>
            <div className="user-account-item-label">Адрес</div>
            <code className="user-account-address">{searchAddress.trim()}</code>
          </div>
          <div className="user-account-data">
            <div className="user-account-item">
              <div className="user-account-item-label">Поинты</div>
              <div className="user-account-item-value">{userAccount.points}</div>
            </div>
            <div className="user-account-item">
              <div className="user-account-item-label">Страйк</div>
              <div className="user-account-item-value">{userAccount.strike}</div>
            </div>
            <div className="user-account-item">
              <div className="user-account-item-label">Последний клейм</div>
              <div className="user-account-item-value">{formatTimestamp(userAccount.lastClaim)}</div>
            </div>
            <div className="user-account-item">
              <div className="user-account-item-label">Подписка истекает</div>
              <div className="user-account-item-value">{formatTimestamp(userAccount.expSubscribtionTime)}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

