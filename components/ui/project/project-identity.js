import { twMerge } from "tailwind-merge";

export default function ProjectIdentity({
  project,
  idClassName,
  nameClassName,
  separatorClassName,
}) {
  if (!project?.id) return null;

  return (
    <>
      <strong className={twMerge("whitespace-nowrap", idClassName)}>
        {project.id}
      </strong>
      {project.name ? (
        <span
          aria-hidden="true"
          className={twMerge("font-bold text-blue-400", separatorClassName)}
        >
          ·
        </span>
      ) : null}
      {project.name ? (
        <span
          className={twMerge("min-w-0 truncate", nameClassName)}
          title={project.name}
        >
          {project.name}
        </span>
      ) : null}
    </>
  );
}
