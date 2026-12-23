// The proxy lives in OpenMU's network. OpenMU restarted on its own takes that network away for good; only a restart joins the new one.
import { networkInterfaces } from "node:os";

const LOOK_EVERY_MS = 10_000;
/** Looks in a row without a network before leaving: OpenMU must be running again, or Docker cannot restart us. */
export const GONE_AFTER = 4;

type Interfaces = Record<string, { internal: boolean }[] | undefined>;

export function hasNetwork(all: Interfaces): boolean {
  return Object.values(all).some(list => list?.some(i => !i.internal));
}

/** Says true once the network has been gone for `GONE_AFTER` looks. */
export function goneWatch(): (present: boolean) => boolean {
  let misses = 0;
  return present => (misses = present ? 0 : misses + 1) >= GONE_AFTER;
}

/** Ends the process when the shared network is gone; Docker's restart policy brings it back in the new one. */
export function leaveWhenNetworkGoes(): void {
  const gone = goneWatch();
  setInterval(() => {
    if (!gone(hasNetwork(networkInterfaces()))) return;
    console.error("OpenMU's network is gone: restarting to join the new one");
    process.exit(1);
  }, LOOK_EVERY_MS);
}
