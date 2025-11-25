//! Module: Adapter Interface
//! But: Defines the standard interface for Kaspa wallet adapters.
//!
//! *Signed: kryon.kas*

/**
 * Represents the ready state of a wallet adapter.
 * Indicates whether the wallet is installed, detected, or loadable.
 */
export const WalletReadyState = {
    /**
     * User-installable wallets can typically be detected by scanning for an API
     * that they inject into the global context. This state indicates that
     * the wallet's API has not been detected.
     */
    NotDetected: 'NotDetected',
    /**
     * User-installable wallets can typically be detected by scanning for an API
     * that they inject into the global context. This state indicates that
     * the wallet's API has been detected but is not yet ready to be used.
     */
    Loadable: 'Loadable',
    /**
     * User-installable wallets can typically be detected by scanning for an API
     * that they inject into the global context. This state indicates that
     * the wallet's API has been detected and is ready to be used.
     */
    Installed: 'Installed',
} as const;

export type WalletReadyState = typeof WalletReadyState[keyof typeof WalletReadyState];

/**
 * Options for sending a Kaspa transaction.
 */
export interface SendTransactionOptions {
    /** Priority fee in SOMPI for faster transaction processing */
    priorityFee?: number;
    /** Optional payload data to include with the transaction */
    payload?: string;
}

/**
 * Event handlers for wallet adapter lifecycle events.
 */
export interface WalletAdapterEvents {
    /** Fired when the wallet successfully connects */
    connect: (publicKey: string) => void;
    /** Fired when the wallet disconnects */
    disconnect: () => void;
    /** Fired when the wallet's ready state changes */
    readyStateChange: (readyState: WalletReadyState) => void;
    /** Fired when an error occurs in the wallet adapter */
    error: (error: Error) => void;
}

/**
 * Standard interface that all wallet adapters must implement.
 * Provides a consistent API for interacting with different Kaspa wallets.
 */
export interface WalletAdapter {
    /** The name of the wallet (e.g., "KasWare", "Kastle") */
    readonly name: string;
    /** URL to the wallet's icon/logo */
    readonly icon: string;
    /** URL to the wallet's website */
    readonly url: string;
    /** Current ready state of the wallet */
    readonly readyState: WalletReadyState;
    /** Connected wallet's public key/address, or null if not connected */
    readonly publicKey: string | null;
    /** Whether the wallet is currently in the process of connecting */
    readonly connecting: boolean;
    /** Whether the wallet is currently connected */
    readonly connected: boolean;

    /**
     * Attempt to connect to the wallet.
     * @throws {WalletNotInstalledError} If the wallet is not installed
     * @throws {WalletConnectionError} If the connection fails
     */
    connect(): Promise<void>;

    /**
     * Disconnect from the wallet.
     */
    disconnect(): Promise<void>;

    /**
     * Sign a message with the connected wallet.
     * @param message - The message to sign
     * @returns The signature as a string
     * @throws {WalletNotConnectedError} If the wallet is not connected
     * @throws {WalletSignMessageError} If signing fails
     */
    signMessage(message: string): Promise<string>;

    /**
     * Send a transaction to a recipient.
     * @param to - The recipient's address
     * @param amount - The amount to send in SOMPI
     * @param options - Optional transaction parameters
     * @returns The transaction ID
     * @throws {WalletNotConnectedError} If the wallet is not connected
     * @throws {WalletSendTransactionError} If the transaction fails
     */
    sendTransaction(to: string, amount: number, options?: SendTransactionOptions): Promise<string>;

    /**
     * Register an event listener.
     * @param event - The event name
     * @param listener - The event handler function
     * @returns The adapter instance for chaining
     */
    on<E extends keyof WalletAdapterEvents>(event: E, listener: WalletAdapterEvents[E]): this;

    /**
     * Remove an event listener.
     * @param event - The event name
     * @param listener - The event handler function to remove
     * @returns The adapter instance for chaining
     */
    off<E extends keyof WalletAdapterEvents>(event: E, listener: WalletAdapterEvents[E]): this;

    /**
     * Emit an event to all registered listeners.
     * @param event - The event name
     * @param args - The event arguments
     * @returns True if the event had listeners, false otherwise
     */
    emit<E extends keyof WalletAdapterEvents>(event: E, ...args: Parameters<WalletAdapterEvents[E]>): boolean;
}


