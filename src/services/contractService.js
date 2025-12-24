import { ethers } from 'ethers';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '../config/contract';
import { getProvider, getSigner } from './walletService';

/**
 * Получить экземпляр контракта
 * @param {ethers.Provider|ethers.Signer} providerOrSigner - провайдер или signer
 * @returns {ethers.Contract} экземпляр контракта
 */
export function getContract(providerOrSigner) {
  return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, providerOrSigner);
}

/**
 * Купить подписку (payable) - стоимость 0.1 ETH
 * @returns {Promise<string>} хеш транзакции
 */
export async function buySubscription() {
  try {
    const provider = getProvider();
    const signer = await getSigner(provider);
    const contract = getContract(signer);
    
    // Подписка стоит ровно 0.1 ETH
    const tx = await contract.buySubscription({
      value: ethers.parseEther('0.1')
    });
    await tx.wait();
    
    return tx.hash;
  } catch (error) {
    console.error('Error buying subscription:', error);
    throw error;
  }
}

/**
 * Проверить, есть ли у текущего пользователя активная подписка
 * @returns {Promise<boolean>} true если подписка активна
 */
export async function isSubscribed() {
  try {
    const provider = getProvider();
    const signer = await getSigner(provider);
    const address = await signer.getAddress();
    
    // Получаем данные текущего пользователя
    const account = await getUserAccount(address);
    const expTime = BigInt(account.expSubscribtionTime);
    const currentTime = BigInt(Math.floor(Date.now() / 1000));
    
    return expTime >= currentTime;
  } catch (error) {
    console.error('Error checking subscription:', error);
    return false;
  }
}

/**
 * Получить ежедневный бонус
 * @returns {Promise<string>} хеш транзакции
 */
export async function claimDailyBonus() {
  try {
    const provider = getProvider();
    const signer = await getSigner(provider);
    const contract = getContract(signer);
    
    const tx = await contract.claimDailyBonus();
    await tx.wait();
    
    return tx.hash;
  } catch (error) {
    console.error('Error claiming daily bonus:', error);
    throw error;
  }
}

/**
 * Получить мои поинты
 * @returns {Promise<string>} количество поинтов в виде строки
 */
export async function myPoints() {
  try {
    const provider = getProvider();
    const signer = await getSigner(provider);
    const contract = getContract(signer);
    
    // Проверяем, что контракт существует
    const code = await provider.getCode(CONTRACT_ADDRESS);
    if (code === '0x') {
      throw new Error('Контракт не найден по адресу ' + CONTRACT_ADDRESS);
    }
    
    const points = await contract.myPoints();
    return points.toString();
  } catch (error) {
    console.error('Error getting points:', error);
    throw error;
  }
}

/**
 * Получить мой страйк
 * @returns {Promise<string>} количество страйков в виде строки
 */
export async function myStrike() {
  try {
    const provider = getProvider();
    const signer = await getSigner(provider);
    const contract = getContract(signer);
    
    // Проверяем, что контракт существует
    const code = await provider.getCode(CONTRACT_ADDRESS);
    if (code === '0x') {
      throw new Error('Контракт не найден по адресу ' + CONTRACT_ADDRESS);
    }
    
    const strike = await contract.myStrike();
    return strike.toString();
  } catch (error) {
    console.error('Error getting strike:', error);
    throw error;
  }
}

/**
 * Получить аккаунт пользователя по адресу (требует активной подписки)
 * @param {string} address - адрес пользователя
 * @returns {Promise<Object>} объект с данными аккаунта
 */
export async function getUserAccount(address) {
  try {
    const provider = getProvider();
    
    // Проверяем, что контракт существует
    const code = await provider.getCode(CONTRACT_ADDRESS);
    if (code === '0x') {
      throw new Error('Контракт не найден по адресу ' + CONTRACT_ADDRESS);
    }
    
    // Для getUserAccount нужен signer, так как требуется подписка
    const signer = await getSigner(provider);
    const contract = getContract(signer);
    const account = await contract.getUserAccount(address);
    
    return {
      points: account.points.toString(),
      lastClaim: account.lastClaim.toString(),
      strike: account.strike.toString(),
      expSubscribtionTime: account.expSubscribtionTime.toString()
    };
  } catch (error) {
    console.error('Error getting user account:', error);
    // Если ошибка связана с отсутствием подписки
    if (error.message && error.message.includes('onlySubscriber')) {
      throw new Error('Для просмотра данных других пользователей требуется активная подписка');
    }
    throw error;
  }
}

/**
 * Получить данные текущего пользователя (мои данные)
 * @returns {Promise<Object>} объект с данными пользователя
 */
export async function getUserData() {
  try {
    const provider = getProvider();
    
    // Проверяем, что контракт существует
    const code = await provider.getCode(CONTRACT_ADDRESS);
    if (code === '0x') {
      throw new Error('Контракт не найден по адресу ' + CONTRACT_ADDRESS + '. Убедитесь, что контракт развернут в текущей сети.');
    }
    
    const signer = await getSigner(provider);
    const contract = getContract(signer);
    
    const [points, strike] = await Promise.all([
      contract.myPoints(),
      contract.myStrike()
    ]);
    
    return {
      points: points.toString(),
      strike: strike.toString()
    };
  } catch (error) {
    console.error('Error getting user data:', error);
    throw error;
  }
}

