import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface PantryInputProps {
  onAddItem: (item: string) => void;
  pantryItems: string[];
  onRemoveItem: (item: string) => void;
}

export const PantryInput: React.FC<PantryInputProps> = ({ onAddItem, pantryItems, onRemoveItem }) => {
  const [inputValue, setInputValue] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      onAddItem(inputValue.trim());
      setInputValue('');
    }
  };

  return (
    <div className="w-full max-w-md mx-auto mb-8">
      <form onSubmit={handleAdd} className="relative flex items-center mb-4">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Add ingredients (e.g., Gin, Lemon Juice)..."
          className="w-full px-4 py-3 rounded-full border-2 border-thirsti-secondary focus:outline-none focus:ring-2 focus:ring-thirsti-primary text-lg shadow-sm"
        />
        <button
          type="submit"
          className="absolute right-2 p-2 bg-thirsti-primary text-white rounded-full hover:bg-red-500 transition-colors"
        >
          <Plus size={20} />
        </button>
      </form>

      <div className="flex flex-wrap gap-2 justify-center min-h-[40px]">
        <AnimatePresence>
          {pantryItems.map((item) => (
            <motion.span
              key={item}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="px-4 py-1 bg-white border border-thirsti-secondary text-thirsti-dark rounded-full flex items-center gap-2 shadow-sm"
            >
              {item}
              <button
                onClick={() => onRemoveItem(item)}
                className="text-thirsti-primary hover:text-red-700"
              >
                <X size={14} />
              </button>
            </motion.span>
          ))}
        </AnimatePresence>
        {pantryItems.length === 0 && (
          <p className="text-gray-400 italic text-sm">Your pantry is empty. Add some items above!</p>
        )}
      </div>
    </div>
  );
};

