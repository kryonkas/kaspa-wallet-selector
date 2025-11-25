//! Module: Errors
//! But: Standard error classes for wallet interactions.
//!
//! *Signed: kryon.kas*

/**
 * Base error class for all wallet-related errors.
 * Extends the standard Error class with additional context.
 */
export class WalletError extends Error {
    /** Error code for programmatic error handling */
    readonly code: string;

    constructor(message: string = 'Wallet error occurred', code: string = 'WALLET_ERROR') {
        super(message);
        this.name = 'WalletError';
        this.code = code;
    }
}

/**
 * Thrown when attempting an operation that requires wallet connection
 * but the wallet is not currently connected.
 */
export class WalletNotConnectedError extends WalletError {
    constructor() {
        super('Wallet not connected', 'WALLET_NOT_CONNECTED');
        this.name = 'WalletNotConnectedError';
    }
}

/**
 * Thrown when the wallet unexpectedly disconnects during an operation.
 */
export class WalletDisconnectedError extends WalletError {
    constructor(message: string = 'Wallet disconnected') {
        super(message, 'WALLET_DISCONNECTED');
        this.name = 'WalletDisconnectedError';
    }
}

/**
 * Thrown when a wallet connection attempt fails.
 * This can occur due to user rejection, network issues, or wallet errors.
 */
export class WalletConnectionError extends WalletError {
    constructor(message: string = 'Wallet connection failed') {
        super(message, 'WALLET_CONNECTION_FAILED');
        this.name = 'WalletConnectionError';
    }
}

/**
 * Thrown when there's an issue retrieving or validating the wallet's public key.
 */
export class WalletPublicKeyError extends WalletError {
    constructor(message: string = 'Failed to retrieve public key') {
        super(message, 'WALLET_PUBLIC_KEY_ERROR');
        this.name = 'WalletPublicKeyError';
    }
}

/**
 * Thrown when message signing fails.
 * This can occur due to user rejection or wallet errors.
 */
export class WalletSignMessageError extends WalletError {
    constructor(message: string = 'Failed to sign message') {
        super(message, 'WALLET_SIGN_MESSAGE_ERROR');
        this.name = 'WalletSignMessageError';
    }
}

/**
 * Thrown when a transaction send operation fails.
 * This can occur due to insufficient funds, user rejection, or network issues.
 */
export class WalletSendTransactionError extends WalletError {
    constructor(message: string = 'Failed to send transaction') {
        super(message, 'WALLET_SEND_TRANSACTION_ERROR');
        this.name = 'WalletSendTransactionError';
    }
}

/**
 * Thrown when a wallet popup window is blocked by the browser.
 */
export class WalletWindowBlockedError extends WalletError {
    constructor(message: string = 'Wallet popup blocked') {
        super(message, 'WALLET_WINDOW_BLOCKED');
        this.name = 'WalletWindowBlockedError';
    }
}

/**
 * Thrown when attempting to connect to a wallet that is not installed.
 */
export class WalletNotInstalledError extends WalletError {
    constructor(message: string = 'Wallet not installed') {
        super(message, 'WALLET_NOT_INSTALLED');
        this.name = 'WalletNotInstalledError';
    }
}

