export default function HeaderPageText({ children }) {
  return (
    <section className="w-full text-xs sm:text-lg flex flex-col sm:min-h-24">
      {children}
    </section>
  );
}
