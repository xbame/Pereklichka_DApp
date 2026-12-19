"use client";

import { type SubmitEvent, useState } from "react";
import { CheckCircleIcon, MagnifyingGlassIcon, MinusCircleIcon, UsersIcon } from "@heroicons/react/24/outline";
import { parseStudentNumber } from "~~/components/attendance/studentNumber";
import { useDeployedContractInfo, useScaffoldReadContract } from "~~/hooks/scaffold-eth";

const statusLabels = ["Нет отметки", "Был", "Не был"];

export default function JournalPage() {
  const [student, setStudent] = useState<bigint>();
  const [invalid, setInvalid] = useState(false);
  const deployment = useDeployedContractInfo({ contractName: "AttendanceRegistry" });
  const totals = useScaffoldReadContract({ contractName: "AttendanceRegistry", functionName: "getTotals" });
  const status = useScaffoldReadContract({
    contractName: "AttendanceRegistry",
    functionName: "getStatus",
    args: [student],
  });

  function search(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const id = parseStudentNumber(String(new FormData(event.currentTarget).get("studentId") ?? ""));
    setStudent(id);
    setInvalid(id === undefined);
    if (id !== undefined && id === student) void status.refetch();
  }

  const counts = totals.data ? [totals.data[0], totals.data[1], totals.data[0] + totals.data[1]] : [];
  const cards = [
    { label: "Были", icon: CheckCircleIcon, tone: "green" },
    { label: "Не были", icon: MinusCircleIcon, tone: "amber" },
    { label: "Всего отметок", icon: UsersIcon, tone: "neutral" },
  ];

  return (
    <div className="register-content">
      <section aria-labelledby="summary-title">
        <h2 className="register-section-title" id="summary-title">
          Итоги занятия
        </h2>
        <div className="register-stats">
          {cards.map(({ label, icon: Icon, tone }, index) => (
            <article className="register-stat" key={label}>
              <span className={`register-icon register-icon-${tone}`}>
                <Icon aria-hidden="true" />
              </span>
              <div>
                <p>{label}</p>
                <strong aria-label={label}>{counts[index]?.toString() ?? "—"}</strong>
              </div>
            </article>
          ))}
        </div>
        {((!deployment.isLoading && !deployment.data) || totals.isError) && (
          <p className="register-message register-message-error" role="alert">
            Журнал недоступен. Запустите локальную сеть и разверните контракт.
          </p>
        )}
      </section>
      <section className="register-card" aria-labelledby="student-title">
        <h2 className="register-section-title" id="student-title">
          Найти отметку
        </h2>
        <p className="register-help">Введите номер студента в журнале группы. Кошелёк для просмотра не нужен.</p>
        <form className="register-search" onSubmit={search} noValidate>
          <div className="register-field">
            <label htmlFor="search-student">Номер студента</label>
            <input
              id="search-student"
              className="input register-input"
              inputMode="numeric"
              placeholder="Например, 101"
              name="studentId"
              maxLength={78}
              aria-invalid={invalid}
              onChange={() => setInvalid(false)}
            />
          </div>
          <button type="submit" disabled={!deployment.data} className="btn register-button register-button-primary">
            <MagnifyingGlassIcon aria-hidden="true" /> Найти
          </button>
        </form>
        {invalid && (
          <p className="register-message register-message-error" role="alert">
            Введите целый положительный номер.
          </p>
        )}
        {!invalid && student !== undefined && (
          <div className="register-result" aria-live="polite">
            <span>Студент № {student.toString()}</span>
            <strong className={status.data === 1 ? "register-result-present" : ""}>
              {status.isError
                ? "Не удалось прочитать запись"
                : status.data === undefined
                  ? "Чтение…"
                  : statusLabels[status.data]}
            </strong>
          </div>
        )}
      </section>
    </div>
  );
}
