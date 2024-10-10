import React, { useState } from 'react';
import { Send } from 'lucide-react';

interface InputFormProps {
  onSubmit: (description: string) => void;
}

const InputForm: React.FC<InputFormProps> = ({ onSubmit }) => {
  const [description, setDescription] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (description.trim()) {
      onSubmit(description.trim());
      setDescription('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mb-6">
      <div className="relative">
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe the image you want to generate"
          className="w-full p-3 pr-12 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <button
          type="submit"
          className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-indigo-600 text-white p-2 rounded-md hover:bg-indigo-700 transition duration-300"
        >
          <Send size={20} />
        </button>
      </div>
      <p className="mt-2 text-sm text-gray-600">
        Tip: Be specific about the subject, style, and details you want in your image.
      </p>
    </form>
  );
};

export default InputForm;