import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

interface CategoryManagerProps {
  categories: string[];
  onCategoriesChange: (categories: string[]) => void;
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
}

export const CategoryManager = ({
  categories,
  onCategoriesChange,
  selectedCategory,
  onSelectCategory,
}: CategoryManagerProps) => {
  const [newCategory, setNewCategory] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const handleAddCategory = () => {
    if (newCategory.trim() && !categories.includes(newCategory.trim().toLowerCase())) {
      onCategoriesChange([...categories, newCategory.trim().toLowerCase()]);
      setNewCategory("");
      setIsAdding(false);
    }
  };

  const handleDeleteCategory = (category: string) => {
    if (categories.length > 1) {
      onCategoriesChange(categories.filter(c => c !== category));
      if (selectedCategory === category) {
        onSelectCategory("");
      }
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label>Category *</Label>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => setIsAdding(!isAdding)}
          className="h-7 text-xs"
        >
          <Plus className="h-3 w-3 mr-1" />
          Add Category
        </Button>
      </div>

      {isAdding && (
        <Card className="p-3 bg-muted/50 border-dashed">
          <div className="flex gap-2">
            <Input
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="Enter category name"
              className="h-8 text-sm"
              onKeyPress={(e) => e.key === "Enter" && handleAddCategory()}
            />
            <Button
              type="button"
              size="sm"
              onClick={handleAddCategory}
              className="h-8"
            >
              Add
            </Button>
          </div>
        </Card>
      )}

      <div className="flex flex-wrap gap-2">
        {categories.map((category) => (
          <Badge
            key={category}
            variant={selectedCategory === category ? "default" : "outline"}
            className="cursor-pointer capitalize text-sm py-1.5 px-3 hover:scale-105 transition-transform group"
            onClick={() => onSelectCategory(category)}
          >
            <span>{category}</span>
            {categories.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteCategory(category);
                }}
                className="ml-2 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </Badge>
        ))}
      </div>
    </div>
  );
};
