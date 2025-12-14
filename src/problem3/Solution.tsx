import React, { useMemo } from "react";

interface WalletBalance {
  currency: string;
  amount: number;
  blockchain: string; // required because the code uses it
}

interface FormattedWalletBalance extends WalletBalance {
  formatted: string;
  priority: number;
}

interface Props extends BoxProps {}

const PRIORITY_MAP: Record<string, number> = {
  Osmosis: 100,
  Ethereum: 50,
  Arbitrum: 30,
  Zilliqa: 20,
  Neo: 20,
};

const getPriority = (blockchain: string): number => PRIORITY_MAP[blockchain] ?? -99;

export const WalletPage: React.FC<Props> = (props) => {
  const { ...rest } = props;

  const balances = useWalletBalances(); // WalletBalance[]
  const prices = usePrices(); // Record<string, number>

  const formattedBalances = useMemo<FormattedWalletBalance[]>(() => {
    // Decorate (compute priority once) -> filter -> sort -> format
    return [...balances]
      .map((b) => ({
        ...b,
        priority: getPriority(b.blockchain),
      }))
      .filter((b) => b.priority > -99 && b.amount > 0)
      .sort((a, b) => b.priority - a.priority)
      .map((b) => ({
        ...b,
        formatted: b.amount.toFixed(2),
      }));
  }, [balances]);

  const rows = useMemo(() => {
    return formattedBalances.map((b) => {
      const price = prices?.[b.currency] ?? 0;
      const usdValue = price * b.amount;

      return (
        <WalletRow
          key={`${b.blockchain}:${b.currency}`}
          className={classes.row}
          amount={b.amount}
          usdValue={usdValue}
          formattedAmount={b.formatted}
        />
      );
    });
  }, [formattedBalances, prices]);

  return <div {...rest}>{rows}</div>;
};
