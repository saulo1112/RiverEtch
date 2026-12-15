// Deploy the LedgerAnchor contract. The account that deploys it becomes its only owner.
// In:  the deployer's key, from the Hardhat keystore.
// Out: the contract's address, recorded by Ignition under ignition/deployments/.

import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

// Deploys the ledger anchor; the deploying account becomes its owner. Usage:
//   npx hardhat ignition deploy ignition/modules/LedgerAnchor.ts --network sepolia --verify
export default buildModule("LedgerAnchorModule", (m) => {
  const ledgerAnchor = m.contract("LedgerAnchor");

  return { ledgerAnchor };
});
