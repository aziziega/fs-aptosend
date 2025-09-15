"use client";

import { MessageBoard } from "@/components/MessageBoard";
import { TransferAPT } from "@/components/transaction/TransferAPT";
// Internal Components
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useWallet } from "@aptos-labs/wallet-adapter-react";
import AptoSendHome from "./_components/aptosendhome";

function Home() {
    const { connected } = useWallet();

    return (
        <>
            <div className="flex items-center justify-center flex-col">
                {connected ? (
                    <Card>
                        <CardContent className="flex flex-col gap-10 pt-6">
                            {/* <Navigation /> */}
                            {/* <WalletDetails />
                            <NetworkInfo />
                            <AccountInfo /> */}
                            <TransferAPT />
                            <MessageBoard />
                        </CardContent>
                    </Card>
                ) : (
                    <CardHeader>
                        <AptoSendHome />
                    </CardHeader>
                )}
            </div>
        </>
    );
}

export default Home;
