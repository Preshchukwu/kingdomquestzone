/** Text version of the Kingdom Quest Zone logo. TODO(owner): swap for the vector logo. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={className}>
      Kingdom<span className="text-kq-teal">Quest</span>
      <span className="ml-1 text-kq-blue">Zone</span>
    </span>
  );
}
