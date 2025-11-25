//! Module: KasWare Adapter
//! But: Adapter implementation for the KasWare wallet.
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

/**
 * Wallet adapter for KasWare browser extension.
 * See https://kasware.xyz for wallet installation and documentation.
 */
export class KasWareAdapter extends BaseWalletAdapter {
    readonly name = 'KasWare';
    readonly icon = 'https://kasware.xyz/logo.svg';
    readonly url = 'https://kasware.xyz';

    constructor() {
        super();
        this._readyState = typeof window !== 'undefined' && !!window.kasware
            ? WalletReadyState.Installed
            : WalletReadyState.NotDetected;

        // Listen for wallet injection if not immediately available
        if (typeof window !== 'undefined' && !window.kasware) {
            window.addEventListener('kasware#initialized', () => {
                this.setReadyState(WalletReadyState.Installed);
            }, { once: true });
        }
    }

    /**
     * Connect to KasWare wallet.
     * Prompts the user to connect if not already connected.
     * @throws {WalletNotInstalledError} If KasWare is not installed
     * @throws {WalletConnectionError} If connection fails or user rejects
     */
    async connect(): Promise<void> {
        if (this._readyState !== WalletReadyState.Installed) {
            throw new WalletNotInstalledError('KasWare is not installed. Please install it from https://kasware.xyz');
        }

        try {
            this._connecting = true;

            // Check if already connected
            try {
                const accounts = await window.kasware!.getAccounts();
                if (accounts && accounts.length > 0) {
                    this.setWallet(accounts[0]);
                    return;
                }
            } catch {
                // Ignore error, proceed to request accounts
            }

            // Request account access
            const accounts = await window.kasware!.requestAccounts();
            if (accounts && accounts.length > 0) {
                this.setWallet(accounts[0]);
            } else {
                throw new WalletConnectionError('No accounts found in KasWare');
            }
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to connect to KasWare';
            throw new WalletConnectionError(message);
        } finally {
            this._connecting = false;
        }
    }

    /**
     * Disconnect from KasWare wallet.
     * Clears the local connection state.
     */
    async disconnect(): Promise<void> {
        this.setWallet(null);
    }

    /**
     * Sign a message using KasWare wallet.
     * @param message - The message to sign
     * @returns The signature string
     * @throws {WalletNotConnectedError} If wallet is not connected
     * @throws {WalletSignMessageError} If signing fails or user rejects
     */
    async signMessage(message: string): Promise<string> {
        if (!this.connected) throw new WalletNotConnectedError();

        try {
            return await window.kasware!.signMessage(message);
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to sign message';
            throw new WalletSignMessageError(message);
        }
    }

    /**
     * Send a Kaspa transaction using KasWare wallet.
     * @param to - Recipient address
     * @param amount - Amount to send in SOMPI
     * @param options - Optional transaction parameters (priority fee, payload)
     * @returns Transaction ID
     * @throws {WalletNotConnectedError} If wallet is not connected
     * @throws {WalletSendTransactionError} If transaction fails or user rejects
     */
    async sendTransaction(to: string, amount: number, options?: SendTransactionOptions): Promise<string> {
        if (!this.connected) throw new WalletNotConnectedError();

        try {
            return await window.kasware!.sendKaspa(to, amount, options);
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to send transaction';
            throw new WalletSendTransactionError(message);
        }
    }
}

