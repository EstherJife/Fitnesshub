import Button from "./Button";

interface CardProps {
  title: string;
  description: string;
  buttonText: string;
  onClick?: () => void;
}

export default function Card({ title, description, buttonText, onClick }: CardProps) {
  return (
    <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-lg p-6 flex flex-col justify-between animate-fadeIn">
      <h3 className="text-xl font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-700 mb-4">{description}</p>
      <Button text={buttonText} onClick={onClick} />
    </div>
  );
}
