import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Check, Palette } from 'lucide-react';
import { useTheme, themes, type ThemeName } from '@/contexts/ThemeContext';
import { useToast } from '@/hooks/use-toast';

export const ThemeSettingsTab = () => {
  const { currentTheme, setTheme } = useTheme();
  const { toast } = useToast();

  const handleSelect = (name: ThemeName) => {
    setTheme(name);
    toast({
      title: 'Theme Applied',
      description: `Switched to ${themes.find((t) => t.name === name)?.label}`,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Palette className="h-5 w-5" />
          Dashboard Themes
        </CardTitle>
        <CardDescription>
          Choose a colour theme for the entire Admin dashboard. Changes apply instantly.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 sm:grid-cols-2">
          {themes.map((theme) => {
            const isActive = currentTheme === theme.name;
            return (
              <button
                key={theme.name}
                onClick={() => handleSelect(theme.name)}
                className={`group relative rounded-lg border-2 p-4 text-left transition-all hover:shadow-md ${
                  isActive
                    ? 'border-primary ring-2 ring-primary/30'
                    : 'border-border hover:border-primary/40'
                }`}
              >
                {isActive && (
                  <div className="absolute top-3 right-3">
                    <Badge variant="default" className="gap-1 text-xs">
                      <Check className="h-3 w-3" /> Active
                    </Badge>
                  </div>
                )}

                {/* Colour preview swatches */}
                <div className="flex gap-2 mb-3">
                  <div
                    className="h-10 w-10 rounded-md shadow-sm"
                    style={{ backgroundColor: `hsl(${theme.preview.primary})` }}
                  />
                  <div
                    className="h-10 w-10 rounded-md shadow-sm"
                    style={{ backgroundColor: `hsl(${theme.preview.accent})` }}
                  />
                  <div
                    className="h-10 w-10 rounded-md shadow-sm"
                    style={{ backgroundColor: `hsl(${theme.preview.sidebar})` }}
                  />
                </div>

                <h3 className="font-semibold text-foreground">{theme.label}</h3>
                <p className="text-sm text-muted-foreground mt-1">{theme.description}</p>
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};
