import RavineBackdrop from "./RavineBackdrop";

export default function StageBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 select-none overflow-hidden [contain:strict] print:hidden"
    >
      <RavineBackdrop />
    </div>
  );
}
