//! Module: Library Index
//! But: Main entry point exporting core wallet selector logic.
//!
//! *Signed: kryon.kas*
//!
//! Note: This exports only the core wallet selector logic (adapters, provider, hooks).
//!       UI components (WalletModal, ConnectButton) are exported separately from './ui'
//!       to allow developers to build custom UIs while using the core logic.

export * from './core/adapter.interface';
export * from './core/base.adapter';
export * from './core/errors';
export * from './kasware/adapter';
export * from './kastle/adapter';
export * from './react/WalletProvider';

