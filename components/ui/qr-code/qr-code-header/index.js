import ProjectNotice from "components/ui/project/project-notice";

export default function QRCodeHeader({
  title = "Leitor de QRCode",
  project = null,
  children,
}) {
  return (
    <section className="flex flex-col py-2 w-full items-center">
      <div className="w-full max-w-md flex justify-center items-center p-4 text-white">
        <h2 className="text-lg font-semibold">{title}</h2>
      </div>
      {project?.id && (
        <div className="flex w-full max-w-md justify-center pb-2">
          <ProjectNotice project={project} />
        </div>
      )}
      <div className="flex flex-col border-2 border-stone-300/50 w-full rounded-full" />
      {children}
    </section>
  );
}
