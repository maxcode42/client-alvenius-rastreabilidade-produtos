export default function AlertBody({ message, compact = false, children }) {
  return (
    <section
      // className="w-full px-4 py-16"
      className={`w-full px-4 ${compact ? "py-6" : "py-16"}
              opacity-0
              translate-y-4
              animate-scaleInCenter
              [animation-delay:${120}ms]
              animation-fill-mode:forwards
            `}
    >
      <p
        className={`${!message ? "hidden" : ""} text-lg text-center whitespace-pre-line break-words`}
      >
        {message}
      </p>
      {children}
    </section>
  );
}
