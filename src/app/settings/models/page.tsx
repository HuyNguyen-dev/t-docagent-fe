"use client";

import { Button } from "@/components/ui/button";
import { useState, useCallback, useEffect } from "react";
import { DefaultView } from "./components/default-view";
import { SchemaDiscoveryView } from "./components/schema-discovery-view";
import { ExtractionView } from "./components/extraction-view";
import { EmbeddingView } from "./components/embedding-view";
import { RerankingView } from "./components/reranking-view";
import { useGetLlmConfig } from "./hooks/use-setting-models";
import { BrainCircuit } from "lucide-react";
import DialogConfirm from "@/components/custom/dialog-confirm";

type ModelConfigView =
  | "default"
  | "schema_discovery"
  | "extraction"
  | "embedding"
  | "reranking";

export default function SettingsModelsPage() {
  const [currentView, setCurrentView] = useState<ModelConfigView>(
    "default"
  );
  const [isDirty, setIsDirty] = useState<boolean>(false);
  const [pendingView, setPendingView] = useState<ModelConfigView | null>(null);
  const [showLeaveDialog, setShowLeaveDialog] = useState<boolean>(false);
  
  const { extraction, isPendingGetLlmConfig, schema_discovery, dataLlmConfigDefault, embedding, reranking } = useGetLlmConfig();

  // Handle dirty state changes from child components
  const handleDirtyChange = useCallback((dirty: boolean, sourceView?: string) => {
    // Only update dirty state if it's from the currently active view
    if (!sourceView || sourceView === currentView) {
      setIsDirty(dirty);
    }
  }, [currentView]);

  // Handle tab switching with dirty state check
  const handleTabSwitch = useCallback((newView: ModelConfigView) => {
    if (isDirty) {
      setPendingView(newView);
      setShowLeaveDialog(true);
    } else {
      setCurrentView(newView);
    }
  }, [isDirty]);

  // Handle leaving without saving
  const handleLeaveWithoutSaving = useCallback(() => {
    // Reset form to original data before switching tabs
    if (currentView === "default") {
      // Trigger form reset for default view
      window.dispatchEvent(new CustomEvent('resetFormToOriginalData'));
    } else if (["schema_discovery", "extraction", "embedding", "reranking"].includes(currentView)) {
      // Trigger form reset for other views
      window.dispatchEvent(new CustomEvent('resetFormToOriginalData'));
    }
    
    // Reset dirty state immediately
    setIsDirty(false);
    
    if (pendingView) {
      setCurrentView(pendingView);
    }
    setPendingView(null);
    setShowLeaveDialog(false);
  }, [pendingView, currentView]);

  // Handle cancel leaving
  const handleCancelLeave = useCallback(() => {
    setPendingView(null);
    setShowLeaveDialog(false);
  }, []);

  // Listen for form reset completion to ensure dirty state is properly reset
  useEffect(() => {
    const handleFormResetComplete = () => {
      // Small delay to ensure form reset is complete
      setTimeout(() => {
        setIsDirty(false);
      }, 100);
    };

    window.addEventListener('formResetComplete', handleFormResetComplete);
    
    return () => {
      window.removeEventListener('formResetComplete', handleFormResetComplete);
    };
  }, []);

  const buttonClass =
    "min-w-[140px] md:min-w-[140px] max-w-[140px] font-medium whitespace-nowrap rounded transition-colors duration-200";

  return (
    <div className="flex justify-center items-start w-full p-6">
      <div className="w-full max-w-5xl">
        <div className="flex flex-col gap-3">
           <div className="flex flex-col gap-3">
            <div className="flex items-center justify-center mb-2">
              <BrainCircuit size={40} strokeWidth={2} color="#1a5c78" />
              <h1 className="ml-2 text-4xl font-bold text-gray-800 dark:text-gray-300">
                Model Configuration
              </h1>
            </div>
            <p className="text-gray-600 dark:text-gray-500 text-center">
              Configure the models for the document understanding process.
            </p>
          </div>

          <div className="flex flex-wrap items-end gap-6 justify-center">
            {/* Button: Default */}
            <Button
              aria-pressed={currentView === "default"}
              variant={currentView === "default" ? "default" : "outline"}
              className={buttonClass}
              onClick={() => handleTabSwitch("default")}
              title="Set default view">
              Default
            </Button>

            {/* Block: Document Understanding */}
            <div className="flex flex-col items-center space-y-2">
              <div className="flex items-center w-full">
                <hr className="flex-grow border-gray-300" />
                <span className="px-2 text-sm text-gray-800 whitespace-nowrap">
                  Document Understanding
                </span>
                <hr className="flex-grow border-gray-300" />
              </div>
              <div className="flex gap-2">
                <Button
                  aria-pressed={currentView === "schema_discovery"}
                  variant={
                    currentView === "schema_discovery" ? "default" : "outline"
                  }
                  className={buttonClass}
                  onClick={() => handleTabSwitch("schema_discovery")}
                  title="Configure schema discovery">
                  Schema Discovery
                </Button>
                <Button
                  aria-pressed={currentView === "extraction"}
                  variant={currentView === "extraction" ? "default" : "outline"}
                  className={buttonClass}
                  onClick={() => handleTabSwitch("extraction")}
                  title="Configure extraction">
                  Extraction
                </Button>
              </div>
            </div>

            {/* Block: Knowledge Base */}
            <div className="flex flex-col items-center space-y-2">
              <div className="flex items-center w-full">
                <hr className="flex-grow border-gray-300" />
                <span className="px-2 text-sm text-gray-800 whitespace-nowrap">
                  Knowledge Base
                </span>
                <hr className="flex-grow border-gray-300" />
              </div>
              <div className="flex gap-2">
                <Button
                  aria-pressed={currentView === "embedding"}
                  variant={currentView === "embedding" ? "default" : "outline"}
                  className={buttonClass}
                  onClick={() => handleTabSwitch("embedding")}
                  title="Configure embedding">
                  Embedding
                </Button>
                <Button
                  aria-pressed={currentView === "reranking"}
                  variant={currentView === "reranking" ? "default" : "outline"}
                  className={buttonClass}
                  onClick={() => handleTabSwitch("reranking")}
                  title="Configure reranking">
                  Reranking
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Views: keep mounted, toggle visibility using `hidden` */}
        <div className="mt-6 transition-all duration-300 ease-in-out">
          <div hidden={currentView !== "default"}>
            <DefaultView 
              dataLlmConfigDefault={dataLlmConfigDefault} 
              isPendingGetLlmConfig={isPendingGetLlmConfig}
              onDirtyChange={(dirty) => handleDirtyChange(dirty, 'default')}
            />
          </div>
          <div hidden={currentView !== "schema_discovery"}>
            <SchemaDiscoveryView 
              schema_discovery={schema_discovery} 
              isPendingGetLlmConfig={isPendingGetLlmConfig}
              onDirtyChange={(dirty) => handleDirtyChange(dirty, 'schema_discovery')}
            />
          </div>
          <div hidden={currentView !== "extraction"}>
            <ExtractionView 
              extraction={extraction} 
              isPendingGetLlmConfig={isPendingGetLlmConfig}
              onDirtyChange={(dirty) => handleDirtyChange(dirty, 'extraction')}
            />
          </div>
          <div hidden={currentView !== "embedding"}>
            <EmbeddingView 
              embedding={embedding} 
              isPendingGetLlmConfig={isPendingGetLlmConfig}
              onDirtyChange={(dirty) => handleDirtyChange(dirty, 'embedding')}

            />
          </div>
          <div hidden={currentView !== "reranking"}>
            <RerankingView 
              reranking={reranking} 
              isPendingGetLlmConfig={isPendingGetLlmConfig}
              onDirtyChange={(dirty) => handleDirtyChange(dirty, 'reranking')}

            />
          </div>
        </div>

        {/* Leave confirmation dialog */}
        <DialogConfirm
          open={showLeaveDialog}
          onOpenChange={setShowLeaveDialog}
          type="warning"
          title="Unsaved Changes"
          description="You have unsaved changes. Are you sure you want to leave without saving? Your changes will be lost."
          confirmText="Leave Without Saving"
          cancelText="Cancel"
          onConfirm={handleLeaveWithoutSaving}
          onCancel={handleCancelLeave}
          confirmVariant="destructive"
        />
      </div>
    </div>
  );
}
