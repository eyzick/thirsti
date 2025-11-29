import React, { useState, useMemo } from 'react';
import drinksData from './data/drinks.json';
import { Drink, Ingredient } from './types';
import { PantryInput } from './components/PantryInput';
import { DrinkCard } from './components/DrinkCard';
import { motion } from 'framer-motion';
import { Filter, Settings2, ChevronDown } from 'lucide-react';

const QUICK_ADD_CATEGORIES = {
  spirits: ["Vodka", "Gin", "Rum", "Whiskey", "Tequila", "Bourbon", "Brandy", "Scotch", "Vermouth", "Cointreau", "Campari"],
  mixers: ["Soda Water", "Tonic Water", "Cola", "Ginger Beer", "Orange Juice", "Cranberry Juice", "Pineapple Juice", "Grapefruit Juice", "Tomato Juice", "Coffee"],
  fresh: ["Lemon Juice", "Lime Juice", "Mint Leaves", "Lemon", "Lime", "Orange", "Egg White", "Cream", "Basil"],
  sweeteners: ["Simple Syrup", "Sugar", "Honey Syrup", "Grenadine", "Agave Syrup", "Maple Syrup", "Bitters"]
};

type CategoryKey = keyof typeof QUICK_ADD_CATEGORIES;

function App() {
  const [pantryItems, setPantryItems] = useState<string[]>([]);
  const [selectedLiquor, setSelectedLiquor] = useState<string | null>(null);
  
  // Quick Add Tabs
  const [activeTab, setActiveTab] = useState<CategoryKey>('spirits');

  // Pagination
  const [visibleCount, setVisibleCount] = useState(15);

  // Toggles
  const [strictMode, setStrictMode] = useState(false); // true = exact string match required
  const [showOnlyMakeable, setShowOnlyMakeable] = useState(false); // true = only show 100% matches

  const allLiquorTypes = useMemo(() => {
    const types = new Set(drinksData.map((d) => d.liquorType));
    return Array.from(types).sort();
  }, []);

  const handleAddPantryItem = (item: string) => {
    if (!pantryItems.some(i => i.toLowerCase() === item.toLowerCase())) {
      setPantryItems([...pantryItems, item]);
    }
  };

  const handleRemovePantryItem = (item: string) => {
    setPantryItems(pantryItems.filter(i => i !== item));
  };

  const handleToggleItem = (item: string) => {
    if (pantryItems.some(i => i.toLowerCase() === item.toLowerCase())) {
       // Remove specific item (case insensitive find)
       setPantryItems(pantryItems.filter(i => i.toLowerCase() !== item.toLowerCase()));
    } else {
       setPantryItems([...pantryItems, item]);
    }
  };

  const processedDrinks = useMemo(() => {
    return drinksData.map(drink => {
      const missingIngredients: Ingredient[] = [];
      const ownedIngredients: string[] = [];

      drink.ingredients.forEach(ing => {
        const ingName = ing.ingredient.toLowerCase();
        
        const match = pantryItems.some(pantryItem => {
          const pItem = pantryItem.toLowerCase();
          if (strictMode) {
            // Exact match (case insensitive)
            return ingName === pItem;
          } else {
            // Loose matching: checks if pantry item is part of ingredient name or vice versa
            return ingName.includes(pItem) || pItem.includes(ingName);
          }
        });

        if (match) {
          ownedIngredients.push(ing.ingredient);
        } else {
          missingIngredients.push(ing);
        }
      });

      return {
        ...drink,
        missingIngredients,
        ownedIngredients,
        matchPercentage: ownedIngredients.length / drink.ingredients.length
      };
    });
  }, [pantryItems, strictMode]);

  const filteredDrinks = useMemo(() => {
    let filtered = processedDrinks;

    if (selectedLiquor) {
      filtered = filtered.filter(d => d.liquorType === selectedLiquor);
    }

    if (pantryItems.length > 0) {
       if (showOnlyMakeable) {
          filtered = filtered.filter(d => d.missingIngredients.length === 0);
       } else {
          filtered = filtered.filter(d => d.matchPercentage > 0);
       }
       
       // Sort: 1. Makeable (missing 0), 2. Match percentage desc
       filtered.sort((a, b) => {
         if (a.missingIngredients.length === 0 && b.missingIngredients.length > 0) return -1;
         if (a.missingIngredients.length > 0 && b.missingIngredients.length === 0) return 1;
         return b.matchPercentage - a.matchPercentage;
       });
    } else {
      // No pantry items: sort by name
      filtered.sort((a, b) => a.name.localeCompare(b.name));
    }

    return filtered;
  }, [processedDrinks, selectedLiquor, pantryItems, showOnlyMakeable]);

  const displayedDrinks = filteredDrinks.slice(0, visibleCount);

  return (
    <div className="min-h-screen bg-thirsti-light p-8 pb-20">
      <header className="text-center mb-12">
        <motion.h1 
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-5xl font-black text-thirsti-primary mb-2 tracking-tight"
        >
          Thirsti
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-gray-500 text-lg"
        >
          What's in your cabinet? Let's mix something up.
        </motion.p>
      </header>

      <section className="max-w-3xl mx-auto mb-8 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="flex border-b border-gray-100 overflow-x-auto scrollbar-hide">
          {(Object.keys(QUICK_ADD_CATEGORIES) as CategoryKey[]).map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveTab(cat)}
              className={`flex-1 py-4 px-6 text-sm font-bold uppercase tracking-wider transition-colors whitespace-nowrap ${
                activeTab === cat 
                  ? 'bg-white text-thirsti-primary border-b-2 border-thirsti-primary' 
                  : 'bg-gray-50 text-gray-400 hover:text-gray-600 hover:bg-gray-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        
        <div className="p-6">
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
             {QUICK_ADD_CATEGORIES[activeTab].map(item => {
               const isSelected = pantryItems.some(i => i.toLowerCase() === item.toLowerCase());
               return (
                 <label key={item} className={`cursor-pointer flex items-center justify-center px-3 py-2 rounded-lg border text-sm font-medium transition-all text-center ${
                   isSelected 
                     ? 'bg-thirsti-secondary/10 border-thirsti-secondary text-thirsti-secondary' 
                     : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                 }`}>
                   <input 
                     type="checkbox" 
                     className="hidden" 
                     checked={isSelected}
                     onChange={() => handleToggleItem(item)}
                   />
                   {item}
                 </label>
               )
             })}
          </div>
        </div>
      </section>

      <section>
        <PantryInput 
          onAddItem={handleAddPantryItem} 
          pantryItems={pantryItems} 
          onRemoveItem={handleRemovePantryItem} 
        />
      </section>

      <section className="max-w-6xl mx-auto mb-8 space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          {/* Liquor Filters */}
          <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-2 scrollbar-hide">
            <Filter size={20} className="text-gray-400 shrink-0" />
            <button
              onClick={() => setSelectedLiquor(null)}
              className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors ${
                selectedLiquor === null 
                  ? 'bg-thirsti-dark text-white' 
                  : 'bg-white text-gray-600 hover:bg-gray-100'
              }`}
            >
              All Spirits
            </button>
            {allLiquorTypes.map(type => (
              <button
                key={type}
                onClick={() => setSelectedLiquor(type)}
                className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors ${
                  selectedLiquor === type 
                    ? 'bg-thirsti-primary text-white' 
                    : 'bg-white text-gray-600 hover:bg-gray-100'
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          {/* Match Settings */}
          <div className="flex items-center gap-4 bg-white px-4 py-2 rounded-full border border-gray-200 shadow-sm">
             <Settings2 size={18} className="text-gray-400" />
             
             <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
               <input 
                 type="checkbox" 
                 checked={strictMode} 
                 onChange={(e) => setStrictMode(e.target.checked)}
                 className="rounded text-thirsti-primary focus:ring-thirsti-primary"
               />
               Strict Matching
             </label>
             
             <div className="w-px h-4 bg-gray-200"></div>

             <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
               <input 
                 type="checkbox" 
                 checked={showOnlyMakeable} 
                 onChange={(e) => setShowOnlyMakeable(e.target.checked)}
                 className="rounded text-thirsti-primary focus:ring-thirsti-primary"
               />
               Makeable Only
             </label>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto">
        {pantryItems.length > 0 && filteredDrinks.length === 0 ? (
           <div className="text-center py-20">
             <p className="text-2xl text-gray-400">No matching drinks found.</p>
             <p className="text-gray-400 mt-2">Try disabling "Strict Matching" or "Makeable Only" to see more results.</p>
           </div>
        ) : (
          <>
            <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
              {displayedDrinks.map(drink => (
                <DrinkCard 
                  key={drink.name} 
                  drink={drink} 
                  ownedIngredients={drink.ownedIngredients}
                  missingIngredients={drink.missingIngredients}
                />
              ))}
            </motion.div>

            {filteredDrinks.length > visibleCount && (
              <div className="text-center">
                <button
                  onClick={() => setVisibleCount(prev => prev + 15)}
                  className="px-8 py-3 bg-white border-2 border-thirsti-secondary text-thirsti-dark font-bold rounded-full hover:bg-thirsti-secondary hover:text-white transition-colors shadow-sm flex items-center gap-2 mx-auto"
                >
                  Load More <ChevronDown size={20} />
                </button>
                <p className="text-gray-400 text-sm mt-2">
                  Showing {visibleCount} of {filteredDrinks.length} drinks
                </p>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}

export default App;
