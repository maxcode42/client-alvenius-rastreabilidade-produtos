export default function QRCodePanel({ children }) {
  return (
    <div className="fixed inset-0 z-[70] h-dvh overflow-y-auto bg-black flex flex-col items-center justify-start gap-2 px-4 pb-16 sm:pb-0 ">
      {children}
    </div>
  );
}
