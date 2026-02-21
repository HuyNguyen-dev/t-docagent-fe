import { useState, useCallback, useEffect } from 'react';
import { ActionAgent } from '@/types/agent';
import { Zap } from 'lucide-react';
import { ListDocumentDashboardData } from '@/types/document-type';
import { ApiResponse } from '@/lib/axios';

interface UseActionManagementProps {
  dataActionDetail?: ActionAgent[];
  setDataActions: (actions: ActionAgent[]) => void;
  setIsValidateAction: (isValid: boolean) => void;
  apiData?: ApiResponse<ListDocumentDashboardData<ActionAgent>>;
  searchParams?: string;
}

export const useActionManagement = ({
  dataActionDetail,
  setDataActions,
  setIsValidateAction,
  apiData,
  searchParams,
}: UseActionManagementProps) => {
  const [expandedActions, setExpandedActions] = useState<Record<string, boolean>>({});
  const [expandedAddedActions, setExpandedAddedActions] = useState<Record<string, boolean>>({});
  const [addedActions, setAddedActions] = useState<ActionAgent[]>([]);
  const [actions, setActions] = useState<ActionAgent[]>([]);
  const [allSelectAction, setAllSelectAction] = useState<ActionAgent[]>([]);
  const [userSelections, setUserSelections] = useState<Record<string, { 
    isChoose: boolean; 
    toolsChecked: Record<number, boolean> 
  }>>({});

  useEffect(() => {
    if (dataActionDetail && dataActionDetail.length > 0) {
      const initialAddedActions: ActionAgent[] = dataActionDetail.map((item) => ({
        ...item,
        icon: Zap,
        color: 'bg-orange-100 text-orange-600',
        isChoose: true,
        tools: item.tools?.map((tool) => ({
          ...tool,
          checked: item.action_selected?.includes(tool.name) || false,
        })) || [],
      }));

      setAddedActions(initialAddedActions);
      setDataActions(initialAddedActions);
      setIsValidateAction(initialAddedActions.length > 0);

      const initialSelections: Record<string, { 
        isChoose: boolean; 
        toolsChecked: Record<number, boolean> 
      }> = {};

      initialAddedActions.forEach((action) => {
        if (action.id) {
          const toolsChecked: Record<number, boolean> = {};
          action.tools?.forEach((tool, index) => {
            toolsChecked[index] = tool.checked || false;
          });
          initialSelections[action.id] = {
            isChoose: true,
            toolsChecked,
          };
        }
      });
      
      setUserSelections(initialSelections);
    }
  }, [dataActionDetail, setDataActions, setIsValidateAction]);

  // Handle API data updates
  useEffect(() => {
    if (apiData?.data?.items) {
      const mergedActions = apiData.data.items.map((newAction: ActionAgent) => {
        const dataActionItem = dataActionDetail?.find(
          (item: ActionAgent) => item.id === newAction.id
        );

        const userSelection = newAction.id ? userSelections[newAction.id] : undefined;
        const isChooseFromUser = userSelection?.isChoose;
        const isChooseFromData = dataActionItem ? true : false;
        const finalIsChoose = isChooseFromUser !== undefined ? isChooseFromUser : isChooseFromData;

        return {
          ...newAction,
          isChoose: finalIsChoose,
          icon: Zap,
          color: 'bg-orange-100 text-orange-600',
          tools: newAction.tools?.map((tool, index) => {
            const isToolFromData = dataActionItem?.action_selected?.includes(tool.name) || false;
            const isToolFromUser = userSelection?.toolsChecked?.[index];
            const finalChecked = isToolFromUser !== undefined ? isToolFromUser : isToolFromData;

            return {
              ...tool,
              checked: finalChecked,
            };
          }) || [],
        };
      });

      if (searchParams === undefined) {
        setActions((prevActions) => {
          const existingIds = new Set(apiData.data.items.map((a: ActionAgent) => a.id).filter(Boolean));
          const untouchedPrevActions = prevActions.filter((a) => a.id && !existingIds.has(a.id));
          return [...untouchedPrevActions, ...mergedActions];
        });
      } else {
        setActions(
          apiData.data.items.map((item: ActionAgent) => {
            const selected = item.id ? userSelections[item.id] : undefined;
            return {
              ...item,
              isChoose: selected?.isChoose || false,
              icon: Zap,
              color: 'bg-orange-100 text-orange-600',
              tools: item.tools?.map((tool, index) => ({
                ...tool,
                checked: selected?.toolsChecked?.[index] ?? tool.checked ?? false,
              })) || [],
            };
          })
        );
      }
    } else if (searchParams && apiData?.data?.items?.length === 0) {
      setActions([]);
    }
  }, [apiData, dataActionDetail, searchParams, userSelections]);

  const toggleActionExpansion = useCallback((actionId: string) => {
    setExpandedActions((prev) => ({
      ...prev,
      [actionId]: !prev[actionId],
    }));
  }, []);

  const toggleAddedActionExpansion = useCallback((actionId: string) => {
    setExpandedAddedActions((prev) => ({
      ...prev,
      [actionId]: !prev[actionId],
    }));
  }, []);

  const handleSubActionChange = useCallback((
    actionId: string,
    subActionIndex: number,
    checked: boolean,
    isFromAddedActions: boolean = false
  ) => {
    setUserSelections((prev) => ({
      ...prev,
      [actionId]: {
        ...prev[actionId],
        toolsChecked: {
          ...(prev[actionId]?.toolsChecked || {}),
          [subActionIndex]: checked,
        },
      },
    }));

    if (isFromAddedActions) {
      setAddedActions((prevAddedActions) => {
        const updatedAddedActions = prevAddedActions.map((action) => {
          if (action.id === actionId) {
            const updatedTools = (action.tools ?? []).map((subAction, index) => {
              if (index === subActionIndex) {
                return { ...subAction, checked };
              }
              return subAction;
            });

            return { ...action, tools: updatedTools };
          }
          return action;
        });

        const finalAddedActions = updatedAddedActions.filter((action) => {
          if (action.id === actionId) {
            return !(action.tools ?? []).every((tool) => !tool.checked);
          }
          return true;
        });

        if (finalAddedActions.length < updatedAddedActions.length) {
          setUserSelections((prev) => ({
            ...prev,
            [actionId]: { ...prev[actionId], isChoose: false },
          }));

          setActions((prevActions) =>
            prevActions.map((action) =>
              action.id === actionId ? { ...action, isChoose: false } : action
            )
          );
        }

        setDataActions(finalAddedActions);
        return finalAddedActions;
      });
    } else {
      setActions((prevActions) =>
        prevActions.map((action) => {
          if (action.id === actionId) {
            const updatedTools = (action.tools ?? []).map((subAction, index) => {
              if (index === subActionIndex) {
                return { ...subAction, checked };
              }
              return subAction;
            });

            const anyToolChecked = updatedTools.some((tool) => tool.checked);

            setUserSelections((prev) => ({
              ...prev,
              [actionId]: {
                ...prev[actionId],
                isChoose: anyToolChecked,
                toolsChecked: { ...(prev[actionId]?.toolsChecked || {}) },
              },
            }));

            return { ...action, tools: updatedTools, isChoose: anyToolChecked };
          }
          return action;
        })
      );
    }
  }, [setDataActions]);

  const removeAddedAction = useCallback((actionId: string) => {
    setAddedActions((prev) => {
      const newAddedActions = prev.filter((action) => action.id !== actionId);
      setDataActions(newAddedActions);
      setIsValidateAction(newAddedActions.length > 0);
      return newAddedActions;
    });

    setUserSelections((prev) => ({
      ...prev,
      [actionId]: { isChoose: false, toolsChecked: {} },
    }));

    setActions((prev) =>
      prev.map((action) =>
        action.id === actionId
          ? {
              ...action,
              isChoose: false,
              tools: action.tools?.map((tool) => ({ ...tool, checked: false })) || [],
            }
          : action
      )
    );
  }, [setDataActions, setIsValidateAction]);

  const toggleActionChoice = useCallback((actionId: string) => {
    setActions((prevActions) =>
      prevActions.map((action) => {
        if (action.id === actionId) {
          const newIsChoose = !action.isChoose;
          const updatedTools = (action.tools ?? []).map((tool) => ({
            ...tool,
            checked: newIsChoose,
          }));

          setUserSelections((prev) => {
            const newToolsChecked: Record<number, boolean> = {};
            updatedTools.forEach((tool, index) => {
              newToolsChecked[index] = tool.checked || false;
            });
            return {
              ...prev,
              [actionId]: {
                isChoose: newIsChoose,
                toolsChecked: newToolsChecked,
              },
            };
          });

          setAllSelectAction((prev) => {
            const exists = prev.some((a) => a.id === actionId);
            if (newIsChoose) {
              return exists
                ? prev
                : [...prev, { ...action, isChoose: true, tools: updatedTools }];
            } else {
              return prev.filter((a) => a.id !== actionId);
            }
          });

          return {
            ...action,
            isChoose: newIsChoose,
            tools: updatedTools,
          };
        }
        return action;
      })
    );
  }, []);

  return {
    expandedActions,
    expandedAddedActions,
    addedActions,
    actions,
    allSelectAction,
    userSelections,
    setActions,
    setAddedActions,
    setAllSelectAction,
    setUserSelections,
    toggleActionExpansion,
    toggleAddedActionExpansion,
    handleSubActionChange,
    removeAddedAction,
    toggleActionChoice,
  };
};
