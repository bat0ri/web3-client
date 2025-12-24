import { ethers } from 'ethers';

/**
 * Получить провайдер MetaMask
 * @returns {ethers.BrowserProvider} провайдер MetaMask
 * @throws {Error} если MetaMask не установлен
 */
export function getMetaMaskProvider() {
  if (typeof window.ethereum !== 'undefined') {
    return new ethers.BrowserProvider(window.ethereum);
  } else {
    throw new Error('MetaMask не установлен!');
  }
}

/**
 * Получить провайдер Ganache (для разработки)
 * @returns {ethers.JsonRpcProvider} провайдер Ganache
 */
export function getGanacheProvider() {
  return new ethers.JsonRpcProvider('http://127.0.0.1:8545');
}

/**
 * Получить провайдер (приоритет MetaMask)
 * @returns {ethers.Provider} провайдер
 */
export function getProvider() {
  try {
    return getMetaMaskProvider();
  } catch {
    return getGanacheProvider();
  }
}

/**
 * Получить signer из провайдера
 * @param {ethers.Provider} provider - провайдер
 * @returns {Promise<ethers.Signer>} signer
 */
export async function getSigner(provider) {
  try {
    const signer = await provider.getSigner();
    return signer;
  } catch (error) {
    console.error('Error getting signer:', error);
    throw error;
  }
}

/**
 * Подключиться к кошельку
 * @returns {Promise<Object>} объект с данными подключения
 */
export async function connectWallet() {
  if (!window.ethereum) {
    throw new Error('Установите MetaMask!');
  }

  try {
    // Запрашиваем доступ к аккаунтам
    await window.ethereum.request({
      method: 'eth_requestAccounts'
    });

    const provider = getProvider();
    const signer = await getSigner(provider);
    const address = await signer.getAddress();
    const balance = await provider.getBalance(address);

    return {
      provider,
      signer,
      address,
      balance: ethers.formatEther(balance)
    };
  } catch (error) {
    console.error('Error connecting wallet:', error);
    throw error;
  }
}

/**
 * Получить баланс адреса
 * @param {string} address - адрес кошелька
 * @returns {Promise<string>} баланс в ETH
 */
export async function getBalance(address) {
  try {
    const provider = getProvider();
    const balance = await provider.getBalance(address);
    return ethers.formatEther(balance);
  } catch (error) {
    console.error('Error getting balance:', error);
    throw error;
  }
}

