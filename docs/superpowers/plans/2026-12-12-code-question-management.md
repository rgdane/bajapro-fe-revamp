# Code Question Management (Admin) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Admin bisa CRUD Code Question + 3 Essay Question per Sub Lesson dari UI revamp, terintegrasi ke backend Go Fiber.

**Architecture:** Backend sudah punya model & endpoint create/read untuk `code_questions` dan `essay_questions`; plan ini menambah update/delete + proteksi admin. Frontend menambah satu feature module `features/question/` (types, services, hooks, components) + 3 route admin: list, add, edit. Alur simpan mengikuti FE lama: create code lalu 3 essay; edit update code lalu tiap essay; delete dilakukan server-side (hapus essay lalu code) dalam satu transaksi.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Ant Design 5, Tiptap (RichTextEditor); backend Go + Fiber + GORM + PostgreSQL.

**Spec:** Desain disetujui di sesi chat (Admin CRUD soal saja, grading pakai Piston generik / tidak menyimpan test case).

## Global Constraints

- BE update pakai **PUT** (bukan PATCH). Path baru: `PUT/DELETE /code_questions/:id`, `PUT/DELETE /essay_questions/:id`.
- Semua mutasi (POST/PUT/DELETE) dibungkus `middleware.RequireRole("admin")`; GET tetap JWT-only.
- Response selalu lewat `presenters.SuccessResponse` / `SuccessResponseWithMessage`.
- FE semua request lewat `apiRequest` dari `@/lib/apiClient` (`BASE_URL = "/api/backend"`), balikan `{success, data}`.
- Komponen client-side wajib `"use client"`; halaman admin dibungkus `AdminGuard`; primary `#531DAB`.
- Soal melekat ke `sub_lesson_id`; essay ke `code_question_id` + `sub_lesson_id`.
- Tidak menyimpan/mengirim `test_cases_data`, `solution_template`, `class_name`.
- Repo BE: `bajapro-be/src`. Repo FE: `bajapro-fe-revamp`.
- Tidak ada framework test di kedua repo → verifikasi memakai `go build ./...`, `npx tsc --noEmit`, `npm run lint`.
- Commit hanya jika diminta eksplisit (sesuai AGENTS.md).

## Review Focus

- **Route ordering Fiber**: `PUT/DELETE /:id` tidak boleh menutupi `POST /:questionID/run` / `/submit`; daftarkan mutasi CRUD sebelum route aksi khusus.
- **Guard hapus**: hapus code question yang sudah punya `t_code_answer` harus ditolak dengan pesan, bukan menghapus data siswa.
- **Cascade delete**: menghapus code question harus ikut menghapus essay-nya; bila gagal di tengah, transaksi rollback.
- **Essay sub_lesson_id**: saat create essay, `sub_lesson_id` harus ikut tersimpan agar tree materi mengelompokkannya dengan benar.
- **Edit cascade**: membuka edit harus me-reverse-lookup `sub_lesson_id → lesson_id → course_id` agar dropdown terisi benar.
- **Essay terhubung ke code**: create essay memakai `code_question_id` hasil create code; bila satu essay gagal, code yang baru dibuat dibersihkan.

---

## File Structure

**Backend (modify):**
- `pkg/repository/adapter/sql/t_code_question.go` — +UpdateTCodeQuestion, +RemoveTCodeQuestion
- `pkg/repository/query/sql/t_code_question.go` — implement update/delete
- `pkg/repository/adapter/sql/essay_question.go` — +UpdateEssayQuestion, +RemoveEssayQuestion
- `pkg/repository/query/sql/essay_question.go` — implement update/delete
- `pkg/services/v1/t_code_question.go` — +UpdateCodeQuestion, +DeleteCodeQuestion (guard + cascade)
- `pkg/services/v1/essay_question_service.go` — +UpdateEssayQuestion, +DeleteEssayQuestion
- `api/http/controllers/v1/dto/t_code_question_dto.go` — +TCodeQuestionUpdateDto; buang field tak terpakai
- `api/http/controllers/v1/dto/essay_question_dto.go` — +SubLessonID di create; +EssayQuestionUpdateDto
- `api/http/controllers/v1/mapper/t_code_question_mapper.go` — +Update mapper
- `api/http/controllers/v1/mapper/essay_question_mapper.go` — set SubLessonID; +Update mapper
- `api/http/controllers/v1/handlers/t_code_question_handler.go` — +Update/Delete handler
- `api/http/controllers/v1/handlers/essay_question_handler.go` — +Update/Delete handler
- `api/http/controllers/v1/t_code_question_controller.go` — +Update/Delete controller
- `api/http/controllers/v1/t_essay_question_controller.go` — +Update/Delete controller
- `api/http/routes/v1/t_code_question_routes.go` — +PUT/DELETE + RequireRole admin
- `api/http/routes/v1/t_essay_question_routes.go` — +PUT/DELETE + RequireRole admin

**Frontend (create):**
- `src/features/question/types/questionTypes.ts` — model + DTO + form values
- `src/features/question/services/questionServices.ts` — endpoint code & essay
- `src/features/question/hooks/useQuestion.ts` — list + orchestration save/delete
- `src/features/question/components/MasterQuestion.tsx` — list + cascade filter
- `src/features/question/components/QuestionForm.tsx` — form create/edit
- `src/app/(admin)/manage-material/question/page.tsx` — list
- `src/app/(admin)/manage-material/question/add/page.tsx` — create
- `src/app/(admin)/manage-material/question/[id]/page.tsx` — edit

**Frontend (modify):**
- `src/features/course/services/courseServices.ts` — +getLessonById, +getSubLessonById

---

## Task 1: BE — repository update/delete Code Question & Essay Question

**Files:**
- Modify: `bajapro-be/src/pkg/repository/adapter/sql/t_code_question.go`
- Modify: `bajapro-be/src/pkg/repository/query/sql/t_code_question.go`
- Modify: `bajapro-be/src/pkg/repository/adapter/sql/essay_question.go`
- Modify: `bajapro-be/src/pkg/repository/query/sql/essay_question.go`

**Interfaces:**
- Produces: `UpdateTCodeQuestion(id int64, updates map[string]interface{}) (*models.CodeQuestion, error)`, `RemoveTCodeQuestion(id int64) error`
- Produces: `UpdateEssayQuestion(id int64, updates map[string]interface{}) (*models.EssayQuestion, error)`, `RemoveEssayQuestion(id int64) error`

- [ ] **Step 1: Tambah method ke interface code question**

Di `adapter/sql/t_code_question.go` tambahkan:
```go
UpdateTCodeQuestion(id int64, updates map[string]interface{}) (*models.CodeQuestion, error)
RemoveTCodeQuestion(id int64) error
```

- [ ] **Step 2: Implement di query code question**

Di `query/sql/t_code_question.go`:
```go
func (repo *tCodeQuestionRepository) UpdateTCodeQuestion(id int64, updates map[string]interface{}) (*models.CodeQuestion, error) {
	return repo.getQueryBuilder().UpdateByID(id, updates)
}

func (repo *tCodeQuestionRepository) RemoveTCodeQuestion(id int64) error {
	return repo.getQueryBuilder().Delete(id)
}
```

- [ ] **Step 3: Tambah method ke interface essay question**

Di `adapter/sql/essay_question.go` tambahkan:
```go
UpdateEssayQuestion(id int64, updates map[string]interface{}) (*models.EssayQuestion, error)
RemoveEssayQuestion(id int64) error
```

- [ ] **Step 4: Implement di query essay question**

Di `query/sql/essay_question.go`:
```go
func (repo *essayQuestionRepository) UpdateEssayQuestion(id int64, updates map[string]interface{}) (*models.EssayQuestion, error) {
	return repo.getQueryBuilder().UpdateByID(id, updates)
}

func (repo *essayQuestionRepository) RemoveEssayQuestion(id int64) error {
	return repo.getQueryBuilder().Delete(id)
}
```

- [ ] **Step 5: Verifikasi kompilasi**

Run: `go build ./...` (workdir `bajapro-be/src`)
Expected: sukses tanpa error.

---

## Task 2: BE — service Code Question (update/delete + guard/cascade)

**Files:**
- Modify: `bajapro-be/src/pkg/services/v1/t_code_question.go`

**Interfaces:**
- Consumes: `UpdateTCodeQuestion`, `RemoveTCodeQuestion`, `FindTCodeAnswersByCodeQuestionID`, `FindEssayQuestionsByCodeQuestionID`, `RemoveEssayQuestion`
- Produces: `UpdateCodeQuestion(id int64, updates map[string]interface{}) (*models.CodeQuestion, error)`, `DeleteCodeQuestion(id int64) error`

- [ ] **Step 1: Tambah ke interface `TCodeQuestionService`**

```go
UpdateCodeQuestion(id int64, updates map[string]interface{}) (*models.CodeQuestion, error)
DeleteCodeQuestion(id int64) error
```

- [ ] **Step 2: Implement method**

Tambahkan ke struct `tCodeQuestionService`:
```go
func (s *tCodeQuestionService) UpdateCodeQuestion(id int64, updates map[string]interface{}) (*models.CodeQuestion, error) {
	data, err := s.repo.UpdateTCodeQuestion(id, updates)
	if err != nil {
		return nil, gorm_err.TranslateGormError(err)
	}
	return data, nil
}

func (s *tCodeQuestionService) DeleteCodeQuestion(id int64) error {
	answers, err := s.tCodeAnswerRepository.FindTCodeAnswersByCodeQuestionID(id)
	if err != nil {
		return gorm_err.TranslateGormError(err)
	}
	if len(answers) > 0 {
		return errors.New("soal tidak bisa dihapus karena sudah dikerjakan siswa")
	}

	essays, err := s.essayQuestionRepository.FindEssayQuestionsByCodeQuestionID(id)
	if err != nil {
		return gorm_err.TranslateGormError(err)
	}
	for _, essay := range essays {
		if err := s.essayQuestionRepository.RemoveEssayQuestion(essay.ID); err != nil {
			return gorm_err.TranslateGormError(err)
		}
	}

	if err := s.repo.RemoveTCodeQuestion(id); err != nil {
		return gorm_err.TranslateGormError(err)
	}
	return nil
}
```

- [ ] **Step 3: Verifikasi kompilasi**

Run: `go build ./...`
Expected: sukses.

---

## Task 3: BE — service Essay Question (update/delete)

**Files:**
- Modify: `bajapro-be/src/pkg/services/v1/essay_question_service.go`

**Interfaces:**
- Consumes: `UpdateEssayQuestion`, `RemoveEssayQuestion`
- Produces: `UpdateEssayQuestion(id int64, updates map[string]interface{}) (*models.EssayQuestion, error)`, `DeleteEssayQuestion(id int64) error`

- [ ] **Step 1: Tambah ke interface `EssayQuestionService`**

```go
UpdateEssayQuestion(id int64, updates map[string]interface{}) (*models.EssayQuestion, error)
DeleteEssayQuestion(id int64) error
```

- [ ] **Step 2: Implement method**

```go
func (s *essayQuestionService) UpdateEssayQuestion(id int64, updates map[string]interface{}) (*models.EssayQuestion, error) {
	data, err := s.repo.UpdateEssayQuestion(id, updates)
	if err != nil {
		return nil, gorm_err.TranslateGormError(err)
	}
	return data, nil
}

func (s *essayQuestionService) DeleteEssayQuestion(id int64) error {
	err := s.repo.RemoveEssayQuestion(id)
	return gorm_err.TranslateGormError(err)
}
```

- [ ] **Step 3: Verifikasi kompilasi**

Run: `go build ./...`
Expected: sukses.

---

## Task 4: BE — DTO + mapper + handler + controller + routes Code Question

**Files:**
- Modify: `bajapro-be/src/api/http/controllers/v1/dto/t_code_question_dto.go`
- Modify: `bajapro-be/src/api/http/controllers/v1/mapper/t_code_question_mapper.go`
- Modify: `bajapro-be/src/api/http/controllers/v1/handlers/t_code_question_handler.go`
- Modify: `bajapro-be/src/api/http/controllers/v1/t_code_question_controller.go`
- Modify: `bajapro-be/src/api/http/routes/v1/t_code_question_routes.go`

**Interfaces:**
- Produces: `dto.TCodeQuestionUpdateDto`, `mapper.UpdateTCodeQuestionDtoToModel`, handler/controller Update+Delete
- Produces: `PUT /api/v1/code_questions/:id`, `DELETE /api/v1/code_questions/:id`

- [ ] **Step 1: Update DTO**

Di `t_code_question_dto.go`:
- Hapus `TestCasesData`, `SolutionTemplate`, `ClassName` dari `TCodeQuestionCreateDto`.
- Tambah:
```go
type TCodeQuestionUpdateDto struct {
	SubLessonID  *int64  `json:"sub_lesson_id"`
	CodeQuestion *string `json:"code_question"`
	Image        *string `json:"image"`
	Score        *int    `json:"score"`
	Hint         *string `json:"hint"`
	IsActive     *bool   `json:"isactive"`
}
```

- [ ] **Step 2: Update mapper**

Di `t_code_question_mapper.go` tambah:
```go
func UpdateTCodeQuestionDtoToModel(dto *dto.TCodeQuestionUpdateDto) (map[string]interface{}, error) {
	payload := make(map[string]interface{})
	if dto.SubLessonID != nil {
		payload["sub_lesson_id"] = *dto.SubLessonID
	}
	if dto.CodeQuestion != nil {
		payload["code_question"] = *dto.CodeQuestion
	}
	if dto.Image != nil {
		payload["image"] = *dto.Image
	}
	if dto.Score != nil {
		payload["score"] = *dto.Score
	}
	if dto.Hint != nil {
		payload["hint"] = *dto.Hint
	}
	if dto.IsActive != nil {
		payload["isactive"] = *dto.IsActive
	}
	return payload, nil
}
```

- [ ] **Step 3: Update handler**

Di `t_code_question_handler.go` tambah:
```go
func (h *TCodeQuestionHandler) UpdateTCodeQuestionHandler(id int64, input *dto.TCodeQuestionUpdateDto) (*dto.TCodeQuestionResponseDto, error) {
	db := h.Service.GetDB().Begin()
	committed := false
	defer func() {
		if r := recover(); r != nil {
			db.Rollback()
			panic(r)
		}
		if !committed {
			db.Rollback()
		}
	}()

	svc := h.Service.WithTx(db)

	payload, err := mapper.UpdateTCodeQuestionDtoToModel(input)
	if err != nil {
		return nil, err
	}

	updated, err := svc.UpdateCodeQuestion(id, payload)
	if err != nil {
		return nil, err
	}

	if err := db.Commit().Error; err != nil {
		return nil, err
	}
	committed = true

	return mapper.TCodeQuestionModelToResponseDto(updated)
}

func (h *TCodeQuestionHandler) DeleteTCodeQuestionHandler(id int64) error {
	db := h.Service.GetDB().Begin()
	committed := false
	defer func() {
		if r := recover(); r != nil {
			db.Rollback()
			panic(r)
		}
		if !committed {
			db.Rollback()
		}
	}()

	svc := h.Service.WithTx(db)

	if err := svc.DeleteCodeQuestion(id); err != nil {
		return err
	}

	if err := db.Commit().Error; err != nil {
		return err
	}
	committed = true
	return nil
}
```

- [ ] **Step 4: Update controller**

Di `t_code_question_controller.go` tambah:
```go
func UpdateTCodeQuestion(cn *container.AppContainer) fiber.Handler {
	return func(c *fiber.Ctx) error {
		id, err := strconv.ParseInt(c.Params("id"), 10, 64)
		if err != nil {
			return presenters.ErrorResponseWithMessage(c, fiber.StatusBadRequest, "Invalid question ID")
		}

		var input dto.TCodeQuestionUpdateDto
		if err := c.BodyParser(&input); err != nil {
			return presenters.ErrorResponseWithMessage(c, fiber.StatusBadRequest, "Invalid request")
		}

		updated, err := cn.TCodeQuestionHandler.UpdateTCodeQuestionHandler(id, &input)
		if err != nil {
			return presenters.ErrorResponse(c, fiber.StatusInternalServerError, err)
		}
		return presenters.SuccessResponse(c, updated)
	}
}

func DeleteTCodeQuestion(cn *container.AppContainer) fiber.Handler {
	return func(c *fiber.Ctx) error {
		id, err := strconv.ParseInt(c.Params("id"), 10, 64)
		if err != nil {
			return presenters.ErrorResponseWithMessage(c, fiber.StatusBadRequest, "Invalid question ID")
		}

		if err := cn.TCodeQuestionHandler.DeleteTCodeQuestionHandler(id); err != nil {
			return presenters.ErrorResponse(c, fiber.StatusInternalServerError, err)
		}
		return presenters.SuccessResponseWithMessage(c, "Soal berhasil dihapus", nil)
	}
}
```

- [ ] **Step 5: Update routes**

Di `t_code_question_routes.go` jadikan:
```go
app.Get("/sub_lesson/:subLessonID", controllers.GetTcodeQuestionsBySubLessonID(c))
app.Get("/:id", controllers.GetTCodeQuestionByID(c))
app.Post("/", middleware.RequireRole("admin"), controllers.CreateTCodeQuestions(c))
app.Put("/:id", middleware.RequireRole("admin"), controllers.UpdateTCodeQuestion(c))
app.Delete("/:id", middleware.RequireRole("admin"), controllers.DeleteTCodeQuestion(c))
app.Post("/:questionID/run", controllers.RunCodeTest(c))
app.Post("/:questionID/submit", controllers.SubmitCodeTest(c))
```

- [ ] **Step 6: Verifikasi kompilasi**

Run: `go build ./...`
Expected: sukses.

---

## Task 5: BE — DTO + mapper + handler + controller + routes Essay Question

**Files:**
- Modify: `bajapro-be/src/api/http/controllers/v1/dto/essay_question_dto.go`
- Modify: `bajapro-be/src/api/http/controllers/v1/mapper/essay_question_mapper.go`
- Modify: `bajapro-be/src/api/http/controllers/v1/handlers/essay_question_handler.go`
- Modify: `bajapro-be/src/api/http/controllers/v1/t_essay_question_controller.go`
- Modify: `bajapro-be/src/api/http/routes/v1/t_essay_question_routes.go`

**Interfaces:**
- Produces: `dto.EssayQuestionUpdateDto`, `mapper.UpdateEssayQuestionDtoToModel`
- Produces: `PUT /api/v1/essay_questions/:id`, `DELETE /api/v1/essay_questions/:id`
- Consumes: `EssayQuestionService.UpdateEssayQuestion`, `DeleteEssayQuestion`

- [ ] **Step 1: Update DTO**

Di `essay_question_dto.go`:
```go
type EssayQuestionCreateDto struct {
	SubLessonID    int64  `json:"sub_lesson_id"`
	CodeQuestionId int64  `json:"code_question_id" validate:"required"`
	EssayQuestion  string `json:"essay_question" validate:"required"`
	Answer         string `json:"answer"`
	Answer2        string `json:"answer_2"`
	Answer3        string `json:"answer_3"`
	Answer4        string `json:"answer_4"`
}

type EssayQuestionUpdateDto struct {
	SubLessonID    *int64  `json:"sub_lesson_id"`
	CodeQuestionID *int64  `json:"code_question_id"`
	EssayQuestion  *string `json:"essay_question"`
	Answer         *string `json:"answer"`
	Answer2        *string `json:"answer_2"`
	Answer3        *string `json:"answer_3"`
	Answer4        *string `json:"answer_4"`
	IsActive       *bool   `json:"isactive"`
}
```

- [ ] **Step 2: Update mapper**

Di `essay_question_mapper.go`: tambahkan `SubLessonID: dto.SubLessonID` pada `CreateEssayQuestionDtoToModel`, lalu tambah:
```go
func UpdateEssayQuestionDtoToModel(dto *dto.EssayQuestionUpdateDto) (map[string]interface{}, error) {
	payload := make(map[string]interface{})
	if dto.SubLessonID != nil {
		payload["sub_lesson_id"] = *dto.SubLessonID
	}
	if dto.CodeQuestionID != nil {
		payload["code_question_id"] = *dto.CodeQuestionID
	}
	if dto.EssayQuestion != nil {
		payload["essay_question"] = *dto.EssayQuestion
	}
	if dto.Answer != nil {
		payload["answer"] = *dto.Answer
	}
	if dto.Answer2 != nil {
		payload["answer_2"] = *dto.Answer2
	}
	if dto.Answer3 != nil {
		payload["answer_3"] = *dto.Answer3
	}
	if dto.Answer4 != nil {
		payload["answer_4"] = *dto.Answer4
	}
	if dto.IsActive != nil {
		payload["isactive"] = *dto.IsActive
	}
	return payload, nil
}
```

- [ ] **Step 3: Update handler**

Di `essay_question_handler.go` tambah Update/Delete dengan pola transaksi seperti code question. Untuk delete cukup panggil service langsung (tanpa tx wajib, mengikuti `DeleteMLevelHandler`):
```go
func (h *EssayQuestionHandler) UpdateEssayQuestionHandler(id int64, input *dto.EssayQuestionUpdateDto) (*dto.EssayQuestionResponseDto, error) {
	db := h.Service.GetDB().Begin()
	committed := false
	defer func() {
		if r := recover(); r != nil {
			db.Rollback()
			panic(r)
		}
		if !committed {
			db.Rollback()
		}
	}()

	svc := h.Service.WithTx(db)

	payload, err := mapper.UpdateEssayQuestionDtoToModel(input)
	if err != nil {
		return nil, err
	}

	updated, err := svc.UpdateEssayQuestion(id, payload)
	if err != nil {
		return nil, err
	}

	if err := db.Commit().Error; err != nil {
		return nil, err
	}
	committed = true

	return mapper.EssayQuestionModelToResponseDto(updated)
}

func (h *EssayQuestionHandler) DeleteEssayQuestionHandler(id int64) error {
	return h.Service.DeleteEssayQuestion(id)
}
```

- [ ] **Step 4: Update controller**

Di `t_essay_question_controller.go` tambah `UpdateEssayQuestion` dan `DeleteEssayQuestion` mengikuti pola controller code question, dengan pesan `"Essay question berhasil dihapus"`.

- [ ] **Step 5: Update routes**

```go
app.Get("/code_questions/:codeQuestionID", controllers.GetEssayQuestionsByCodeQuestionID(c))
app.Get("/:id", controllers.GetEssayQuestionByID(c))
app.Post("/", middleware.RequireRole("admin"), controllers.CreateEssayQuestions(c))
app.Put("/:id", middleware.RequireRole("admin"), controllers.UpdateEssayQuestion(c))
app.Delete("/:id", middleware.RequireRole("admin"), controllers.DeleteEssayQuestion(c))
```

- [ ] **Step 6: Verifikasi kompilasi**

Run: `go build ./...`
Expected: sukses.

---

## Task 6: FE — types + services (+ course lookup)

**Files:**
- Create: `bajapro-fe-revamp/src/features/question/types/questionTypes.ts`
- Create: `bajapro-fe-revamp/src/features/question/services/questionServices.ts`
- Modify: `bajapro-fe-revamp/src/features/course/services/courseServices.ts`

**Interfaces:**
- Produces: `CodeQuestion`, `EssayQuestion`, `QuestionFormValues`, `CreateCodeQuestionDTO`, `UpdateCodeQuestionDTO`, `CreateEssayDTO`, `UpdateEssayDTO`
- Produces: `questionServices.{getBySubLesson,getById,create,update,delete,getEssays,createEssay,updateEssay,deleteEssay}`
- Produces: `courseServices.getLessonById`, `courseServices.getSubLessonById`

- [ ] **Step 1: Buat types**

`questionTypes.ts`:
```ts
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
  essays: EssayFormValue[];
}

export interface CreateCodeQuestionDTO {
  sub_lesson_id: number;
  code_question: string;
  image?: string;
  score: number;
  hint?: string;
  isactive?: boolean;
}

export interface UpdateCodeQuestionDTO {
  sub_lesson_id?: number;
  code_question?: string;
  image?: string;
  score?: number;
  hint?: string;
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
```

- [ ] **Step 2: Buat services**

`questionServices.ts` memakai `apiRequest`:
```ts
import { apiRequest } from "@/lib/apiClient";
import type {
  CodeQuestion, CreateCodeQuestionDTO, CreateEssayDTO, EssayQuestion,
  UpdateCodeQuestionDTO, UpdateEssayDTO,
} from "../types/questionTypes";

export const questionServices = {
  getBySubLesson: (subLessonId: number) =>
    apiRequest<CodeQuestion[]>(`/code_questions/sub_lesson/${subLessonId}`),
  getById: (id: number) => apiRequest<CodeQuestion>(`/code_questions/${id}`),
  create: (data: CreateCodeQuestionDTO) =>
    apiRequest<CodeQuestion>("/code_questions", { method: "POST", body: data }),
  update: (id: number, data: UpdateCodeQuestionDTO) =>
    apiRequest<CodeQuestion>(`/code_questions/${id}`, { method: "PUT", body: data }),
  delete: (id: number) =>
    apiRequest<null>(`/code_questions/${id}`, { method: "DELETE" }),
  getEssays: (codeQuestionId: number) =>
    apiRequest<EssayQuestion[]>(`/essay_questions/code_questions/${codeQuestionId}`),
  createEssay: (data: CreateEssayDTO) =>
    apiRequest<EssayQuestion>("/essay_questions", { method: "POST", body: data }),
  updateEssay: (id: number, data: UpdateEssayDTO) =>
    apiRequest<EssayQuestion>(`/essay_questions/${id}`, { method: "PUT", body: data }),
  deleteEssay: (id: number) =>
    apiRequest<null>(`/essay_questions/${id}`, { method: "DELETE" }),
};

export default questionServices;
```

- [ ] **Step 3: Tambah lookup course service**

Di `courseServices.ts` tambah:
```ts
getLessonById: (id: number) => apiRequest<Lesson>(`/lessons/${id}`),
getSubLessonById: (id: number) => apiRequest<SubLesson>(`/sub_lessons/${id}`),
```

- [ ] **Step 4: Verifikasi typecheck**

Run: `npx tsc --noEmit` (workdir `bajapro-fe-revamp`)
Expected: tidak ada error baru dari file di atas.

---

## Task 7: FE — hook `useQuestion`

**Files:**
- Create: `bajapro-fe-revamp/src/features/question/hooks/useQuestion.ts`

**Interfaces:**
- Consumes: `questionServices`, tipe dari `questionTypes`
- Produces: `useQuestion()` → `{ questions, loading, error, fetchBySubLesson, saveQuestion, removeQuestion }`
  - `saveQuestion(values: QuestionFormValues, editId?: number): Promise<number>`
  - `removeQuestion(id: number): Promise<void>`

- [ ] **Step 1: Implement hook**

`"use client"`. State `questions`, `loading`, `error`. `fetchBySubLesson(subLessonId)` set loading lalu `questionServices.getBySubLesson`.

`saveQuestion`:
- create: `questionServices.create({ sub_lesson_id, code_question, image, score, hint, isactive: true })` → `created = res.data`; lalu untuk tiap essay `createEssay({ sub_lesson_id, code_question_id: created.id, ...fields, isactive: true })`. Bila salah satu gagal → `questionServices.delete(created.id)` (cleanup) lalu throw.
- edit (`editId`): `questionServices.update(editId, { sub_lesson_id, code_question, image, score, hint })`; untuk tiap essay: jika `essay.id` → `updateEssay`; else `createEssay` dengan `code_question_id: editId`.
- kembalikan id (created.id atau editId).

`removeQuestion`: `questionServices.delete(id)` lalu fetch ulang bila ada sublesson aktif.

- [ ] **Step 2: Verifikasi typecheck**

Run: `npx tsc --noEmit`
Expected: sukses.

---

## Task 8: FE — halaman list `MasterQuestion` + route

**Files:**
- Create: `bajapro-fe-revamp/src/features/question/components/MasterQuestion.tsx`
- Create: `bajapro-fe-revamp/src/app/(admin)/manage-material/question/page.tsx`

**Interfaces:**
- Consumes: `useQuestion`, `courseServices`, `MasterTemplate`, `Button`
- Produces: route `/manage-material/question`

- [ ] **Step 1: Implement `MasterQuestion.tsx`**

`"use client"`. State: `courses`, `lessons`, `subLessons`, `courseId`, `lessonId`, `subLessonId`, `search`. Load courses on mount (`courseServices.getCourses`), lessons on course change (`getLessons(courseId)`), sublessons on lesson change (`getSubLessons(lessonId)`). Saat sublesson berubah panggil `fetchBySubLesson(subLessonId)`.

Gunakan `MasterTemplate<CodeQuestion>`:
- `title="List Question"`, `subtitle="Kelola soal coding dan essay per sub lesson"`, `addLabel="Tambah Soal"`.
- `extraActions` berisi 3 `Select` (Course/Lesson/Sub Lesson) dengan `onChange` cascade + reset anak.
- `onAdd`: jika `!subLessonId` → `message.warning("Pilih sub lesson dulu")`; selain itu `router.push(\`/manage-material/question/add?subLessonId=${subLessonId}\`)`.
- `onSearch={setSearch}`.
- `tableProps.columns`: No, Soal (render HTML 100 char), Score, Status (Tag), Aksi (Edit → `router.push(\`/manage-material/question/${record.id}\`)`, Hapus → `Popconfirm` + `removeQuestion`).
- `tableProps.dataSource`: `questions` difilter `search` berdasarkan teks soal.
- Tampilkan pesan error dari hook via `App.useApp().message`.

- [ ] **Step 2: Buat page**

`page.tsx` (server component): `Suspense` + `AdminGuard` + `<MasterQuestion />`.

- [ ] **Step 3: Verifikasi typecheck**

Run: `npx tsc --noEmit`
Expected: sukses.

---

## Task 9: FE — form `QuestionForm` + route add/edit

**Files:**
- Create: `bajapro-fe-revamp/src/features/question/components/QuestionForm.tsx`
- Create: `bajapro-fe-revamp/src/app/(admin)/manage-material/question/add/page.tsx`
- Create: `bajapro-fe-revamp/src/app/(admin)/manage-material/question/[id]/page.tsx`

**Interfaces:**
- Consumes: `useQuestion`, `questionServices.getById/getEssays`, `courseServices`, `RichTextEditor`, `Button`
- Produces: route `/manage-material/question/add`, `/manage-material/question/[id]`
- Props: `QuestionForm({ questionId?: number; initialSubLessonId?: number })`

- [ ] **Step 1: Implement `QuestionForm.tsx`**

`"use client"`. Props `questionId?`, `initialSubLessonId?`.
- State: `courses`, `lessons`, `subLessons`, `loadingDetail`, `submitting`.
- On mount load courses.
- Create mode (`!questionId && initialSubLessonId`): reverse lookup sublesson → lesson → course, lalu set form `sub_lesson_id` dan load lessons+sublessons.
- Edit mode (`questionId`): `questionServices.getById(questionId)` → ambil `sub_lesson_id` → `getSubLessonById` → `getLessonById` → load lessons+sublessons → `getEssays(questionId)` → `form.setFieldsValue({...detail, essays})`.
- Handler cascade: course change reset lesson/sublesson + load lessons; lesson change reset sublesson + load sublessons.
- Layout (3 Card):
  1. "Pengaturan Soal": `Select` Course/Lesson/Sub Lesson (required).
  2. "Code Question": `Form.Item name="code_question"` → `<RichTextEditor placeholder="Tulis studi kasus..." />`; `InputNumber` score (min 0 max 100); `Input.TextArea` hint (opsional, starter code); `Input` image URL (opsional).
  3. "Essay Question": `Form.List name="essays"` dengan `initialValues` create `{ essays: [{}, {}, {}] }`; tiap kartu: hidden `id`, `RichTextEditor` untuk `essay_question`, 4 `Input.TextArea` (`answer`, `answer_2`, `answer_3`, `answer_4`), semua required.
- Tombol: Kembali (`router.push("/manage-material/question")`) + Simpan (`htmlType="submit"`, loading).
- Submit: `await saveQuestion(values, questionId)` → `message.success` → `router.push("/manage-material/question")`.

- [ ] **Step 2: Buat page add**

`add/page.tsx` client component dengan `useSearchParams` di dalam `Suspense`; bungkus `AdminGuard`; render `<QuestionForm initialSubLessonId={Number(subLessonId) || undefined} />`.

- [ ] **Step 3: Buat page edit**

`[id]/page.tsx` async server component; `params` Promise; bungkus `Suspense` + `AdminGuard`; render `<QuestionForm questionId={Number(id)} />`.

- [ ] **Step 4: Verifikasi**

Run: `npx tsc --noEmit` lalu `npm run lint`
Expected: sukses tanpa error.

---

## Task 10: Verifikasi akhir

- [ ] **Step 1: BE build**

Run: `go build ./...` (workdir `bajapro-be/src`)
Expected: sukses.

- [ ] **Step 2: FE typecheck + lint**

Run: `npx tsc --noEmit` dan `npm run lint` (workdir `bajapro-fe-revamp`)
Expected: sukses.

- [ ] **Step 3: Smoke test manual (bila BE & DB berjalan)**

1. Buka `/manage-material/question`, pilih Course → Lesson → Sub Lesson.
2. Tambah soal: isi studi kasus, score, 3 essay + jawaban → Simpan.
3. Cek list menampilkan soal; Edit mengisi ulang cascade + essay; ubah → Simpan.
4. Hapus soal → hilang dari list dan essay ikut terhapus.
5. `GET /api/v1/materials/tree?course_id=..&level_id=..` memuat `codeQuestion` + `essayQuestions` untuk sub lesson tersebut.