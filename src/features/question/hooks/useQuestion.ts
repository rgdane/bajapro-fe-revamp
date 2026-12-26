"use client";

import { useCallback, useState } from "react";
import { questionServices } from "../services/questionServices";
import type { CodeQuestion, QuestionFormValues } from "../types/questionTypes";

function toErrorMessage(err: unknown, fallback: string): string {
  return err instanceof Error ? err.message : fallback;
}

export function useQuestion() {
  const [questions, setQuestions] = useState<CodeQuestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchBySubLesson = useCallback(async (subLessonId: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await questionServices.getBySubLesson(subLessonId);
      setQuestions(res.data ?? []);
      return res.data ?? [];
    } catch (err) {
      setError(toErrorMessage(err, "Gagal mengambil daftar soal"));
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const saveQuestion = useCallback(
    async (values: QuestionFormValues, editId?: number) => {
      if (editId) {
        for (const essay of values.essays) {
          if (essay.id) {
            await questionServices.updateEssay(essay.id, {
              sub_lesson_id: values.sub_lesson_id,
              essay_question: essay.essay_question,
              answer: essay.answer,
              answer_2: essay.answer_2,
              answer_3: essay.answer_3,
              answer_4: essay.answer_4,
            });
          } else {
            await questionServices.createEssay({
              sub_lesson_id: values.sub_lesson_id,
              code_question_id: editId,
              essay_question: essay.essay_question,
              answer: essay.answer,
              answer_2: essay.answer_2,
              answer_3: essay.answer_3,
              answer_4: essay.answer_4,
              isactive: true,
            });
          }
        }

        await questionServices.update(editId, {
          sub_lesson_id: values.sub_lesson_id,
          code_question: values.code_question,
          image: values.image ?? "",
          score: values.score,
          hint: values.hint ?? "",
          solution_code: values.solution_code ?? "",
        });

        return editId;
      }

      const created = await questionServices.create({
        sub_lesson_id: values.sub_lesson_id,
        code_question: values.code_question,
        image: values.image ?? "",
        score: values.score,
        hint: values.hint ?? "",
        solution_code: values.solution_code ?? "",
        isactive: true,
      });

      const codeQuestionId = created.data.id;

      try {
        for (const essay of values.essays) {
          await questionServices.createEssay({
            sub_lesson_id: values.sub_lesson_id,
            code_question_id: codeQuestionId,
            essay_question: essay.essay_question,
            answer: essay.answer,
            answer_2: essay.answer_2,
            answer_3: essay.answer_3,
            answer_4: essay.answer_4,
            isactive: true,
          });
        }
      } catch (err) {
        await questionServices.delete(codeQuestionId).catch(() => undefined);
        throw err;
      }

      return codeQuestionId;
    },
    [],
  );

  const removeQuestion = useCallback(async (id: number) => {
    await questionServices.delete(id);
    setQuestions((prev) => prev.filter((q) => q.id !== id));
  }, []);

  const reset = useCallback(() => {
    setQuestions([]);
    setError(null);
  }, []);

  return {
    questions,
    loading,
    error,
    fetchBySubLesson,
    saveQuestion,
    removeQuestion,
    reset,
  };
}

export default useQuestion;
