"use client";
import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { WalletSelector } from "@/components/wallet/WalletSelector";
import { Network } from "@aptos-labs/ts-sdk";
import { isValidNetworkName } from "@/utils/helpers";
import { LabelValueGrid, DisplayValue } from "@/components/LabelValueGrid";

export default function Wallet() {
    const { account, wallet, network, connected } = useWallet();
    if (!connected) {
        return (
            <div className="max-w-xl mx-auto flex flex-col gap-10 py-8 items-center justify-center min-h-[60vh]">
                Connect your wallet to see wallet details
                <br />
                <WalletSelector />
            </div>
        );
    }
    return (
        <div className="max-w-xl mx-auto flex flex-col gap-10 py-8">
            {/* Wallet Details */}
            <div className="flex flex-col gap-6">
                <h4 className="text-lg font-medium">Wallet Details</h4>
                <LabelValueGrid
                    items={[
                        {
                            label: "Icon",
                            value: wallet?.icon ? (
                                <img src={wallet.icon} alt={wallet.name} width={24} height={24} />
                            ) : (
                                "Not Present"
                            ),
                        },
                        {
                            label: "Name",
                            value: <p>{wallet?.name ?? "Not Present"}</p>,
                        },
                        {
                            label: "URL",
                            value: wallet?.url ? (
                                <a href={wallet.url} target="_blank" rel="noreferrer" className="text-blue-600 dark:text-blue-300">
                                    {wallet.url}
                                </a>
                            ) : (
                                "Not Present"
                            ),
                        },
                    ]}
                />
            </div>

            {/* Network Info */}
            <div className="flex flex-col gap-6">
                <h4 className="text-lg font-medium">Network Info</h4>
                <LabelValueGrid
                    items={[
                        {
                            label: "Network name",
                            value: (
                                <DisplayValue
                                    value={network?.name ?? "Not Present"}
                                    isCorrect={isValidNetworkName(network)}
                                    expected={Object.values<string>(Network).join(", ")}
                                />
                            ),
                        },
                        {
                            label: "URL",
                            value: network?.url ? (
                                <a href={network.url} target="_blank" rel="noreferrer" className="text-blue-600 dark:text-blue-300">
                                    {network.url}
                                </a>
                            ) : (
                                "Not Present"
                            ),
                        },
                        {
                            label: "Chain ID",
                            value: <p>{network?.chainId ?? "Not Present"}</p>,
                        },
                    ]}
                />
            </div>

            {/* Account Info */}
            <div className="flex flex-col gap-6">
                <h4 className="text-lg font-medium">Account Info</h4>
                <LabelValueGrid
                    items={[
                        {
                            label: "Address",
                            value: <DisplayValue value={account?.address.toStringLong() ?? "Not Present"} isCorrect={!!account?.address} />,
                        },
                        {
                            label: "Public key",
                            value: (
                                <DisplayValue value={account?.publicKey.toString() ?? "Not Present"} isCorrect={!!account?.publicKey} />
                            ),
                        },
                        {
                            label: "ANS name",
                            subLabel: "(only if attached)",
                            value: <p>{account?.ansName ?? "Not Present"}</p>,
                        },
                    ]}
                />
            </div>
        </div>
    );
}