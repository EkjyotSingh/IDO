import React, { useEffect, useState } from 'react';
import {
  useAccount,
  useBalance,
  useConnect,
  useGasPrice,
  useReadContract,
  useSimulateContract,
  useWriteContract,
} from 'wagmi';
import {
  TOKEN_CONTRACT__ADDRESS,
  TOKEN_ABI,
  IDO_ABI,
  IDO_CONTRACT_ADDRESS,
} from '../utils/contract';
import { formatEther, formatUnits } from 'viem';
import { injected } from 'wagmi/connectors';
import { useCopyToClipboard } from '../app/hooks';
import { Check, Copy } from 'lucide-react';


function toBigInt(amount: number, decimals: number): bigint {
    if (!amount || isNaN(amount)) return 0n;
    const [integer, fraction = ""] = amount.toString().split(".");
    const fractionPadded = (fraction + "0".repeat(decimals)).slice(0, decimals);
    return BigInt(integer + fractionPadded);
  }
export default function TokenCard() {
    
  const [tokenAmount, setTokenAmount] = useState<number>(0);
  const [priceInUSDT, setPriceInUSDT] = useState<number>(0);
  const [priceInBNB, setPriceInBNB] = useState<number>(0);
  const [tokenDecimals, setTokenDecimals] = useState<number>(18);

  const { address, isConnected } = useAccount();
  const { connect } = useConnect();
  const { copied, copy } = useCopyToClipboard();
  const { writeContract } = useWriteContract();
  const { data: gasPrice } = useGasPrice()
  const { data: balance } = useBalance({ address })

  const { data: name }: any = useReadContract({
    address: TOKEN_CONTRACT__ADDRESS,
    abi: TOKEN_ABI,
    functionName: 'name',
  });

  const { data: symbol }: any = useReadContract({
    address: TOKEN_CONTRACT__ADDRESS,
    abi: TOKEN_ABI,
    functionName: 'symbol',
  });

  const { data: totalSupply }: any = useReadContract({
    address: TOKEN_CONTRACT__ADDRESS,
    abi: TOKEN_ABI,
    functionName: 'totalSupply',
  });

  const { data: tokenDecimalsFromContract }: any = useReadContract({
    address: TOKEN_CONTRACT__ADDRESS,
    abi: TOKEN_ABI,
    functionName: 'decimals',
  });

  const { data: getActiveRound }: any = useReadContract({
    address: IDO_CONTRACT_ADDRESS,
    abi: IDO_ABI,
    functionName: 'getActiveRound',
  });

  const amountToPay = getActiveRound
    ? ((getActiveRound ? BigInt(getActiveRound.tokenPriceUSDT) : 0n * toBigInt(tokenAmount, tokenDecimals)) / BigInt(10 ** tokenDecimals))
    : 0n;

    console.log(address,'addressaddress', amountToPay)
  const { data: simulation,
    error,
    isError,
    isSuccess, } = useSimulateContract({
    account: address,
    abi: IDO_ABI,
    address: IDO_CONTRACT_ADDRESS,
    functionName: 'buy',
    args: address ? [address, amountToPay] : undefined,
    query: { enabled: !!address && amountToPay > 0n }
  })
console.log(error,'errorerror')
  const buyTokens = async () => {
    if (!getActiveRound || !address || tokenAmount <= 0) return;
  
    try {
      if (!simulation?.request) {
        alert("Simulation failed. Please try again.");
        return;
      }
  
      const gasEstimate = simulation.request.gas ?? 0n;
      const txGasPrice = simulation.request.gasPrice ?? gasPrice ?? 0n;
      const gasCost = gasEstimate * txGasPrice;
  
      const userBalance = balance?.value ?? 0n;
  
      if (gasCost > 0n && userBalance < gasCost) {
        alert(
          `Not enough for gas.\n` +
          `Required ~${formatEther(gasCost)} BNB.\n` +
          `You have ${formatEther(userBalance)} BNB.`
        );
        return;
      }
  
      const factor = 10 ** tokenDecimals;
      const amountToBuy = BigInt(Math.round(tokenAmount * factor));
  
      const tokenPriceUSDT = BigInt(getActiveRound.tokenPriceUSDT);
      const totalPayment = (tokenPriceUSDT * amountToBuy) / BigInt(factor);
  
      await writeContract(simulation.request);
  
      console.log(
        `Bought ${tokenAmount} tokens for ${totalPayment.toString()} USDT`
      );
    } catch (err) {
      console.error('Buy failed:', err);
    }
  };

  // Calculate total price
  const calculatePrice = () => {
    if (!getActiveRound) return;

    try {
      const usdtPrice = Number(getActiveRound.tokenPriceUSDT) / 1e18;
      const bnbPrice = Number(getActiveRound.tokenPriceBNB) / 1e9;

      setPriceInUSDT(usdtPrice * tokenAmount);
      setPriceInBNB(bnbPrice * tokenAmount);
    } catch (err) {
      console.error('Error calculating price:', err);
    }
  };
  

  useEffect(() => {
    if (tokenDecimalsFromContract) setTokenDecimals(Number(tokenDecimalsFromContract));
  }, [tokenDecimalsFromContract]);

  useEffect(() => {
    calculatePrice();
  }, [tokenAmount, getActiveRound, tokenDecimals]);

  const priceDisplay = getActiveRound
    ? (Number(getActiveRound.tokenPriceBNB) / 1e9).toFixed(6)
    : '—';

  return (
    <div className="bg-white shadow-lg rounded-2xl p-6 w-full max-w-md hover:shadow-xl transition">
        <h2 className="text-2xl font-bold mb-2 text-gray-800">
            {name} ({symbol})
        </h2>

        <p className="flex text-gray-600 text-sm mb-4">
            Contract: {TOKEN_CONTRACT__ADDRESS.slice(0, 6)}...
            {TOKEN_CONTRACT__ADDRESS.slice(-4)}
            <span
            className="cursor-pointer ml-2 inline-block text-gray-500 hover:text-gray-900"
            onClick={() => copy(TOKEN_CONTRACT__ADDRESS)}
            >
            {copied ? <Check size={17} color="green" /> : <Copy size={17} />}
            </span>
        </p>

        <div className="grid grid-cols-2 gap-4 text-gray-800 mb-6">
            <div>
            <p className="text-sm">Price (BNB)</p>
            <p className="font-semibold">{priceDisplay}</p>
            </div>
            <div>
            <p className="text-sm">Total Supply</p>
            <p className="font-semibold">{formatUnits(BigInt(totalSupply || 0), tokenDecimals)}</p>
            </div>
        </div>

        {isConnected ? (
            <div className="flex gap-2 mb-4 text-gray-800">
            <input
                type="number"
                placeholder="Amount"
                value={tokenAmount}
                onChange={(e) => setTokenAmount(Number(e.target.value))}
                className="flex-1 border rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
                onClick={buyTokens}
                disabled={tokenAmount <=0 || !getActiveRound}
                className="bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700 disabled:opacity-50"
            >
                Buy
            </button>
            </div>
        ) : (
            <button
            className="px-6 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700"
            onClick={() => connect({ connector: injected() })}
            >
            Connect Wallet
            </button>
        )}

        {tokenAmount > 0 && (
            <p className="text-gray-700 mt-2">
            Total Price: {priceInUSDT.toFixed(4)} USDT / {priceInBNB.toFixed(6)} BNB
            </p>
        )}

        {isSuccess && simulation?.request && (
        <p className="text-green-600">
            Estimated Gas: {simulation.request.gas?.toString()}
        </p>
        )}

        {isError && (
        <p className="text-red-600">
            Simulation failed. Please check your input.
        </p>
        )}
    </div>
  );
}
