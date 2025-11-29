export interface Ingredient {
  ingredient: string;
  amount: string;
}

export interface Drink {
  name: string;
  liquorType: string;
  ingredients: Ingredient[];
  instructions: string;
}
