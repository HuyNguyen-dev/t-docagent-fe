"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import LoadingContent from "@/components/custom/loading-content";
import { Scope, Scopes } from "@/types/api-keys";
import { useScopes } from "../api-keys/hooks/use-api-keys";

interface ScopeSelectionProps {
  selectedScopes: string[];
  onScopeChange: (scopes: string[]) => void;
}

export default function ScopeSelection({
  selectedScopes,
  onScopeChange,
}: ScopeSelectionProps) {
  const { data, isLoading } = useScopes();
  const handleScopeToggle = (scopeId: string) => {
    const newSelectedScopes = selectedScopes.includes(scopeId)
      ? selectedScopes.filter((id) => id !== scopeId)
      : [...selectedScopes, scopeId];
    onScopeChange(newSelectedScopes);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingContent />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border rounded-md p-4">
        {data &&
          data?.map((category: Scopes) => (
            <div key={category.id} className="flex flex-col gap-2">
              <div className="flex items-center">
                <div className="text-2xl">{category.icon}</div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                  {category.description}
                </h3>
              </div>

              <div className="grid gap-4 grid-cols-2">
                {category.scopes.map((option: Scope) => (
                  <Card
                    key={option.id}
                    onClick={() => handleScopeToggle(option.id)}
                    className={`p-4 border dark:border-gray-700 cursor-pointer transition-colors hover:border-primary/50 dark:hover:border-primary/60 hover:shadow-md ${
                      selectedScopes.includes(option.id)
                        ? "bg-blue-50 border-blue-200 dark:bg-blue-900/10 dark:border-blue-800"
                        : "bg-white dark:bg-gray-900"
                    }`}>
                    <CardContent className="p-0">
                      <div
                        className="flex items-start space-x-3"
                        onClick={(e) => e.stopPropagation()}>
                        <Checkbox
                          id={option.id}
                          checked={selectedScopes.includes(option.id)}
                          onCheckedChange={() => handleScopeToggle(option.id)}
                          className="mt-1"
                        />
                        <label
                          htmlFor={option.id}
                          className="flex-1 space-y-2 cursor-pointer">
                          <div className="flex items-center justify-between">
                            <div
                              className={`text-sm font-medium ${
                                selectedScopes.includes(option.id)
                                  ? "text-blue-900 dark:text-blue-100"
                                  : "text-gray-900 dark:text-gray-100"
                              }`}>
                              {option.title}
                            </div>
                            <Badge
                              className={`text-xs ${
                                selectedScopes.includes(option.id)
                                  ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-200"
                                  : "bg-gray-100 text-gray-800"
                              }`}
                              variant="outline">
                              {option.id}
                            </Badge>
                          </div>
                          <div
                            className={`text-sm cursor-pointer ${
                              selectedScopes.includes(option.id)
                                ? "text-blue-800 dark:text-blue-300"
                                : "text-gray-600 dark:text-gray-400"
                            }`}>
                            {option.description}
                          </div>
                        </label>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}
