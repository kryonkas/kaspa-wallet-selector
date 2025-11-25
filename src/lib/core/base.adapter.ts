//! Module: Base Adapter
//! But: Abstract base class for wallet adapters, handling events and state.
//!
//! *Signed: kryon.kas*

import { type WalletAdapter, type WalletAdapterEvents, WalletReadyState } from './adapter.interface';

/**
 * Abstract base class for wallet adapters.
 * Implements common functionality for event handling and state management.
 * Wallet-specific implementations should extend this class.
 */
export abstract class BaseWalletAdapter implements WalletAdapter {
    abstract readonly name: string;
    abstract readonly icon: string;
    abstract readonly url: string;

    protected _publicKey: string | null = null;
    protected _readyState: WalletReadyState = WalletReadyState.NotDetected;
    protected _connecting: boolean = false;

    private _listeners: Map<string, Set<(...args: unknown[]) => void>> = new Map();

    // --- Getters ---

    get publicKey(): string | null {
        return this._publicKey;
    }

    get readyState(): WalletReadyState {
        return this._readyState;
    }

    get connecting(): boolean {
        return this._connecting;
    }

    get connected(): boolean {
        return !!this._publicKey;
    }

    // --- Abstract Methods ---

    /**
     * Connect to the wallet.
     * Must be implemented by wallet-specific adapters.
     */
    abstract connect(): Promise<void>;

    /**
     * Disconnect from the wallet.
     * Must be implemented by wallet-specific adapters.
     */
    abstract disconnect(): Promise<void>;

    /**
     * Sign a message with the wallet.
     * Must be implemented by wallet-specific adapters.
     */
    abstract signMessage(message: string): Promise<string>;

    /**
     * Send a transaction.
     * Must be implemented by wallet-specific adapters.
     */
    abstract sendTransaction(to: string, amount: number, options?: unknown): Promise<string>;

    // --- Protected Methods ---

    /**
     * Update the wallet's ready state and emit a change event if it changed.
     * @param readyState - The new ready state
     */
    protected setReadyState(readyState: WalletReadyState): void {
        if (this._readyState === readyState) return;
        this._readyState = readyState;
        this.emit('readyStateChange', readyState);
    }

    /**
     * Update the wallet's public key and emit connection/disconnection events.
     * @param publicKey - The new public key, or null to disconnect
     */
    protected setWallet(publicKey: string | null): void {
        if (this._publicKey === publicKey) return;
        this._publicKey = publicKey;

        if (publicKey) {
            this.emit('connect', publicKey);
        } else {
            this.emit('disconnect');
        }
    }

    // --- Event Management ---

    /**
     * Register an event listener.
     * @param event - The event name
     * @param listener - The callback function
     * @returns This adapter instance for chaining
     */
    on<E extends keyof WalletAdapterEvents>(
        event: E,
        listener: WalletAdapterEvents[E]
    ): this {
        if (!this._listeners.has(event)) {
            this._listeners.set(event, new Set());
        }
        this._listeners.get(event)!.add(listener as (...args: unknown[]) => void);
        return this;
    }

    /**
     * Remove an event listener.
     * @param event - The event name
     * @param listener - The callback function to remove
     * @returns This adapter instance for chaining
     */
    off<E extends keyof WalletAdapterEvents>(
        event: E,
        listener: WalletAdapterEvents[E]
    ): this {
        if (!this._listeners.has(event)) return this;
        this._listeners.get(event)!.delete(listener as (...args: unknown[]) => void);
        return this;
    }

    /**
     * Emit an event to all registered listeners.
     * Catches and logs any errors thrown by listeners.
     * @param event - The event name
     * @param args - Arguments to pass to the listeners
     * @returns True if the event had listeners, false otherwise
     */
    emit<E extends keyof WalletAdapterEvents>(
        event: E,
        ...args: Parameters<WalletAdapterEvents[E]>
    ): boolean {
        if (!this._listeners.has(event)) return false;
        const listeners = this._listeners.get(event)!;
        listeners.forEach(listener => {
            try {
                listener(...args);
            } catch (error) {
                console.error(`Error in ${event} listener:`, error);
            }
        });
        return true;
    }
}

