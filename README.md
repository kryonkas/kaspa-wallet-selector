# Kaspa Wallet Selector

A modular wallet connection library for Kaspa applications.

## Features

- Adapter-based architecture for multiple wallets
- React hooks and context provider
- Optional UI components (or build your own)
- Full TypeScript support
- Lightweight and tree-shakeable

## Installation

```bash
npm install kaspa-wallet-selector
```

## Quick Start

### With UI Components

```tsx
import { WalletProvider } from 'kaspa-wallet-selector';
import { ConnectButton } from 'kaspa-wallet-selector/ui';
import { KasWareAdapter, KastleAdapter } from 'kaspa-wallet-selector';

function App() {
  const adapters = [
    new KasWareAdapter(),
    new KastleAdapter(),
  ];

  return (
    <WalletProvider adapters={adapters} autoConnect>
      <ConnectButton />
    </WalletProvider>
  );
}
```

### Custom UI

```tsx
import { WalletProvider, useWallet } from 'kaspa-wallet-selector';

function CustomButton() {
  const { wallets, select, connect, disconnect, connected } = useWallet();

  if (connected) {
    return <button onClick={disconnect}>Disconnect</button>;
  }

  return (
    <div>
      {wallets.map(wallet => (
        <button key={wallet.name} onClick={() => {
          select(wallet.name);
          connect();
        }}>
          Connect {wallet.name}
        </button>
      ))}
    </div>
  );
}
```

## API

### `useWallet()`

```typescript
const {
  wallets,      // Available wallet adapters
  wallet,       // Currently selected wallet
  publicKey,    // Connected address
  connected,    // Connection status
  connecting,   // Loading state
  select,       // Select wallet by name
  connect,      // Connect to selected wallet
  disconnect,   // Disconnect wallet
  signMessage,  // Sign a message
  sendTransaction // Send transaction
} = useWallet();
```

### UI Components

#### `<ConnectButton />`
Simple button that handles wallet connection.

```tsx
<ConnectButton className="my-class" style={{ margin: 10 }} />
```

#### `<WalletModal />`
Modal for wallet selection (used internally by ConnectButton).

```tsx
<WalletModal isOpen={open} onClose={() => setOpen(false)} />
```

## Supported Wallets

- **KasWare** - Browser extension
- **Kastle** - Browser extension

## Custom Adapters

Create your own wallet adapter:

```typescript
import { BaseWalletAdapter, WalletReadyState } from 'kaspa-wallet-selector';

class MyWalletAdapter extends BaseWalletAdapter {
  name = 'MyWallet';
  url = 'https://mywallet.example';
  icon = 'data:image/svg+xml;base64,...';

  get readyState() {
    return window.myWallet 
      ? WalletReadyState.Installed 
      : WalletReadyState.NotDetected;
  }

  async connect() { /* ... */ }
  async disconnect() { /* ... */ }
  async signMessage(message: string) { /* ... */ }
  async sendTransaction(to: string, amount: number) { /* ... */ }
}
```

## Development

```bash
npm install
npm run dev     # Start dev server
npm run build   # Build library
npm run lint    # Run linter
```

## License

MIT


