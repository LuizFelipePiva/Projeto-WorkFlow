import logo from "../../assets/logo.png";

export default function Brand({ compact = false }) {
  if (compact) {
    return (
      <span className="relative block h-10 w-14 shrink-0 overflow-hidden">
        <img
          src={logo}
          alt="Workflow"
          className="absolute -left-[39px] -top-14 w-[248px] max-w-none"
        />
      </span>
    );
  }

  return (
    <img
      src={logo}
      alt="Workflow"
      className="block h-10 w-48 max-w-full object-cover"
    />
  );
}
