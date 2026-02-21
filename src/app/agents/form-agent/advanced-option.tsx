import { FunctionComponent, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { CircleAlert, CircleHelp } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { AdvancedOption } from "@/types/agent";
import { useKbTypeAgent } from "../hooks/use-agent";
import { MultiSelect } from "@/components/custom/multi-select";

interface AdvancedOptionDetailProps {
  dataAdvancedOption?: AdvancedOption | null;
  onAdvancedOptionChange: (options: AdvancedOption) => void;
  advancedOptions: AdvancedOption;
  version?: string;
}

const AdvancedOptionDetail: FunctionComponent<AdvancedOptionDetailProps> = ({
  dataAdvancedOption,
  onAdvancedOptionChange,
  advancedOptions,
  version,
}) => {
  const { dataKbType } = useKbTypeAgent()
  useEffect(() => {
    if (dataAdvancedOption) {
      const cleanKb = (dataAdvancedOption.kb_names ?? []).filter(
        (kb) => kb && kb.trim() !== ""
      );

      onAdvancedOptionChange?.({
        reasoning: dataAdvancedOption.reasoning ?? "disabled",
        architecture: dataAdvancedOption.architecture ?? "ReAct",
        kb_names: cleanKb,
      });
    }
    /* eslint-disable react-hooks/exhaustive-deps */
  }, [dataAdvancedOption]);

  const handleOptionChange = (
    key: keyof AdvancedOption,
    value: string | string[]
  ) => {
    let newValue = value;
    if (Array.isArray(newValue)) {
      newValue = newValue.filter((v) => v.trim() !== "");
    }
    const newOptions = { ...advancedOptions, [key]: newValue };
    onAdvancedOptionChange(newOptions);
  };

  const handleRemoveKnowledge = (value: string) => {
    const newKb = advancedOptions.kb_names.filter((kb) => kb !== value);
    onAdvancedOptionChange({ ...advancedOptions, kb_names: newKb });
  };

  return (
    <div className="pl-8 relative flex items-start py-3 border-gray-100">
      <div className="flex items-start w-56 flex-shrink-0"></div>
      <div className="flex-1 ml-4 min-w-0">
        <div className="w-full mb-10">
          <h3 className="font-semibold text-gray-900 text-sm">Agent version</h3>
          <p className="text-xs text-gray-400">
            Use versions to track changes to this agent over time
          </p>
          <Input
            value={version}
            disabled
            className="my-3 w-full text-sm"
            placeholder="Choose agent version"
          />
        </div>
        <div className="w-full mb-10">
          <h3 className="font-semibold text-gray-900 text-sm">Knowledge</h3>
          <p className="text-xs text-gray-400">
            Upload files to improve your AI agent&apos;s relevance and accuracy when
            responding
          </p>
          <div className="my-3 w-full">
            <div className="flex flex-wrap gap-2 mb-2">
              {advancedOptions.kb_names
                ?.filter((kb) => kb.trim() !== "")
                .map((kb, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-1 border bg-secondary [a&]:hover:bg-secondary/90 px-2 py-1 rounded-md text-xs"
                  >
                    <span>{kb}</span>
                    <button
                      onClick={() => handleRemoveKnowledge(kb)}
                      className="text-red-500 hover:text-red-600 cursor-pointer"
                    >
                      ×
                    </button>
                  </div>
                ))}
            </div>
            <MultiSelect
              options={dataKbType?.knowledge_bases || []}
              selectedValues={advancedOptions.kb_names || []}
              onSelectionChange={(values) => {
                handleOptionChange('kb_names', values);
              }}
              placeholder="Select Knowledge Base"
              className="w-full text-sm"
            />
          </div>
        </div>
        <div className="w-full mb-10">
          <h3 className="font-semibold text-gray-900 text-sm">Architecture</h3>
          <p className="text-xs text-gray-400">
            Choose how your agent will reason, plan, and act.
          </p>
          <RadioGroup
            value={advancedOptions.architecture}
            onValueChange={(value) => handleOptionChange("architecture", value)}
            className="grid grid-cols-2 gap-2"
          >
            <div className="w-full my-3 py-3 border rounded-xl flex justify-start items-center bg-white">
              <div className="w-12 p-3 flex justify-center items-center">
                <RadioGroupItem
                  className="w-5 h-5 cursor-pointer"
                  value="ReAct"
                  id="option-one"
                />
              </div>
              <div className="mr-2">
                <h3 className="font-semibold text-gray-900 text-sm">
                  Assistant
                </h3>
                <p className="text-xs text-gray-700">
                  Single agent architecture that uses actions and Knowledge to
                  complete work outlined in your Runbook.
                </p>
              </div>
            </div>
            <div className="w-full my-3 py-3 flex border rounded-xl justify-start items-center bg-white">
              <div className="w-12 p-3 flex justify-center items-center">
                <RadioGroupItem
                  className="w-5 h-5 cursor-pointer"
                  value="plan"
                  id="option-two"
                />
              </div>
              <div className="mr-2">
                <div className="flex justify-between">
                  <h3 className="font-semibold text-gray-900 text-sm">
                    Plan and execute
                  </h3>
                  <div className="">
                    <CircleAlert className="w-4 h-4 text-gray-400" />
                  </div>
                </div>

                <p className="text-xs text-gray-700">
                  Extends the assistant architecture and uses multiple agents to
                  create a multi-step plan and executes each step sequentially.
                </p>
              </div>
            </div>
          </RadioGroup>
        </div>
        <div className="w-full mb-10">
          <div className="flex items-center">
            <h3 className="font-semibold text-gray-900 text-sm">Reasoning</h3>
            <div className="ml-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <CircleHelp className="w-4 h-4 text-gray-400 cursor-pointer" />
                </TooltipTrigger>
                <TooltipContent side="top">
                  Enabling reasoning affects the agent&apos;s behaviour and you
                  may observe slight differences in responses.
                </TooltipContent>
              </Tooltip>
            </div>
          </div>
          <p className="text-xs text-gray-400">
            Enable real-time visualization of your AI agent&apos;s thought processes.
          </p>
          <div className="py-3">
            <RadioGroup
              value={advancedOptions.reasoning}
              onValueChange={(value) => handleOptionChange("reasoning", value)}
            >
              <div className="flex items-center gap-2">
                <RadioGroupItem value="disabled" id="r1" />
                <h3 className="font-normal text-gray-700 text-sm">
                  Disabled (default)
                </h3>
              </div>
              <div className="flex items-center gap-3">
                <RadioGroupItem value="enabled" id="r2" />
                <h3 className="font-normal text-gray-700 text-sm">Enabled</h3>
              </div>
              <div className="flex items-center gap-3">
                <RadioGroupItem value="verbose" id="r3" />
                <h3 className="font-normal text-gray-700 text-sm">Verbose</h3>
              </div>
            </RadioGroup>
          </div>
        </div>
        <div className="w-full mb-2">
          <h2 className="font-semibold text-gray-900 text-sm">LangSmith</h2>
          <Input
            className="my-3 w-full text-sm"
            value="Payment Remittance"
            disabled
          />
          <p className="text-xs text-gray-400">
            You can enable, disable, and configure LangSmith in Settings
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdvancedOptionDetail;
