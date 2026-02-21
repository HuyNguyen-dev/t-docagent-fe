"use client";
import React from "react";

export const StepIndicator = ({ steps, currentStep }: { steps: { title: string }[]; currentStep: number }) => (
  <div className="flex space-x-8 items-center pointer-events-none ">
    {steps.map((step, index) => (
      <div key={index} className="flex items-center space-x-2 cursor-pointer">
        <div
          className={`w-4 h-4 rounded-full border flex items-center justify-center transition ${index <= currentStep
            ? "border-gray-500 bg-gray-500"
            : "border-black border-2 rounded-full"
            }`}>
          {index <= currentStep ? (
            <svg
              className="w-4 h-4 text-white"
              fill="none"
              stroke="currentColor"
              strokeWidth={3}
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 13l4 4L19 7"
              />
            </svg>
          ) : currentStep === index ? (
            <div className="w-2 h-2 rounded-full bg-white border-black" />
          ) : null}
        </div>
        <span
          className={`text-sm transition ${currentStep === index || index < currentStep
            ? "text-gray-800 dark:text-gray-300 font-medium"
            : "text-gray-500"
            }`}>
          {step.title}
        </span>
      </div>
    ))}
  </div>
);