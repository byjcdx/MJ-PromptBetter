import React, { useState } from 'react';
import { Wand2 } from 'lucide-react';
import InputForm from './components/InputForm';
import PromptList from './components/PromptList';
import LoadingSpinner from './components/LoadingSpinner';

function App() {
  const [prompts, setPrompts] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const generatePrompts = async (description: string) => {
    setIsLoading(true);
    // Simulating API call
    await new Promise((resolve) => setTimeout(resolve, 1500));
    const generatedPrompts = [
      `A ${description} with vibrant colors and intricate details, 4K resolution, cinematic lighting`,
      `Surreal interpretation of ${description}, dreamlike atmosphere, Salvador Dali style`,
      `Minimalist ${description}, clean lines, monochromatic palette, negative space`,
      `${description} in the style of a Renaissance painting, rich textures, dramatic lighting`,
    ];
    setPrompts(generatedPrompts);
    setIsLoading(false);
  };

  const handleRegenerate = () => {
    setPrompts([]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 to-indigo-200 flex flex-col items-center justify-center p-4">
      <header className="mb-8 text-center">
        <h1 className="text-4xl font-bold text-indigo-800 mb-2">Midjourney Prompt Generator</h1>
        <p className="text-lg text-indigo-600">Transform your ideas into inspiring image prompts</p>
      </header>
      <main className="w-full max-w-2xl bg-white rounded-lg shadow-xl p-6">
        <InputForm onSubmit={generatePrompts} />
        {isLoading ? (
          <LoadingSpinner />
        ) : (
          prompts.length > 0 && (
            <>
              <PromptList prompts={prompts} />
              <button
                onClick={handleRegenerate}
                className="mt-4 w-full bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 transition duration-300 flex items-center justify-center"
              >
                <Wand2 className="mr-2" size={20} />
                Regenerate Prompts
              </button>
            </>
          )
        )}
      </main>
    </div>
  );
}

export default App;