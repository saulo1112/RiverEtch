// List the LedgerAnchor functions the website calls.
// Steps 4 and 5 of 5. No build-time globals, so the contract's Node tests import it too.
// In:  nothing. Out: the ABI, matching contracts/src/LedgerAnchor.sol.

/** The parts of `LedgerAnchor` the web app calls (contracts/src/LedgerAnchor.sol). */
export const LEDGER_ANCHOR_ABI = [
  "function owner() view returns (address)",
  "function count(bytes32 subject) view returns (uint256)",
  "function anchorAt(bytes32 subject, uint256 index) view returns (tuple(bytes32 head, uint64 lines, uint64 timestamp, uint64 blockNumber))",
  "function anchorBatch(bytes32[] subjects, bytes32[] heads, uint64[] lines)",
] as const;
