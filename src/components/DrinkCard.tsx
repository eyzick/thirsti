import React, { useState } from 'react';
import { Drink, Ingredient } from '../types';
import { motion } from 'framer-motion';
import { Check, AlertCircle, RotateCcw } from 'lucide-react';

interface DrinkCardProps {
  drink: Drink;
  ownedIngredients: string[];
  missingIngredients: Ingredient[];
}

export const DrinkCard: React.FC<DrinkCardProps> = ({ drink, ownedIngredients, missingIngredients }) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const isMakeable = missingIngredients.length === 0;

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  return (
    <div className="h-[320px] perspective-1000 group cursor-pointer" onClick={handleFlip}>
      <motion.div
        initial={false}
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.6, type: "spring", stiffness: 260, damping: 20 }}
        style={{ transformStyle: 'preserve-3d' }}
        className="relative w-full h-full"
      >
        {/* Front of Card */}
        <div className={`absolute w-full h-full backface-hidden rounded-2xl shadow-lg border-2 p-6 flex flex-col justify-between transition-colors ${
            isMakeable ? 'bg-white border-thirsti-secondary' : 'bg-gray-50 border-gray-200'
          } hover:shadow-xl`}
          style={{ backfaceVisibility: 'hidden' }}
        >
          <div>
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-bold text-thirsti-dark">{drink.name}</h3>
                <span className="text-sm text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">{drink.liquorType}</span>
              </div>
              {isMakeable ? (
                <div className="bg-green-100 p-2 rounded-full text-green-600 shrink-0">
                  <Check size={20} />
                </div>
              ) : (
                <div className="bg-yellow-100 p-2 rounded-full text-yellow-600 shrink-0" title={`${missingIngredients.length} missing`}>
                  <AlertCircle size={20} />
                </div>
              )}
            </div>

            <div className="space-y-2 overflow-y-auto max-h-[160px] scrollbar-thin">
              <p className="font-semibold text-sm text-gray-600">Ingredients:</p>
              <ul className="text-sm space-y-1">
                {drink.ingredients.map((ing, idx) => {
                  const isMissing = missingIngredients.some(mi => mi.ingredient === ing.ingredient);
                  return (
                    <li key={idx} className={`flex justify-between ${isMissing ? 'text-gray-400' : 'text-thirsti-dark font-medium'}`}>
                      <span>{ing.ingredient}</span>
                      <span className="text-gray-500 text-xs">{ing.amount}</span>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
          
          <div className="text-center mt-2 text-gray-400 text-xs flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
             <RotateCcw size={12} /> Tap for instructions
          </div>
        </div>

        {/* Back of Card */}
        <div 
          className="absolute w-full h-full backface-hidden rounded-2xl shadow-lg border-2 border-thirsti-primary bg-white p-6 flex flex-col"
          style={{ 
            backfaceVisibility: 'hidden', 
            transform: 'rotateY(180deg)' 
          }}
        >
          <div className="flex justify-between items-center mb-4">
             <h3 className="text-xl font-bold text-thirsti-dark">Instructions</h3>
             <button className="text-thirsti-primary hover:text-thirsti-dark">
                <RotateCcw size={20} />
             </button>
          </div>
          
          <div className="flex-grow overflow-y-auto scrollbar-thin prose prose-sm">
            <p className="text-gray-700 leading-relaxed">
              {drink.instructions || "No instructions available."}
            </p>
          </div>

          <div className="mt-4 pt-4 border-t border-gray-100">
              <div className="text-xs text-gray-500 font-semibold uppercase tracking-wide">Glassware Recommendation</div>
              <div className="text-sm text-thirsti-dark">
                  {/* Naive extraction or just general text */}
                  {drink.instructions?.toLowerCase().includes('martini') ? 'Martini Glass' : 
                   drink.instructions?.toLowerCase().includes('coupe') ? 'Coupe Glass' :
                   drink.instructions?.toLowerCase().includes('rocks') ? 'Rocks Glass' : 
                   drink.instructions?.toLowerCase().includes('highball') ? 'Highball Glass' : 'Standard Glass'}
              </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
