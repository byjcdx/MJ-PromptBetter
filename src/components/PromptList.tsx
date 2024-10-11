import React from 'react';
import { Copy, ThumbsUp, ThumbsDown } from 'lucide-react';

interface PromptListProps {
  prompts: string[];
}

const PromptList: React.FC<PromptListProps> = ({ prompts }) => {
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="space-y-4">
      {prompts.map((prompt, index) => (
        <div key={index} className="bg-gray-50 p-4 rounded-md shadow">
          <p className="text-gray-800 mb-2 break-words">{prompt}</p>
          <div className="flex justify-between items-center">
            <button
              onClick={() => copyToClipboard(prompt)}
              className="text-indigo-600 hover:text-indigo-800 transition duration-300 flex items-center"
            >
              <Copy size={16} className="mr-1" /> Copy
            </button>
            <div className="flex space-x-2">
              <button className="text-green-600 hover:text-green-800 transition duration-300">
                <ThumbsUp size={16} />
              </button>
              <button className="text-red-600 hover:text-red-800 transition duration-300">
                <ThumbsDown size={16} />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default PromptList;