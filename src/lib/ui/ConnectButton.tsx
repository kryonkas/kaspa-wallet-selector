//! Module: Connect Button
//! But: Simple button component for wallet connection.
//!
//! *Signed: kryon.kas*

import React, { useState } from 'react';
import { useWallet } from '../react/WalletProvider';
import { WalletModal } from './WalletModal';
import './styles.css';

/**
 * Props for the ConnectButton component.
 */
export interface ConnectButtonProps {
    /** Additional CSS class names */
    className?: string;
    /** Inline styles */
    style?: React.CSSProperties;
}

/**
 * Truncate an address for button display.
 * Shows first 6 and last 4 characters.
 */
const truncateForButton = (address: string): string => {
    if (address.length <= 16) return address;
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
};

/**
 * Button component for connecting to a Kaspa wallet.
 * Displays connection status and opens wallet selection modal.
 * 
 * States:
 * - Disconnected: Shows "Connect Wallet"
 * - Connecting: Shows "Connecting..."
 * - Connected: Shows truncated wallet address
 * 
 * @example
 * ```tsx
 * <ConnectButton />
 * <ConnectButton className="custom-class" style={{ margin: '10px' }} />
 * ```
 */
export const ConnectButton: React.FC<ConnectButtonProps> = ({ className, style }) => {
    const { connected, connecting, publicKey } = useWallet();
    const [modalOpen, setModalOpen] = useState(false);

    const getButtonText = (): string => {
        if (connecting) return 'Connecting...';
        if (connected && publicKey) return truncateForButton(publicKey);
        return 'Connect Wallet';
    };

    const getAriaLabel = (): string => {
        if (connected && publicKey) return `Connected: ${publicKey}`;
        return 'Connect to wallet';
    };

    return (
        <>
            <button
                className={`wallet-connect-button ${connected ? 'connected' : ''} ${className || ''}`}
                style={style}
                onClick={() => setModalOpen(true)}
                disabled={connecting}
                type="button"
                aria-label={getAriaLabel()}
                aria-busy={connecting}
            >
                {getButtonText()}
            </button>

            <WalletModal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
            />
        </>
    );
};

