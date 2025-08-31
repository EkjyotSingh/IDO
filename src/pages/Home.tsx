import ConnectWallet from '../components/ConnectWallet';
import TokenCard from '../components/TokenCard';

export default function Home() {
  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
        <h1 style={{ margin: 0 }}>🚀 IDO Launchpad (BSC Testnet)</h1>
        <ConnectWallet />
      </div>

      <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap' }}>
        <TokenCard />
      </div>
    </div>
  );
}
