export function LotusMark({ className = "h-10 w-auto" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 72"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Center tall petal */}
      <path
        d="M60 6C50 22 48 40 60 60C72 40 70 22 60 6Z"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Inner left petal */}
      <path
        d="M60 60C44 48 35 32 36 16C48 24 55 40 60 60Z"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Inner right petal */}
      <path
        d="M60 60C76 48 85 32 84 16C72 24 65 40 60 60Z"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Outer left petal */}
      <path
        d="M60 60C38 56 20 46 14 32C30 34 45 44 60 60Z"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Outer right petal */}
      <path
        d="M60 60C82 56 100 46 106 32C90 34 75 44 60 60Z"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Base curve */}
      <path
        d="M28 63C40 66 80 66 92 63"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
