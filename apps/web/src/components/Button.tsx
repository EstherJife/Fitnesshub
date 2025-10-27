interface ButtonProps {
    text: string;
    onClick?: () => void;
    className?: string;
  }
  
  export default function Button({ text, onClick, className = "" }: ButtonProps) {
    return (
      <button
        onClick={onClick}
        className={`bg-pink-500 text-white font-semibold py-2 rounded-xl hover:bg-pink-600 transition ${className}`}
      >
        {text}
      </button>
    );
  }
  