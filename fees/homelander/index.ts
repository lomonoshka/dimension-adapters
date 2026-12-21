import { FetchOptions, FetchResultV2, SimpleAdapter } from "../../adapters/types";
import { METRIC } from "../../helpers/metrics";
import { chainConfig, getCaptures } from "./shared";

// Fees are the arbitrage Homelander captures by backrunning swaps in its own pools, reported gross. The pools' swap
// fees are not counted: they belong to the host DEX and are reported there (as in fees/what-the-hook.ts).

const fetch = async (options: FetchOptions): Promise<FetchResultV2> => {
  const dailyFees = options.createBalances();
  for (const capture of await getCaptures(options)) dailyFees.add(capture.token, capture.amount, METRIC.MEV_REWARDS);
  return { dailyFees };
};

const methodology = {
  Fees: "Profit from the arbitrage Homelander captures right after swaps in the pools it runs in. Part of it goes to the pools' liquidity providers, the rest to the protocol's profit distributors. Pool swap fees are not included; they go to the DEX that hosts the pool.",
};

const breakdownMethodology = {
  Fees: {
    [METRIC.MEV_REWARDS]: "Arbitrage profit captured after swaps that move a pool away from the market price.",
  },
};

const adapter: SimpleAdapter = {
  version: 2,
  fetch,
  pullHourly: true,
  adapter: chainConfig,
  methodology,
  breakdownMethodology,
  // gross capture only; its split between the pools' LPs and the protocol is not reported
  skipBreakdownValidation: true,
};

export default adapter;
