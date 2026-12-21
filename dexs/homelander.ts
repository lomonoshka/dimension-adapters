import { FetchOptions, FetchResultV2, SimpleAdapter } from "../adapters/types";
import { addVolume, chainConfig } from "../fees/homelander/shared";

// Volume traded in the pools Homelander runs in: Algebra pools with its plugin and Uniswap v4 / PancakeSwap Infinity
// pools with its hook. These are pools of other DEXes, whose own listings report the same volume, so `doublecounted`
// is set. Homelander's own backrun legs are left out: they are not trade the pool won.

const fetch = async (options: FetchOptions): Promise<FetchResultV2> => {
  const dailyVolume = options.createBalances();
  await addVolume(options, dailyVolume);
  return { dailyVolume };
};

const adapter: SimpleAdapter = {
  version: 2,
  fetch,
  pullHourly: true,
  doublecounted: true,
  adapter: chainConfig,
  methodology: {
    Volume: "Trading volume of the pools that run Homelander: Algebra pools with its plugin, and Uniswap v4 and PancakeSwap Infinity pools with its hook. Homelander's own arbitrage trades are excluded. The DEX that hosts each pool counts the same volume.",
  },
};

export default adapter;
