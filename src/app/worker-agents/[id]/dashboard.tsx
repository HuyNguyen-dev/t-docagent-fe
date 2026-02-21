"use client";

import dynamic from "next/dynamic";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useTheme } from "next-themes";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useState } from "react";
import { AgentConfigExtractResponse } from "@/types/agent";
import { formatDate } from "@/utils/format-date";
import { DATE_FORMAT } from "@/constants";

const ReactApexChart = dynamic(() => import("react-apexcharts"), { ssr: false });
interface DashboardWorkerProps {
  dataAgent?: AgentConfigExtractResponse;
}

const summaryData = [
  { label: "Agent Name", key: "name" },
  { label: "Document Type ID", key: "documentTypeId" },
  { label: "Version", key: "version" },
  { label: "Status", key: "status" },
  { label: "LLM Provider/Model", key: "llm" },
  { label: "Date Created", key: "dateCreated" },
  { label: "Architecture", key: "architecture" },
]

const operationStats = [
  { label: "Total Mins Running", value: "43 mins" },
  { label: "Total Items Processed", value: 0 },
  { label: "Success Rate", value: "0%" },
  { label: "Failed Work Items", value: 0 },
  { label: "User Collaboration Needed", value: 0 },
  { label: "Approval Required", value: 0 },
  { label: "Token Used", value: 0 },
]
export default function DashboardWorker({ dataAgent }: DashboardWorkerProps) {
  const { theme } = useTheme();
  const [openItem, setOpenItem] = useState<string | undefined>("summary");

  function isAgentInfo(obj: AgentConfigExtractResponse): obj is AgentConfigExtractResponse {
    return 'documentType' in obj || 'model' in obj;
  }

  const getSummaryValue = (key: string) => {
    if (!dataAgent) return "--";
    if (isAgentInfo(dataAgent)) {
      switch (key) {
        case "name":
          return dataAgent.name || "--";
        case "documentTypeId":
          return dataAgent?.dt_id || "--";
        case "version":
          return dataAgent.version || ('run_book' in dataAgent ? dataAgent.run_book?.version : undefined) || "--";
        case "status":
          return (dataAgent as { status?: string }).status || "Active";
        case "llm":
          return dataAgent.model?.provider ? dataAgent.model.name : "--";
        case "dateCreated":
          return ('created_at' in dataAgent ? formatDate(dataAgent.created_at, DATE_FORMAT) : undefined) || "--";
        case "architecture":
          return dataAgent.advanced_options?.architecture || "Leadership Demo";
        default:
          return "--";
      }
    }
  }
  const rawSeries = [10, 20, 40, 15, 15]
  const total = rawSeries.reduce((a, b) => a + b, 0)
  const hasData = total > 0
  const series = hasData ? rawSeries.map(v => (v / total) * 100) : [100]

  const chartColors = ["#3b82f6", "#22c55e", "#f59e0b", "#ef4444", "#8b5cf6"]

  const dataDonut = {
    series,
    options: {
      chart: {
        width: 320,
        type: "donut" as const,
      },
      labels: [
        "Completed",
        "Queued",
        "Needs Training",
        "User Collaboration Needed",
        "Requires Further Review",
      ],
      colors: hasData
        ? chartColors
        : [theme === "dark" ? "#4b5563" : "#d1d5db"],
      dataLabels: {
        enabled: false,
      },
      plotOptions: {
        pie: {
          donut: {
            size: "55%",
          },
        },
      },
      tooltip: {
        enabled: hasData,
        y: {
          formatter: (val: number) => `${Number(val).toFixed(1)}%`,
        },
        theme: theme === "dark" ? "dark" : "light",
      },
      legend: {
        position: "right" as const,
        offsetY: 0,
        formatter: (label: string, opts: { w: { globals: { series: number[] } }, seriesIndex: number }) => {
          const value = hasData ? opts.w.globals.series[opts.seriesIndex] : 0
          return `${label}: ${value.toFixed(0)}%`
        },
        markers: {
          width: 12,
          height: 12,
          radius: 12,
          offsetX: -5,
          fillColors: chartColors,
        },
        itemMargin: {
          horizontal: 12,
          vertical: 10,
        },
        labels: {
          colors: theme === "dark" ? "#d1d5db" : "#374151",
        },
        height: 230,
      },
    },
  }
  const workItemsOptions: ApexCharts.ApexOptions = {
    chart: {
      type: "line",
      toolbar: { show: false },
      zoom: { enabled: false },
    },
    stroke: {
      curve: "smooth",
      width: [2, 2],
      dashArray: [0, 6],
    },
    colors: ["#16a34a", "#9ca3af"],
    xaxis: {
      categories: [
        "Nov",
        "Dec",
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
      ],
      labels: { style: { colors: "#6b7280" } },
    },
    yaxis: {
      labels: { style: { colors: "#6b7280" } },
    },
    tooltip: {
      theme: theme === "dark" ? "dark" : "light",
      style: {
        fontSize: '13px',
        fontFamily: 'inherit',
      },
      y: {
        formatter: (val: number) => `${val.toFixed(0)} items`,
      },
    },
    grid: { borderColor: "#e5e7eb" },
    legend: {
      position: "bottom",
      horizontalAlign: "left",
      labels: {
        colors: "#6b7280",
      },
      markers: {
        size: 4,
        shape: "line",
        offsetX: -5,
      },
      itemMargin: {
        horizontal: 12,
        vertical: 10,
      },
    },
  };

  const workItemsSeries = [
    {
      name: "Work Items",
      data: [10, 41, 35, 51, 49, 62, 69, 91, 148, 30, 45, 60],
    },
    {
      name: "User Collaboration needed",
      data: [5, 8, 6, 10, 12, 15, 18, 10, 9, 7, 5, 6],
    },
  ];
  return (
    <div className="w-full dark:bg-sidebar h-[calc(100vh-142px)] p-6 overflow-auto">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Performance Donut Chart */}
        <Card className="max-h-[380px]">
          <CardHeader>
            <CardTitle>Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="chart-wrap flex justify-center items-center h-65 w-full">
              <div id="chart" className="w-full h-full">
                {rawSeries.length > 0 ? (
                  <ReactApexChart options={dataDonut.options} series={dataDonut.series} type="donut" width="100%"
                    height="100%" />
                ) : (
                  <div>No data</div>
                )}

              </div>
            </div>
          </CardContent>
        </Card>

        {/* Work Items Line Chart */}
        <Card className="max-h-[380px]">
          <CardHeader>
            <CardTitle>Work Items</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex justify-between text-sm text-muted-foreground mb-2">
              <span>Data as of Oct 22</span>
              <span>0.0%</span>
            </div>
            <ReactApexChart
              options={workItemsOptions}
              series={workItemsSeries}
              type="line"
              height={250}
            />
          </CardContent>
        </Card>
      </div>

      {/* Summary + Operational Statistics */}
      <div className="col-span-1 lg:col-span-2">
        <Accordion
          type="single"
          collapsible
          className="w-full border border-gray-300 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-900"
          value={openItem}
          onValueChange={(value) => setOpenItem(value as string | undefined)}
        >
          <AccordionItem
            value="summary"
            className="rounded-xl overflow-hidden border-0"
          >
            <AccordionTrigger
              className={`flex justify-between hover:no-underline items-center px-6 py-3
    font-bold text-gray-900 dark:text-gray-100 bg-white text-[16px]
    dark:bg-gray-900 rounded-xl data-[state=open]:rounded-b-none cursor-pointer`}
            >
              Summary + Operational Statistics
            </AccordionTrigger>

            <AccordionContent className="px-6 pb-5 mt-2 bg-white dark:bg-gray-900 rounded-b-xl">
              <div className="grid grid-cols-12 gap-6">
                <div className="col-span-8">
                  <h3 className="font-bold mb-2 text-gray-900 dark:text-gray-100 text-[16px]">
                    Summary
                  </h3>
                  <hr className="mb-2 border-gray-300 dark:border-gray-700" />
                  {summaryData.map((item, index) => (
                    <div
                      key={index}
                      className="grid grid-cols-12 text-sm text-gray-700 dark:text-gray-300 mb-2 gap-4"
                    >
                      <span className="col-span-4 text-gray-900 dark:text-gray-100 w-55 font-semibold">
                        {item.label}
                      </span>
                      <span className="col-span-8">
                        {getSummaryValue(item.key)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="col-span-4">
                  <div className="font-bold mb-2 text-gray-900 dark:text-gray-100 text-[16px]">
                    Operation Statistics
                  </div>
                  <hr className="mb-2 border-gray-300 dark:border-gray-700" />
                  {operationStats.map((item, index) => (
                    <div
                      key={index}
                      className="grid grid-cols-12 text-sm text-gray-700 dark:text-gray-300 mb-2"
                    >
                      <span className="col-span-6 text-gray-900 dark:text-gray-100 w-55 font-semibold">
                        {item.label}
                      </span>
                      <span className="col-span-6">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </div >
  );
}
