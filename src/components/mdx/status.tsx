const STATES = ["PENDING", "SUCCESS", "SETTLED", "FAILED", "REVERSED"] as const;

type State = (typeof STATES)[number];

const CLASS_NAME: Record<State, string> = {
  PENDING: "status status-pending",
  SUCCESS: "status status-success",
  SETTLED: "status status-settled",
  FAILED: "status status-failed",
  REVERSED: "status status-reversed",
};

export function Status({ children }: { children: React.ReactNode }) {
  const value = String(children).trim().toUpperCase();
  const state = STATES.find((item) => item === value) ?? "PENDING";
  return <span className={CLASS_NAME[state]}>{state}</span>;
}
