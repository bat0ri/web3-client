import React, { useState } from 'react';
import { connectWallet, getBalance } from './services/walletService';
import { 
  getUserData, 
  claimDailyBonus,
  buySubscription
} from './services/contractService';
import WalletConnection from './components/WalletConnection';
import UserData from './components/UserData';
import ActionButtons from './components/ActionButtons';
import UserSearch from './components/UserSearch';
import './App.css';

function App() {
  const [signer, setSigner] = useState(null);
  const [balance, setBalance] = useState(null);
  const [address, setAddress] = useState('');
  const [userData, setUserData] = useState({
    points: '0',
    strike: '0'
  });
  const [loading, setLoading] = useState(false);
  const [claimLoading, setClaimLoading] = useState(false);
  const [subscriptionLoading, setSubscriptionLoading] = useState(false);

  const handleConnectWallet = async () => {
    if (!window.ethereum) {
      alert('Установите MetaMask!');
      return;
    }

    setLoading(true);
    try {
      const connection = await connectWallet();
      
      // Пытаемся получить данные пользователя, но не блокируем подключение при ошибке
      try {
        const data = await getUserData();
        setUserData(data);
      } catch (dataError) {
        console.error('Error getting user data:', dataError);
        // Устанавливаем значения по умолчанию, если не удалось получить данные
        setUserData({ points: '0', strike: '0' });
        alert('Предупреждение: ' + dataError.message);
      }
      
      setSigner(connection.signer);
      setAddress(connection.address);
      setBalance(connection.balance);
    } catch (error) {
      console.error('Error connecting wallet:', error);
      alert('Ошибка подключения кошелька: ' + error.message);
    }
    setLoading(false);
  };

  const updateUserData = async () => {
    if (!signer) return;
    
    try {
      const data = await getUserData();
      setUserData(data);
      
      // Обновляем баланс
      const newBalance = await getBalance(address);
      setBalance(newBalance);
    } catch (error) {
      console.error('Error updating user data:', error);
      alert('Ошибка обновления данных');
    }
  };

  const handleClaimDailyBonus = async () => {
    if (!signer) return;
    
    setClaimLoading(true);
    try {
      const txHash = await claimDailyBonus();
      alert(`Бонус получен! Транзакция: ${txHash}`);
      
      // Обновляем данные пользователя
      await updateUserData();
    } catch (error) {
      console.error('Error claiming bonus:', error);
      alert(`Ошибка: ${error.message}`);
    }
    setClaimLoading(false);
  };

  const handleBuySubscription = async () => {
    if (!signer) return;
    
    const confirmed = window.confirm('Подписка стоит 0.1 ETH. Продолжить?');
    if (!confirmed) return;
    
    setSubscriptionLoading(true);
    try {
      const txHash = await buySubscription();
      alert(`Подписка куплена! Транзакция: ${txHash}`);
      
      // Обновляем данные пользователя
      await updateUserData();
    } catch (error) {
      console.error('Error buying subscription:', error);
      alert(`Ошибка: ${error.message}`);
    }
    setSubscriptionLoading(false);
  };

  const disconnectWallet = () => {
    setSigner(null);
    setBalance(null);
    setAddress('');
    setUserData({ points: '0', strike: '0' });
  };

  return (
    <div className="app">
      <div className="app-header">
        <h1 className="app-title">Daily Bonus App</h1>
      </div>
      
      <div className="app-content">
        {!signer ? (
          <WalletConnection 
            onConnect={handleConnectWallet}
            loading={loading}
          />
        ) : (
          <>
            <UserData 
              address={address}
              balance={balance}
              userData={userData}
            />
            
            <ActionButtons 
              onClaimDailyBonus={handleClaimDailyBonus}
              onUpdateUserData={updateUserData}
              onBuySubscription={handleBuySubscription}
              claimLoading={claimLoading}
              subscriptionLoading={subscriptionLoading}
            />
            
            <UserSearch />
            
            <button 
              className="btn-disconnect"
              onClick={disconnectWallet}
            >
              Отключить
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default App;