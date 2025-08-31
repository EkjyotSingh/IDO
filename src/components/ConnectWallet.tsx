import React, { useEffect } from 'react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useAccount, useChainId } from 'wagmi';
import { useAppDispatch } from '../app/hooks';
import { setWallet, clearWallet } from '../features/wallet/walletSlice';

export default function ConnectWallet() {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (isConnected && address) {
      dispatch(setWallet({ address, chainId: chainId }));
    } else {
      dispatch(clearWallet());
    }
  }, [isConnected, address, chainId, dispatch]);

  return (
    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
      <ConnectButton />
    </div>
  );
}
