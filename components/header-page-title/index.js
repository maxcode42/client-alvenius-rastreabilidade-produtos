import InfoText from "components/ui/info-text";

export default function HeaderPageTitle({ title, text }) {
  return (
    <div className="w-full bg-stone-300/50">
      <h3 className="text-lg text-center font-semibold capitalize">{title}</h3>
      <InfoText>{text}</InfoText>
    </div>
  );
}
