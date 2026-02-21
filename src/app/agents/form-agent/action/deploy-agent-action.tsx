import { Plus, Search, ChevronDown, RefreshCcw } from "lucide-react";
import { FunctionComponent, useState } from "react";
import { ActionAgent, DeployAgentActionProps } from "@/types/agent";
import { Button } from "@/components/ui/button";
import ActionItem from "./components/action-item";
import { useActionManagement } from "./hooks/use-action-management";
import { useActionSearch } from "./hooks/use-action-search";
import { ListDocumentDashboardData } from "@/types/document-type";
import { ApiResponse } from "@/lib/axios";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const DeployAgentAction: FunctionComponent<DeployAgentActionProps> = ({
  setIsValidateAction,
  setDataActions,
  dataActionDetail
}) => {
  const [showContentAddAction, setShowContentAddAction] =
    useState<boolean>(false);

  const {
    showSearchInput,
    setShowSearchInput,
    apiData,
    isFetchingNextPage,
    isViewMoreDisabled,
    shouldShowLoading,
    isError,
    searchParams,
    handleSearchInputChange,
    handleViewMoreChange,
    setSearchParams,
    refetchAction,
    isFetchingAction,
  } = useActionSearch();

  const {
    expandedActions,
    expandedAddedActions,
    addedActions,
    actions,
    userSelections,
    setAddedActions,
    toggleActionExpansion,
    toggleAddedActionExpansion,
    handleSubActionChange,
    removeAddedAction,
    toggleActionChoice,
  } = useActionManagement({
    dataActionDetail,
    setDataActions,
    setIsValidateAction,
    apiData: apiData as ApiResponse<ListDocumentDashboardData<ActionAgent>>,
    searchParams,
  });

  const handleAddToAgent = () => {
    const selectedActions = actions.filter(
      (action) => userSelections[action.id!]?.isChoose
    );

    setAddedActions(selectedActions);
    setShowContentAddAction(false);
    setIsValidateAction(selectedActions.length > 0);
    setDataActions(selectedActions);
    setSearchParams("");
  };
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-3 overflow-hidden">
      <div>
        <div>
          <div className="border border-gray-300 rounded-lg cursor-pointer">
            {!showContentAddAction ? (
              <div className="flex p-3 items-center justify-start space-x-2 text-gray-600 dark:text-gray-500">
                <div
                  onClick={() => setShowContentAddAction(!showContentAddAction)}
                  className="group w-8 h-8 border border-gray-400 hover:border-gray-800 hover:bg-gray-800 rounded-full flex items-center justify-center">
                  <Plus className="w-4 h-4 text-gray-600 dark:text-gray-500 group-hover:text-white" />
                </div>
                <span className="text-xs ml-2 font-medium">Add Action</span>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between p-4 rounded-t-lg border-b">
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-semibold text-gray-900">
                      Add Action
                    </h2>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          size="icon"
                          variant="outline"
                          onClick={() => refetchAction()}
                          disabled={isFetchingAction}>
                          <RefreshCcw
                            className={`h-4 w-4 ${
                              isFetchingAction ? "animate-spin" : ""
                            }`}
                          />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent side="top">
                        Refresh Actions
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <div className="relative">
                    {!showSearchInput ? (
                      <Search
                        onClick={() => setShowSearchInput(true)}
                        className="w-4 h-4 text-gray-400 hover:text-gray-600 dark:text-gray-500 mr-2"
                      />
                    ) : (
                      <div className="flex items-center bg-white border border-gray-300 rounded-md px-3 py-1">
                        <Search className="w-4 h-4 text-gray-400 mr-2" />
                        <input
                          type="text"
                          value={searchParams}
                          onChange={(e) =>
                            handleSearchInputChange(e.target.value)
                          }
                          className="text-sm outline-none"
                          placeholder="Search actions ..."
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div className="max-h-80 overflow-y-auto scrollbar-gutter-stable">
                  <div className="p-4 space-y-2">
                    {shouldShowLoading ? (
                      <div className="flex justify-center items-center py-8">
                        <div className="text-sm text-gray-500">
                          Loading actions ...
                        </div>
                      </div>
                    ) : actions && actions.length > 0 ? (
                      actions.map((action) => (
                        <ActionItem
                          key={action.id}
                          action={action}
                          isExpanded={expandedActions[action.id!]}
                          onToggleExpand={toggleActionExpansion}
                          onToggleChoice={toggleActionChoice}
                          onSubActionChange={handleSubActionChange}
                        />
                      ))
                    ) : (
                      <div className="flex flex-col items-center justify-center py-8 space-y-2">
                        <div className="text-sm text-gray-500 text-center">
                          No actions found
                        </div>
                      </div>
                    )}

                    {isError && (
                      <div className="flex justify-center items-center py-8">
                        <div className="text-sm text-red-500">
                          Error loading actions. Please try again.
                        </div>
                      </div>
                    )}

                    {!shouldShowLoading && !isError && actions.length > 0 && (
                      <div className="flex items-start gap-4">
                        <div className="w-8 h-8 mt-4"></div>
                        <Button
                          onClick={handleViewMoreChange}
                          loading={isFetchingNextPage}
                          disabled={isViewMoreDisabled}
                          variant="ghost">
                          View More
                          <ChevronDown className="w-4 h-4 transition-transform" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex justify-end gap-3 p-4 border-t">
                  <Button
                    onClick={() =>
                      setShowContentAddAction(!showContentAddAction)
                    }
                    variant="outline">
                    Cancel
                  </Button>
                  <Button
                    onClick={handleAddToAgent}
                    disabled={
                      !Object.values(userSelections).some(
                        (selection) => selection.isChoose
                      )
                    }>
                    Add to Agent
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>

        {addedActions.length > 0 && (
          <div className="mt-4 space-y-2">
            {addedActions.map((action) => (
              <ActionItem
                key={action.id}
                action={action}
                isExpanded={expandedAddedActions[action.id!]}
                onToggleExpand={toggleAddedActionExpansion}
                onToggleChoice={() => {}}
                onSubActionChange={handleSubActionChange}
                isFromAddedActions={true}
                onRemove={removeAddedAction}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DeployAgentAction;
