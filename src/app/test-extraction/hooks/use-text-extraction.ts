import { testExtraction } from "@/services/test-extraction";
import { TestExtractionRequest } from "@/types/test-extraction";
import {
  useMutation,
} from "@tanstack/react-query";

export const useTextExtraction = () => {
  const { mutateAsync: createTokenMutate, isPending: isPendingCreateToken, data: dataTextExtraction } =
    useMutation({
      mutationFn: (data: TestExtractionRequest) => testExtraction(data),
    });

  return {
    dataTextExtraction,
    createTokenMutate,
    isPendingCreateToken,
  };
};
