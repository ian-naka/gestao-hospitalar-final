interface SubmitButtonProps {
  text: string;
  className?: string;
}

function SubmitButton({ text, className = '' }: SubmitButtonProps) {
  return (
    <button
      type="submit"
      className={`
        w-full 
        mt-4 
        bg-[#095bb0] 
        hover:bg-[#063f7a] 
        active:scale-[0.98]
        text-white 
        font-semibold 
        py-3 
        rounded-lg 
        shadow-md 
        hover:shadow-lg 
        transition-all 
        duration-300 
        text-lg 
        cursor-pointer 
        flex 
        justify-center 
        items-center
        focus:outline-none
        focus:ring-2
        focus:ring-[#095bb0]
        focus:ring-offset-2
        ${className}
      `}
    >
      {text}
    </button>
  );
}

export default SubmitButton;