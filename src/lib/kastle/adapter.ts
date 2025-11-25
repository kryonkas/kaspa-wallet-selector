//! Module: Kastle Adapter
//! But: Adapter implementation for the Kastle wallet.
//!
//! *Signed: kryon.kas*

import { BaseWalletAdapter } from '../core/base.adapter';
import { WalletReadyState, type SendTransactionOptions } from '../core/adapter.interface';
import {
    WalletNotConnectedError,
    WalletConnectionError,
    WalletNotInstalledError,
    WalletSignMessageError,
    WalletSendTransactionError
} from '../core/errors';

const POLLING_INTERVAL = 100; // ms
const POLLING_TIMEOUT = 5000; // ms

/**
 * Wallet adapter for Kastle browser extension.
 * See https://kastle.cc for wallet installation and documentation.
 */
export class KastleAdapter extends BaseWalletAdapter {
    readonly name = 'Kastle';
    readonly icon = 'https://kastle.cc/logo.png';
    readonly url = 'https://kastle.cc';

    private _pollingInterval: ReturnType<typeof setInterval> | null = null;

    constructor() {
        super();
        this._readyState = typeof window !== 'undefined' && !!window.kastle
            ? WalletReadyState.Installed
            : WalletReadyState.NotDetected;

        // Poll for wallet injection if not immediately available
        if (typeof window !== 'undefined' && this._readyState === WalletReadyState.NotDetected) {
            this.startPolling();
        }
    }

    /**
     * Start polling for wallet injection.
     * Stops automatically after timeout.
     */
    private startPolling(): void {
        let elapsed = 0;
        this._pollingInterval = setInterval(() => {
            if (window.kastle) {
                this.setReadyState(WalletReadyState.Installed);
                this.stopPolling();
            }

            elapsed += POLLING_INTERVAL;
            if (elapsed >= POLLING_TIMEOUT) {
                this.stopPolling();
            }
        }, POLLING_INTERVAL);
    }

    /**
     * Stop polling for wallet injection.
     */
    private stopPolling(): void {
        if (this._pollingInterval) {
            clearInterval(this._pollingInterval);
            this._pollingInterval = null;
        }
    }

    /**
     * Connect to Kastle wallet.
     * Prompts the user to connect if not already connected.
     * @throws {WalletNotInstalledError} If Kastle is not installed
     * @throws {WalletConnectionError} If connection fails or user rejects
     */
    async connect(): Promise<void> {
        if (this._readyState !== WalletReadyState.Installed) {
            throw new WalletNotInstalledError('Kastle is not installed. Please install it from https://kastle.cc');
        }

        try {
            this._connecting = true;

            // Check if already connected
            try {
                const account = await window.kastle!.getAccount();
                if (account) {
                    this.handleAccount(account);
                    return;
                }
            } catch {
                // Ignore error, proceed to connect
            }

            // Kastle requires explicit connect() call first
            const connected = await window.kastle!.connect();
            if (!connected) {
                throw new WalletConnectionError('User rejected connection');
            }

            const account = await window.kastle!.getAccount();
            if (account) {
                this.handleAccount(account);
            } else {
                throw new WalletConnectionError('No account found in Kastle');
            }
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to connect to Kastle';
            throw new WalletConnectionError(message);
        } finally {
            this._connecting = false;
        }
    }

    /**
     * Disconnect from Kastle wallet.
     * Clears the local connection state.
     */
    async disconnect(): Promise<void> {
        this.setWallet(null);
    }

    /**
     * Handle account data from Kastle wallet.
     * Kastle may return account as a string or object.
     * @param account - Account data from wallet
     */
    private handleAccount(account: string | { address: string }): void {
        const address = typeof account === 'string'
            ? account
            : (account as { address: string }).address;

        if (address) {
            this.setWallet(address);
        } else {
            throw new WalletConnectionError('Invalid account format from Kastle');
        }
    }

    /**
     * Sign a message using Kastle wallet.
     * @param message - The message to sign
     * @returns The signature string
     * @throws {WalletNotConnectedError} If wallet is not connected
     * @throws {WalletSignMessageError} If signing fails or user rejects
     */
    async signMessage(message: string): Promise<string> {
        if (!this.connected) throw new WalletNotConnectedError();

        try {
            return await window.kastle!.signMessage(message);
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to sign message';
            throw new WalletSignMessageError(message);
        }
    }

    /**
     * Send a Kaspa transaction using Kastle wallet.
     * @param to - Recipient address
     * @param amount - Amount to send in SOMPI
     * @param options - Optional transaction parameters (priority fee)
     * @returns Transaction ID
     * @throws {WalletNotConnectedError} If wallet is not connected
     * @throws {WalletSendTransactionError} If transaction fails or user rejects
     */
    async sendTransaction(to: string, amount: number, options?: SendTransactionOptions): Promise<string> {
        if (!this.connected) throw new WalletNotConnectedError();

        try {
            return await window.kastle!.sendKaspa(to, amount, options);
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to send transaction';
            throw new WalletSendTransactionError(message);
        }
    }
}

