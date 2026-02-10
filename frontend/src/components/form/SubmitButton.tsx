interface SubmitButtonProps {
  text: string;
}

function SubmitButton({ text }: SubmitButtonProps) {
  return (
    <button
      type="submit"
      className="w-full mt-4 bg-[oklch(28.2%_0.091_267.935)] text-white font-bold py-3 rounded-lg hover:bg-blue-950 transition-colors shadow-md text-lg cursor-pointer flex justify-center items-center"
    >
      {text}
    </button>
  );
}

export default SubmitButton;