import React from 'react';
import './ActionButtons.css';

export default function ActionButtons({ 
  onClaimDailyBonus, 
  onUpdateUserData,
  onBuySubscription,
  claimLoading,
  subscriptionLoading
}) {
  return (
    <div className="action-buttons">
      <button 
        className="btn-action btn-claim"
        onClick={onClaimDailyBonus}
        disabled={claimLoading || subscriptionLoading}
      >
        {claimLoading ? 'Получение...' : 'Получить Daily Bonus'}
      </button>
      
      <button 
        className="btn-action btn-update"
        onClick={onUpdateUserData}
        disabled={claimLoading || subscriptionLoading}
      >
        Обновить данные
      </button>
      
      <button 
        className="btn-action btn-subscribe"
        onClick={onBuySubscription}
        disabled={claimLoading || subscriptionLoading}
      >
        {subscriptionLoading ? 'Покупка...' : 'Купить подписку'}
      </button>
    </div>
  );
}

