import { Check, Plus, Zap, Trash2 } from "lucide-react";
import { memo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ActionAgent, SubActionAgent } from "@/types/agent";

interface ActionItemProps {
  action: ActionAgent;
  isExpanded: boolean;
  onToggleExpand: (id: string) => void;
  onToggleChoice: (id: string) => void;
  onSubActionChange: (
    actionId: string,
    index: number,
    checked: boolean,
    isFromAddedActions: boolean
  ) => void;
  isFromAddedActions?: boolean;
  onRemove?: (id: string) => void;
}

const ActionItem = memo(
  ({
    action,
    isExpanded,
    onToggleExpand,
    onToggleChoice,
    onSubActionChange,
    isFromAddedActions = false,
    onRemove,
  }: ActionItemProps) => {
    return (
      <div className="flex items-start gap-3 w-full">
        {!isFromAddedActions && (
          <div className="mt-2 flex-shrink-0">
            {action.isChoose ? (
              <div
                onClick={() => onToggleChoice(action.id!)}
                className="relative flex items-center justify-center">
                <div className="absolute w-9 h-9 bg-blue-100 rounded-full"></div>
                <div className="relative flex items-center justify-center rounded-full bg-primary p-2 w-6 h-6">
                  <Check className="h-5 w-5 text-white" />
                </div>
              </div>
            ) : (
              <div
                onClick={() => onToggleChoice(action.id!)}
                className="group w-6 h-6 border border-gray-400 hover:border-gray-800 hover:bg-gray-800 rounded-full flex items-center justify-center">
                <Plus className="w-4 h-4 text-gray-600 dark:text-gray-500 group-hover:text-white" />
              </div>
            )}
          </div>
        )}
        <div className="flex-1 min-w-[400px] max-w-full">
          <div className="flex border gap-4 p-4 cursor-default rounded-lg transition-color">
            <div className="flex-1 justify-between flex-col">
              <div className="flex-1 flex justify-between gap-4 items-center">
                <div className="flex items-center gap-2 p-2 rounded-xl border">
                  <img
                    src="/images/mcp.svg"
                    alt="MCP Server"
                    className="h-6 w-6 dark:invert"
                  />
                </div>
                <div className="flex gap-4 items-center flex-1">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <div className="font-semibold text-base text-gray-800 dark:text-gray-300">
                        <span className="flex items-center gap-2">
                          {action.name}
                        </span>
                      </div>
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-500 break-words">
                      {action.description}
                    </div>
                  </div>
                </div>
                <div className="flex gap-3 items-center">
                  <div className="flex items-center gap-1">
                    <Zap className="h-4 w-4" />
                    <span className="text-sm">
                      {action.status ? (
                        <span>{action.total_tools}</span>
                      ) : (
                        <span className="text-red-500">No tools available</span>
                      )}
                    </span>
                  </div>
                  <Button
                    className="w-15 hover:bg-transparent"
                    size="default"
                    variant="ghost"
                    onClick={() => onToggleExpand(action.id!)}>
                    <div className="text-sm text-gray-600 dark:text-gray-500 border-b-2 border-gray-400 border-dotted cursor-pointer">
                      {isExpanded ? "Hide All" : "View All"}
                    </div>
                  </Button>
                  {onRemove && (
                    <Button
                      onClick={() => onRemove(action.id!)}
                      variant="outline"
                      size="icon">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
              <SubActionsList
                action={action}
                isExpanded={isExpanded}
                onSubActionChange={onSubActionChange}
                isFromAddedActions={isFromAddedActions}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }
);

const SubActionsList = memo(
  ({
    action,
    isExpanded,
    onSubActionChange,
    isFromAddedActions,
  }: {
    action: ActionAgent;
    isExpanded: boolean;
    onSubActionChange: (
      actionId: string,
      index: number,
      checked: boolean,
      isFromAddedActions: boolean
    ) => void;
    isFromAddedActions: boolean;
  }) => {
    return (
      <div
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          isExpanded ? "max-h-96 opacity-100 mt-2" : "max-h-0 opacity-0"
        }`}>
        <div className="border-t py-2 flex gap-4">
          {action.status ? (
            <div className="flex gap-2">
              <div className="flex mt-2 gap-2">
                <Zap className="h-4 w-4" />
                <span className="text-sm font-semibold">Actions</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {action.tools &&
                  action.tools.length > 0 &&
                  action.tools.map(
                    (subAction: SubActionAgent, index: number) => (
                      <div
                        key={index}
                        className={`flex items-center p-2 rounded-lg border bg-gray-200 cursor-pointer transform transition-all duration-200 ease-in-out ${
                          isExpanded
                            ? "translate-y-0 opacity-100"
                            : "translate-y-2 opacity-0"
                        }`}
                        style={{
                          transitionDelay: isExpanded
                            ? `${index * 50}ms`
                            : "0ms",
                        }}>
                        <div className="flex items-center text-sm font-medium text-gray-600 dark:text-gray-500">
                          {subAction.name}
                          <Input
                            type="checkbox"
                            checked={subAction.checked || false}
                            onChange={(e) =>
                              onSubActionChange(
                                action.id!,
                                index,
                                e.target.checked,
                                isFromAddedActions
                              )
                            }
                            className="size-4 w-[36px] cursor-pointer"
                          />
                        </div>
                      </div>
                    )
                  )}
              </div>
            </div>
          ) : (
            <div
              className={`text-sm text-gray-600 dark:text-gray-500 transform transition-all duration-300 ease-in-out ${
                isExpanded
                  ? "translate-y-0 opacity-100"
                  : "translate-y-2 opacity-0"
              }`}>
              Connection Failed: Unable to connect to the MCP Server. Please
              verify the server URL and authentication details are correct and
              that the server is online.
            </div>
          )}
        </div>
      </div>
    );
  }
);

ActionItem.displayName = "ActionItem";
SubActionsList.displayName = "SubActionsList";

export default ActionItem;
