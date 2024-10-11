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
    // Simulating API call for translation and prompt generation
    await new Promise((resolve) => setTimeout(resolve, 1500));
    
    // Simulated translation (in a real app, you'd use a translation API)
    const translatedDescription = description; // Assume it's already in English for this example

    const aspectRatios = ['--ar 16:9', '--ar 4:3', '--ar 1:1', '--ar 9:16'];
    const versions = ['--v 5', '--v 5.1', '--v 5.2', '--niji 5'];
    const qualities = ['--q 2', '--q .5', '--q 1'];
    const styles = [
      'ultra-realistic, photorealistic, 8k, highly detailed',
      'oil painting, impressionist style, vibrant colors',
      'digital art, concept art, fantasy style',
      'cinematic, dramatic lighting, movie still'
    ];

    const generatedPrompts = aspectRatios.map((ar, index) => {
      const style = styles[index];
      const version = versions[Math.floor(Math.random() * versions.length)];
      const quality = qualities[Math.floor(Math.random() * qualities.length)];
      return `${translatedDescription}, ${style}. ${ar} ${version} ${quality}`;
    });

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
        <p className="text-lg text-indigo-600">Transform your ideas into inspiring Midjourney prompts</p>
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