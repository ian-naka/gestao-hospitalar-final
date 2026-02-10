import { useState, useEffect } from 'react';
import bus from '../../utils/bus';

function Message() {
  const [visibility, setVisibility] = useState(false);
  const [message, setMessage] = useState('');
  const [type, setType] = useState('');

  useEffect(() => {
    bus.addListener('flash', (data) => {
      setVisibility(true);
      setMessage(data.message);
      setType(data.type);

      setTimeout(() => {
        setVisibility(false);
      }, 4000);
    });
  }, []);

  if (!visibility) return null;

  return (
    <div
      className={`
        fixed top-8 left-1/2 transform -translate-x-1/2 z-50 
        px-8 py-3 rounded-lg shadow-xl border border-opacity-20
        flex items-center justify-center text-center min-w-[300px]
        transition-all duration-300 ease-in-out
        ${
          type === 'error'
            ? 'bg-red-100 border-red-400 text-red-800'
            : 'bg-green-100 border-green-400 text-green-800'
        }
      `}
    >
      <p className="font-medium">{message}</p>
    </div>
  );
}

export default Message;