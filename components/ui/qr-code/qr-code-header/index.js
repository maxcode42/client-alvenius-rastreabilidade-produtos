import ProjectBanner from "components/ui/project/project-banner";

export default function QRCodeHeader({ project = null, children }) {
  return (
    <section className="flex w-full flex-col items-center gap-2">
      {project?.id && <ProjectBanner project={project} compact role="status" />}
      {children}
    </section>
  );
}
