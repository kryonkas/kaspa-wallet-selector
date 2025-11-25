/**
 * Type definitions for Kaspa wallet browser extensions.
 * Defines the APIs injected into the window object by wallet extensions.
 */

/**
 * KasWare wallet API interface.
 * Injected as `window.kasware` when the extension is installed.
 */
export interface KasWare {
    /** Request access to user's wallet accounts */
    requestAccounts(): Promise<string[]>;
    /** Get currently connected accounts */
    getAccounts(): Promise<string[]>;
    /** Sign a message with the wallet's private key */
    signMessage(message: string, type?: 'ecdsa' | 'schnorr'): Promise<string>;
    /** Send Kaspa to a recipient */
    sendKaspa(to: string, amount: number, options?: { priorityFee?: number; payload?: string }): Promise<string>;
    /** Register an event listener */
    on(event: string, handler: (...args: unknown[]) => void): void;
    /** Remove an event listener */
    removeListener(event: string, handler: (...args: unknown[]) => void): void;
}

/**
 * Kastle wallet API interface.
 * Injected as `window.kastle` when the extension is installed.
 */
export interface Kastle {
    /** Connect to the wallet with optional network ID */
    connect(networkId?: string): Promise<boolean>;
    /** Get the currently connected account */
    getAccount(): Promise<string | { address: string }>;
    /** Sign a message with the wallet's private key */
    signMessage(message: string, type?: string): Promise<string>;
    /** Send Kaspa to a recipient */
    sendKaspa(to: string, amount: number, options?: { priorityFee?: number }): Promise<string>;
}

/**
 * Global window interface extensions.
 * Wallets inject their APIs into the window object.
 */
declare global {
    interface Window {
        /** KasWare wallet API, available when extension is installed */
        kasware?: KasWare;
        /** Kastle wallet API, available when extension is installed */
        kastle?: Kastle;
    }
}

export { };

