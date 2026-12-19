"use client";

import { type SubmitEvent, useRef, useState } from "react";
import { Hash } from "viem";
import { hardhat } from "viem/chains";
import { useAccount } from "wagmi";
import { CheckCircleIcon, MinusCircleIcon } from "@heroicons/react/24/outline";
import { parseStudentNumber } from "~~/components/attendance/studentNumber";
import { useDeployedContractInfo, useScaffoldWriteContract } from "~~/hooks/scaffold-eth";

type Feedback =
  | { kind: "pending" }
  | { kind: "success"; id: bigint; present: boolean; hash: Hash }
  | { kind: "error"; message: string };

function transactionError(error: unknown) {
  const message = error instanceof Error ? error.message : "";
  if (message.includes("Only instructor")) return "Отметки может вносить только кошелёк преподавателя.";
  if (message.includes("Attendance already recorded"))
    return "У этого студента уже есть отметка. Она осталась прежней.";
  if (/reject|denied/i.test(message)) return "Подпись отклонена. Отметка не записана.";
  return "Не удалось подтвердить транзакцию. Проверьте кошелёк и сеть.";
}

export default function MarkPage() {
  const { isConnected, chainId } = useAccount();
  const deployment = useDeployedContractInfo({ contractName: "AttendanceRegistry" });
  const { writeContractAsync } = useScaffoldWriteContract({ contractName: "AttendanceRegistry" });
  const [present, setPresent] = useState(true);
  const [feedback, setFeedback] = useState<Feedback>();
  const [invalid, setInvalid] = useState(false);
  const inFlight = useRef(false);
  const pending = feedback?.kind === "pending";

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current || !isConnected || chainId !== hardhat.id || !deployment.data) return;
    const id = parseStudentNumber(String(new FormData(event.currentTarget).get("studentId") ?? ""));
    setInvalid(id === undefined);
    if (id === undefined) {
      setFeedback(undefined);
      return;
    }

    inFlight.current = true;
    setFeedback({ kind: "pending" });
    try {
      const hash = await writeContractAsync({ functionName: "recordAttendance", args: [id, present] });
      if (!hash) throw new Error("Missing confirmed transaction");
      setFeedback({ kind: "success", id, present, hash });
    } catch (error) {
      setFeedback({ kind: "error", message: transactionError(error) });
    } finally {
      inFlight.current = false;
    }
  }

  return (
    <div className="register-content register-mark">
      <section className="register-card" aria-labelledby="mark-title">
        <h2 className="register-section-title" id="mark-title">
          Новая отметка
        </h2>
        <p className="register-help">За это занятие можно поставить одну отметку на номер студента.</p>
        {!isConnected && (
          <p className="register-message register-message-info">Подключите MetaMask с аккаунтом преподавателя.</p>
        )}
        {!deployment.isLoading && !deployment.data && (
          <p className="register-message register-message-error" role="alert">
            Контракт недоступен. Проверьте локальную сеть и деплой.
          </p>
        )}
        <form onSubmit={submit} noValidate>
          <div className="register-field">
            <label htmlFor="mark-student">Номер студента</label>
            <input
              id="mark-student"
              className="input register-input"
              inputMode="numeric"
              placeholder="Например, 101"
              name="studentId"
              maxLength={78}
              disabled={pending}
              aria-invalid={invalid}
              onChange={() => setInvalid(false)}
            />
          </div>
          {invalid && (
            <p className="register-message register-message-error" role="alert">
              Введите целый положительный номер.
            </p>
          )}
          <fieldset className="register-choices" disabled={pending}>
            <legend>Посещаемость</legend>
            <label className={present ? "is-choice-selected" : ""}>
              <input type="radio" name="attendance" checked={present} onChange={() => setPresent(true)} />
              <CheckCircleIcon aria-hidden="true" /> Был
            </label>
            <label className={!present ? "is-choice-selected" : ""}>
              <input type="radio" name="attendance" checked={!present} onChange={() => setPresent(false)} />
              <MinusCircleIcon aria-hidden="true" /> Не был
            </label>
          </fieldset>
          <button
            type="submit"
            className="btn register-button register-button-primary"
            disabled={pending || !isConnected || chainId !== hardhat.id || !deployment.data}
          >
            {pending ? "Ожидаем подтверждения…" : "Записать в журнал"}
          </button>
        </form>
        {feedback?.kind === "pending" && (
          <p className="register-message register-message-info" role="status">
            Подтвердите транзакцию в MetaMask и дождитесь её записи в блокчейн.
          </p>
        )}
        {feedback?.kind === "success" && (
          <div className="register-message register-message-success" role="status">
            <strong>Отметка записана</strong>
            <span>
              Студент № {feedback.id.toString()} · {feedback.present ? "Был" : "Не был"}
            </span>
            <code title={feedback.hash}>
              Транзакция {feedback.hash.slice(0, 12)}…{feedback.hash.slice(-6)}
            </code>
          </div>
        )}
        {feedback?.kind === "error" && (
          <p className="register-message register-message-error" role="alert">
            {feedback.message}
          </p>
        )}
      </section>
    </div>
  );
}
