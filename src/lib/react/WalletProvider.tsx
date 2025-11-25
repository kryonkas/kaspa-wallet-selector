//! Module: Wallet Provider
//! But: React Context Provider for managing wallet state.
//!
//! *Signed: kryon.kas*

import React, { createContext, useContext, useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { type WalletAdapter, WalletReadyState, type SendTransactionOptions } from '../core/adapter.interface';
import { WalletNotConnectedError } from '../core/errors';

/**
 * Context state provided by WalletProvider.
 * Contains wallet information and methods for wallet operations.
 */
export interface WalletContextState {
    /** All available wallet adapters */
    wallets: WalletAdapter[];
    /** Currently selected wallet adapter, or null if none selected */
    wallet: WalletAdapter | null;
    /** Public key/address of connected wallet, or null if not connected */
    publicKey: string | null;
    /** Whether a wallet is currently connected */
    connected: boolean;
    /** Whether a connection attempt is in progress */
    connecting: boolean;

    /** Select a wallet by name */
    select(walletName: string): void;
    /** Connect to the selected wallet */
    connect(): Promise<void>;
    /** Disconnect from the current wallet */
    disconnect(): Promise<void>;
    /** Sign a message with the connected wallet */
    signMessage(message: string): Promise<string>;
    /** Send a transaction with the connected wallet */
    sendTransaction(to: string, amount: number, options?: SendTransactionOptions): Promise<string>;
}

/**
 * Props for the WalletProvider component.
 */
export interface WalletProviderProps {
    /** Array of wallet adapters to make available */
    adapters: WalletAdapter[];
    /** Child components that will have access to wallet context */
    children: React.ReactNode;
    /** Whether to automatically connect to previously selected wallet */
    autoConnect?: boolean;
    /** Callback for handling wallet errors */
    onError?: (error: Error) => void;
}

const WalletContext = createContext<WalletContextState>({} as WalletContextState);

/**
 * Hook to access wallet context.
 * Must be used within a WalletProvider component.
 * 
 * @returns Wallet context state and methods
 * @throws Error if used outside of WalletProvider
 * 
 * @example
 * ```tsx
 * function MyComponent() {
 *   const { connect, disconnect, connected, publicKey } = useWallet();
 *   return <button onClick={connected ? disconnect : connect}>
 *     {connected ? publicKey : 'Connect'}
 *   </button>;
 * }
 * ```
 */
export const useWallet = (): WalletContextState => useContext(WalletContext);

/**
 * Provider component that manages wallet state and provides wallet context.
 * Wraps your app to enable wallet functionality throughout the component tree.
 * 
 * @example
 * ```tsx
 * <WalletProvider adapters={[new KasWareAdapter(), new KastleAdapter()]} autoConnect>
 *   <App />
 * </WalletProvider>
 * ```
 */
export const WalletProvider: React.FC<WalletProviderProps> = ({
    adapters,
    children,
    autoConnect = false,
    onError
}) => {

    // State
    const [wallet, setWallet] = useState<WalletAdapter | null>(null);
    const [publicKey, setPublicKey] = useState<string | null>(null);
    const [connected, setConnected] = useState(false);
    const [connecting, setConnecting] = useState(false);

    // Use ref to prevent auto-connect loops
    const shouldAutoConnect = useRef(autoConnect);

    // Initialize: restore previously selected wallet from localStorage
    useEffect(() => {
        const savedName = typeof window !== 'undefined' ? localStorage.getItem('kaspaWalletName') : null;
        if (savedName) {
            const found = adapters.find(a => a.name === savedName);
            if (found) {
                setWallet(found);
            }
        }
        shouldAutoConnect.current = autoConnect;
    }, [adapters, autoConnect]);

    // Setup event listeners and auto-connect
    useEffect(() => {
        if (!wallet) {
            setPublicKey(null);
            setConnected(false);
            setConnecting(false);
            return;
        }

        const handleConnect = (key: string): void => {
            setConnected(true);
            setPublicKey(key);
            setConnecting(false);
        };

        const handleDisconnect = (): void => {
            setConnected(false);
            setPublicKey(null);
            setConnecting(false);
        };

        const handleReadyStateChange = (): void => {
            // Trigger re-render if needed
        };

        const handleError = (error: Error): void => {
            if (onError) onError(error);
            setConnecting(false);
        };

        wallet.on('connect', handleConnect);
        wallet.on('disconnect', handleDisconnect);
        wallet.on('readyStateChange', handleReadyStateChange);
        wallet.on('error', handleError);

        // Sync initial state and auto-connect if needed
        if (wallet.connected && wallet.publicKey) {
            handleConnect(wallet.publicKey);
        } else if (shouldAutoConnect.current && wallet.readyState === WalletReadyState.Installed) {
            setConnecting(true);
            wallet.connect().catch((error) => {
                setConnecting(false);
                if (onError) onError(error);
            });
        }

        return () => {
            wallet.off('connect', handleConnect);
            wallet.off('disconnect', handleDisconnect);
            wallet.off('readyStateChange', handleReadyStateChange);
            wallet.off('error', handleError);
        };
    }, [wallet, onError]);

    // Wallet actions

    const select = useCallback((name: string): void => {
        const found = adapters.find(a => a.name === name);
        if (found) {
            setWallet(found);
            localStorage.setItem('kaspaWalletName', name);
            shouldAutoConnect.current = true; // Enable auto-connect for selection
        }
    }, [adapters]);

    const connect = useCallback(async (): Promise<void> => {
        if (!wallet || connected || connecting) return;

        setConnecting(true);
        try {
            await wallet.connect();
        } catch (error) {
            setConnecting(false);
            if (onError) onError(error as Error);
            throw error;
        }
    }, [wallet, connected, connecting, onError]);

    const disconnect = useCallback(async (): Promise<void> => {
        if (!wallet) return;

        shouldAutoConnect.current = false; // Disable auto-connect
        localStorage.removeItem('kaspaWalletName');

        try {
            await wallet.disconnect();
        } catch (error) {
            if (onError) onError(error as Error);
        }

        // Force state clear immediately
        setWallet(null);
        setConnected(false);
        setPublicKey(null);
    }, [wallet, onError]);

    const signMessage = useCallback(async (message: string): Promise<string> => {
        if (!wallet || !connected) throw new WalletNotConnectedError();
        try {
            return await wallet.signMessage(message);
        } catch (error) {
            if (onError) onError(error as Error);
            throw error;
        }
    }, [wallet, connected, onError]);

    const sendTransaction = useCallback(async (to: string, amount: number, options?: SendTransactionOptions): Promise<string> => {
        if (!wallet || !connected) throw new WalletNotConnectedError();
        try {
            return await wallet.sendTransaction(to, amount, options);
        } catch (error) {
            if (onError) onError(error as Error);
            throw error;
        }
    }, [wallet, connected, onError]);

    const value = useMemo(() => ({
        wallets: adapters,
        wallet,
        publicKey,
        connected,
        connecting,
        select,
        connect,
        disconnect,
        signMessage,
        sendTransaction
    }), [adapters, wallet, publicKey, connected, connecting, select, connect, disconnect, signMessage, sendTransaction]);

    return (
        <WalletContext.Provider value={value}>
            {children}
        </WalletContext.Provider>
    );
};
