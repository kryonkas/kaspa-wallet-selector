import { useMemo, useState } from 'react';
import { WalletProvider, useWallet } from './lib/react/WalletProvider';
import { KasWareAdapter } from './lib/kasware/adapter';
import { KastleAdapter } from './lib/kastle/adapter';
import { ConnectButton } from './lib/ui';
import './App.css';

const DemoContent = () => {
  const { connected, publicKey, signMessage, sendTransaction } = useWallet();
  const [signature, setSignature] = useState('');
  const [txId, setTxId] = useState('');

  const handleSign = async () => {
    setSignature('');
    try {
      const sig = await signMessage("Hello, World!");
      setSignature(sig);
    } catch (e: any) {
      console.error('Sign error:', e);
    }
  };

  const handleSend = async () => {
    setTxId('');
    try {
      // Sending 0.2 KAS to self as a test
      if (!publicKey) return;
      const tx = await sendTransaction(publicKey, 20000000); // 0.2 KAS = 20,000,000 SOMPI
      setTxId(tx);
    } catch (e: any) {
      console.error('Send error:', e);
    }
  };

  return (
    <div className="card">
      <h2>Wallet Status</h2>
      <p>Connected: {connected ? 'Yes' : 'No'}</p>
      <p>Address: {publicKey || 'Not connected'}</p>

      {connected && (
        <div className="actions">
          <button onClick={handleSign}>Sign "Hello, World!"</button>
          <button onClick={handleSend}>Send 0.2 KAS (Self)</button>
        </div>
      )}

      {signature && (
        <div className="result">
          <h3>Signature:</h3>
          <pre>{signature}</pre>
        </div>
      )}

      {txId && (
        <div className="result">
          <h3>Transaction ID:</h3>
          <pre>{txId}</pre>
        </div>
      )}
    </div>
  );
};

function App() {
  const adapters = useMemo(() => [
    new KasWareAdapter(),
    new KastleAdapter(),
  ], []);

  return (
    <WalletProvider adapters={adapters} autoConnect={true} onError={(e) => console.error("Wallet error:", e)}>
      <div className="App">
        <header className="App-header">
          <h1>Kaspa Wallet Selector</h1>
          <p className="subtitle">Minimalist UI Demo</p>
          <ConnectButton />
        </header>
        <main>
          <DemoContent />
        </main>
      </div>
    </WalletProvider>
  );
}

export default App;
