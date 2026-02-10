interface InputProps {
  type: string;
  text: string; 
  name: string;
  placeholder: string;
  handleOnChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  value?: string | number;
}

function Input({ type, text, name, placeholder, handleOnChange, value }: InputProps) {
  return (
    <div className="flex flex-col mb-4">
      <label 
        htmlFor={name} 
        className="mb-2 font-bold text-sm text-gray-600"
      >
        {text}
      </label>
      <input
        type={type}
        name={name}
        id={name}
        placeholder={placeholder}
        onChange={handleOnChange}
        value={value}
        className="p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-transparent transition-all shadow-sm"
      />
    </div>
  );
}

export default Input;