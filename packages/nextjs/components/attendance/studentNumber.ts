import { maxUint256 } from "viem";

export function parseStudentNumber(input: string): bigint | undefined {
  const value = input.trim();
  if (!/^\d{1,78}$/.test(value)) return;
  const id = BigInt(value);
  return id > 0n && id <= maxUint256 ? id : undefined;
}
