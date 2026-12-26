export interface EssayQuestion {
  id: number;
  sub_lesson_id: number;
  code_question_id: number;
  essay_question: string;
  answer: string;
  answer_2: string;
  answer_3: string;
  answer_4: string;
  isactive: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface CodeQuestion {
  id: number;
  sub_lesson_id: number;
  code_question: string;
  image: string;
  score: number;
  hint: string;
  solution_code?: string;
  isactive: boolean;
  created_at?: string;
  updated_at?: string;
  essay_questions?: EssayQuestion[];
}

export interface EssayFormValue {
  id?: number;
  essay_question: string;
  answer: string;
  answer_2: string;
  answer_3: string;
  answer_4: string;
}

export interface QuestionFormValues {
  sub_lesson_id: number;
  code_question: string;
  image?: string;
  score: number;
  hint?: string;
  solution_code?: string;
  essays: EssayFormValue[];
}

export interface CreateCodeQuestionDTO {
  sub_lesson_id: number;
  code_question: string;
  image?: string;
  score: number;
  hint?: string;
  solution_code?: string;
  isactive?: boolean;
}

export interface UpdateCodeQuestionDTO {
  sub_lesson_id?: number;
  code_question?: string;
  image?: string;
  score?: number;
  hint?: string;
  solution_code?: string;
  isactive?: boolean;
}

export interface CreateEssayDTO {
  sub_lesson_id: number;
  code_question_id: number;
  essay_question: string;
  answer: string;
  answer_2: string;
  answer_3: string;
  answer_4: string;
  isactive?: boolean;
}

export interface UpdateEssayDTO {
  sub_lesson_id?: number;
  essay_question?: string;
  answer?: string;
  answer_2?: string;
  answer_3?: string;
  answer_4?: string;
  isactive?: boolean;
}
