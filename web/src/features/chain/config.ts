// Say where the LedgerAnchor contract lives, and build its explorer links.
// Steps 4 and 5 of 5.
// In:  Ignition's deployment (read by vite.config.ts) or VITE_LEDGER_ANCHOR_ADDRESS.
// Out: the Sepolia address and Etherscan URLs.

/** Sepolia's chain id. */
export const SEPOLIA_CHAIN_ID = 11155111;

function optional(value: string | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed === undefined || trimmed === "" ? null : trimmed;
}

/** The contract's address, or null before it is deployed. */
export const LEDGER_ANCHOR_ADDRESS: string | null =
  optional(import.meta.env.VITE_LEDGER_ANCHOR_ADDRESS) ?? __LEDGER_ANCHOR__;

const EXPLORER = "https://sepolia.etherscan.io";

/**
 * Etherscan links.
 *
 * @param kind - What to link to.
 * @param id - The block number, transaction hash or address.
 * @returns The URL.
 */
export function explorerUrl(kind: "block" | "tx" | "address", id: string | number): string {
  return `${EXPLORER}/${kind}/${String(id)}`;
}
