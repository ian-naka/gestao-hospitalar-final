interface InputProps {
  type: string;
  text: string; 
  name: string;
  placeholder?: string;
  handleOnChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  value?: string | number;
  multiple?: boolean;
  maxLength?: number; 
}

function Input({ type, text, name, placeholder, handleOnChange, value, multiple, maxLength }: InputProps) {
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
        multiple={multiple}
        maxLength={maxLength} 
        className="p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-transparent transition-all shadow-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
      />
    </div>
  );
}

export default Input;