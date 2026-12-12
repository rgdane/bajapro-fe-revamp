import { apiRequest } from "@/lib/apiClient";
import type {
  CodeQuestion,
  CreateCodeQuestionDTO,
  CreateEssayDTO,
  EssayQuestion,
  UpdateCodeQuestionDTO,
  UpdateEssayDTO,
} from "../types/questionTypes";

export const questionServices = {
  getBySubLesson: (subLessonId: number) =>
    apiRequest<CodeQuestion[]>(`/code_questions/sub_lesson/${subLessonId}`),
  getById: (id: number) => apiRequest<CodeQuestion>(`/code_questions/${id}`),
  create: (data: CreateCodeQuestionDTO) =>
    apiRequest<CodeQuestion>("/code_questions", { method: "POST", body: data }),
  update: (id: number, data: UpdateCodeQuestionDTO) =>
    apiRequest<CodeQuestion>(`/code_questions/${id}`, {
      method: "PUT",
      body: data,
    }),
  delete: (id: number) =>
    apiRequest<null>(`/code_questions/${id}`, { method: "DELETE" }),

  getEssays: (codeQuestionId: number) =>
    apiRequest<EssayQuestion[]>(
      `/essay_questions/code_questions/${codeQuestionId}`,
    ),
  createEssay: (data: CreateEssayDTO) =>
    apiRequest<EssayQuestion>("/essay_questions", {
      method: "POST",
      body: data,
    }),
  updateEssay: (id: number, data: UpdateEssayDTO) =>
    apiRequest<EssayQuestion>(`/essay_questions/${id}`, {
      method: "PUT",
      body: data,
    }),
  deleteEssay: (id: number) =>
    apiRequest<null>(`/essay_questions/${id}`, { method: "DELETE" }),
};

export default questionServices;
