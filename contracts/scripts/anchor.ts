// Write each ledger's latest hash to the LedgerAnchor contract on Sepolia, in one transaction.
// Step 4 of 5 (ANCHOR, Ethereum). The owner runs it by hand, with the key in Hardhat's keystore.
//
// In:  every ledger's head (the hash of its last line) and its line count, listed in ledgers.ts.
// Out: one transaction, then docs/ledgers/anchors.jsonl rebuilt from the contract's state.
//
// It reuses the web app's own client, so it anchors exactly what the website would.
// Only ledgers that grew since their last anchor are sent, so a second run sends only what's new.
//
//   npx hardhat run scripts/anchor.ts --network sepolia

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { network } from "hardhat";

import { anchorLedgers, readAnchors } from "../../web/src/features/chain/client.ts";
import { headOf, ledgers, LOG, writeLog } from "./ledgers.ts";

const DEPLOYMENT = new URL(
  "../ignition/deployments/chain-11155111/deployed_addresses.json",
  import.meta.url,
);

// 1. Connect: the contract's address from Ignition's deployment, the owner's account.
const { ethers } = await network.create("sepolia");
const addresses = JSON.parse(readFileSync(DEPLOYMENT, "utf8")) as Record<string, string>;
const address = addresses["LedgerAnchorModule#LedgerAnchor"];
const [signer] = await ethers.getSigners();
if (address === undefined || signer === undefined) {
  throw new Error("no deployment of LedgerAnchor on Sepolia, or no account in the keystore");
}
console.log(`contract ${address}\naccount  ${await signer.getAddress()}`);

// 2. Compare: each ledger's line count now, against the last anchor the contract holds.
const pending = [];
for (const { label, path } of ledgers()) {
  const { head, lines } = await headOf(path);
  if (head === null) {
    continue; // the ledger does not exist yet
  }
  const anchors = await readAnchors(ethers.provider, address, label);
  // A ledger only grows, so comparing line counts shows if it has lines not anchored yet.
  const done = anchors.at(-1)?.lines ?? 0;
  console.log(`${label}: ${String(lines)} lines, anchored up to ${String(done)}`);
  if (lines > done) {
    pending.push({ label, head, lines });
  }
}

// 3. Send: one transaction for every ledger that grew.
if (pending.length === 0) {
  console.log("Every ledger is already anchored up to its last line.");
} else {
  const hash = await anchorLedgers(signer, address, pending);
  console.log(
    `Anchored ${String(pending.length)} ledgers.\nhttps://sepolia.etherscan.io/tx/${hash}`,
  );
}
// 4. Mirror: rewrite anchors.jsonl from the contract's state, so the log matches the chain.
const logged = await writeLog(ethers.provider, address);
console.log(`${String(logged.length)} anchors in ${fileURLToPath(LOG)} (commit it)`);
