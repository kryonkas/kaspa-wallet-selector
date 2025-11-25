//! Module: Wallet Modal
//! But: Modal component for wallet selection and management.
//!
//! *Signed: kryon.kas*

import React, { useEffect } from 'react';
import { useWallet } from '../react/WalletProvider';
import { WalletReadyState } from '../core/adapter.interface';
import './styles.css';

/**
 * Props for the WalletModal component.
 */
export interface WalletModalProps {
    /** Whether the modal is currently open */
    isOpen: boolean;
    /** Callback function called when the modal should close */
    onClose: () => void;
}

/**
 * Truncate a long address for display.
 * Shows first 8 and last 8 characters with ellipsis in the middle.
 */
const truncateAddress = (address: string): string => {
    if (address.length <= 16) return address;
    return `${address.slice(0, 8)}...${address.slice(-8)}`;
};

/**
 * Get user-friendly status text for a wallet ready state.
 */
const getWalletStatus = (walletReadyState: WalletReadyState): string => {
    switch (walletReadyState) {
        case WalletReadyState.Installed:
            return 'Detected';
        case WalletReadyState.NotDetected:
            return 'Not Installed';
        case WalletReadyState.Loadable:
            return 'Loadable';
        default:
            return '';
    }
};

/**
 * Modal dialog for selecting and managing wallet connections.
 * Displays available wallets and connection status.
 * 
 * Features:
 * - Wallet selection with status indicators
 * - Connected wallet management
 * - Keyboard navigation (Escape to close)
 * - Click outside to close
 * - Accessibility support
 * 
 * @example
 * ```tsx
 * const [isOpen, setIsOpen] = useState(false);
 * <WalletModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
 * ```
 */
export const WalletModal: React.FC<WalletModalProps> = ({ isOpen, onClose }) => {
    const { wallets, wallet, connected, connecting, select, connect, disconnect } = useWallet();

    // Handle Escape key to close modal
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent): void => {
            if (e.key === 'Escape') onClose();
        };

        if (isOpen) {
            document.addEventListener('keydown', handleEscape);
            return () => document.removeEventListener('keydown', handleEscape);
        }
    }, [isOpen, onClose]);

    // Prevent body scroll when modal is open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [isOpen]);

    if (!isOpen) return null;

    const handleOverlayClick = (e: React.MouseEvent): void => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    const handleWalletClick = async (walletName: string): Promise<void> => {
        try {
            select(walletName);
            await connect();
            onClose();
        } catch (error) {
            console.error('Failed to connect:', error);
        }
    };

    const handleDisconnect = async (): Promise<void> => {
        try {
            await disconnect();
            onClose();
        } catch (error) {
            console.error('Failed to disconnect:', error);
        }
    };

    return (
        <div
            className="wallet-modal-overlay"
            onClick={handleOverlayClick}
            role="presentation"
        >
            <div
                className="wallet-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="wallet-modal-title"
            >
                <div className="wallet-modal-header">
                    <h2 id="wallet-modal-title" className="wallet-modal-title">
                        {connected ? 'Wallet Connected' : 'Connect Wallet'}
                    </h2>
                    <button
                        className="wallet-modal-close"
                        onClick={onClose}
                        aria-label="Close wallet modal"
                        type="button"
                    >
                        ×
                    </button>
                </div>

                {connected && wallet ? (
                    <div className="wallet-connected">
                        <div className="wallet-connected-label">Connected to</div>
                        <div className="wallet-connected-name">{wallet.name}</div>
                        <div className="wallet-connected-address" title={wallet.publicKey || ''}>
                            {truncateAddress(wallet.publicKey || '')}
                        </div>
                        <button
                            className="wallet-disconnect-button"
                            onClick={handleDisconnect}
                            type="button"
                            aria-label={`Disconnect from ${wallet.name}`}
                        >
                            Disconnect
                        </button>
                    </div>
                ) : (
                    <div className="wallet-list" role="list">
                        {wallets.map((w) => (
                            <button
                                key={w.name}
                                className="wallet-option"
                                onClick={() => handleWalletClick(w.name)}
                                disabled={
                                    connecting ||
                                    w.readyState === WalletReadyState.NotDetected
                                }
                                type="button"
                                role="listitem"
                                aria-label={`Connect to ${w.name} wallet - ${getWalletStatus(w.readyState)}`}
                            >
                                <span className="wallet-option-name">{w.name}</span>
                                <span className="wallet-option-status" aria-live="polite">
                                    {connecting && wallet?.name === w.name
                                        ? 'Connecting...'
                                        : getWalletStatus(w.readyState)}
                                </span>
                            </button>
                        ))}
                        {wallets.length === 0 && (
                            <div
                                style={{ textAlign: 'center', padding: '16px', color: '#666' }}
                                role="status"
                            >
                                No wallets available
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

