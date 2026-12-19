"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { hardhat } from "viem/chains";
import { useAccount, useConnect, useDisconnect } from "wagmi";
import { BookOpenIcon, ClipboardDocumentCheckIcon, WalletIcon } from "@heroicons/react/24/outline";

export function AttendanceShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { address, isConnected, chainId } = useAccount();
  const { connect, connectors, error, isPending } = useConnect();
  const { disconnect } = useDisconnect();
  const metaMask = connectors[0];
  const wrongChain = isConnected && chainId !== hardhat.id;

  return (
    <div className="register">
      <header className="register-header">
        <div className="register-header-inner">
          <Link className="register-brand" href="/">
            <span className="register-icon register-brand-icon">
              <ClipboardDocumentCheckIcon aria-hidden="true" />
            </span>
            Перекличка
          </Link>
          <div className="register-wallet">
            {isConnected && address ? (
              <>
                <span className="register-wallet-account" title={address}>
                  {address.slice(0, 6)}…{address.slice(-4)}
                </span>
                <button className="btn register-button register-button-outline" onClick={() => disconnect()}>
                  Отключить
                </button>
              </>
            ) : (
              <button
                className="btn register-button register-button-outline"
                disabled={isPending || !metaMask}
                onClick={() => connect({ connector: metaMask })}
              >
                <WalletIcon aria-hidden="true" />
                {isPending ? "Подключение…" : "Подключить MetaMask"}
              </button>
            )}
          </div>
        </div>
      </header>
      <main className="register-main" id="main">
        {wrongChain && (
          <p className="register-message register-message-error" role="alert">
            Для записи переключите MetaMask на сеть Hardhat Local (31337).
          </p>
        )}
        {!isConnected && error && (
          <p className="register-message register-message-error" role="alert">
            Не удалось подключиться. Проверьте, что MetaMask установлен и разблокирован, затем попробуйте ещё раз.
          </p>
        )}
        <div className="register-page-heading">
          <div>
            <p className="register-course">Основы технологии блокчейн</p>
            <h1>Журнал посещаемости</h1>
          </div>
          <span className="register-network">
            <span aria-hidden="true" /> Hardhat Local <code>31337</code>
          </span>
        </div>
        <nav className="register-tabs" aria-label="Разделы журнала">
          <Link href="/" aria-current={pathname === "/" ? "page" : undefined}>
            <BookOpenIcon aria-hidden="true" /> Просмотр
          </Link>
          <Link href="/mark" aria-current={pathname === "/mark" ? "page" : undefined}>
            <ClipboardDocumentCheckIcon aria-hidden="true" /> Внести отметку
          </Link>
        </nav>
        {children}
      </main>
      <footer className="register-footer">Учебный проект на Scaffold-ETH 2</footer>
    </div>
  );
}
