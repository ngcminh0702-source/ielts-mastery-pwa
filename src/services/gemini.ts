export interface GeminiTranslationResult {
  translation: string;
  structureAnalysis: string;
  vocabNotes: string;
}

export const RECOMMENDED_GEMINI_MODELS = [
  { id: 'gemini-4-hydrogen', label: 'Gemini 4 Hydrogen (Nhanh, mặc định)' },
  { id: 'gemini-4-neon', label: 'Gemini 4 Neon (Cân bằng, thông minh)' },
  { id: 'gemini-3.8-flash', label: 'Gemini 3.8 Flash (Ổn định)' },
  { id: 'gemini-4-carbon', label: 'Gemini 4 Carbon (Chuyên sâu)' },
];

export async function fetchAvailableGeminiModels(apiKey: string): Promise<string[]> {
  if (!apiKey.trim()) throw new Error('Vui lòng nhập Gemini API Key.');
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey.trim())}`
  );
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Lỗi lấy danh sách model (${res.status}): ${err}`);
  }
  const data = await res.json();
  const models: string[] = (data.models || [])
    .filter((m: { supportedGenerationMethods?: string[] }) =>
      m.supportedGenerationMethods?.includes('generateContent')
    )
    .map((m: { name: string }) => m.name.replace(/^models\//, ''));
  return models;
}

/** Lỗi gọi AI đã viết sẵn bằng tiếng Việt, hiện thẳng cho người học. */
export class AiError extends Error {}
export type GeminiPart = { text: string } | { inline_data: { mime_type: string; data: string } };

/** Đổi mã lỗi của Google thành lời dễ hiểu, kèm việc cần làm. */
export function explainAiFailure(status: number, body = ''): string {
  if (status === 429) return 'Hết lượt AI miễn phí lúc này. Đợi vài phút hoặc mai chấm lại, bài vẫn còn nguyên.';
  if ((status === 400 && /api.?key/i.test(body)) || status === 401 || status === 403) return 'API key không dùng được. Kiểm tra lại key trong Cài đặt.';
  if (status === 404) return 'Model đang chọn không còn dùng được. Vào Cài đặt chọn model khác.';
  if (status === 400 || status === 413) return 'AI không nhận nội dung này. Thử lại với bài ngắn hơn hoặc đổi model trong Cài đặt.';
  if (status >= 500) return 'Máy chủ AI đang bận. Vài phút nữa bấm lại, bài vẫn còn nguyên.';
  return `AI báo lỗi ${status}. Thử lại sau, bài vẫn còn nguyên.`;
}

const AI_TIMEOUT_MS = 120_000;
export async function callGemini(apiKey: string, model: string, prompt: string | GeminiPart[], jsonMode = false): Promise<string> {
  if (!apiKey.trim()) throw new AiError('Chưa có Gemini API key. Nhập key trong Cài đặt rồi thử lại.');
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model || 'gemini-4-hydrogen'
  )}:generateContent?key=${encodeURIComponent(apiKey.trim())}`;

  const body: Record<string, unknown> = { contents: [{ parts: typeof prompt === 'string' ? [{ text: prompt }] : prompt }] };
  if (jsonMode) body.generationConfig = { responseMimeType: 'application/json' };

  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), AI_TIMEOUT_MS);
  let res: Response;
  let raw: string;
  try {
    res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: abort.signal });
    raw = await res.text();
  } catch {
    throw new AiError(abort.signal.aborted ? 'AI trả lời quá lâu nên đã dừng. Bấm lại lần nữa, bài vẫn còn nguyên.' : 'Không kết nối được tới AI. Kiểm tra mạng rồi thử lại, bài vẫn còn nguyên.');
  } finally {
    clearTimeout(timer);
  }
  if (!res.ok) throw new AiError(explainAiFailure(res.status, raw));
  let text: unknown;
  try {
    const parts = JSON.parse(raw)?.candidates?.[0]?.content?.parts;
    text = Array.isArray(parts) ? parts.map((p: { text?: string; thought?: boolean }) => (p.thought ? '' : p.text ?? '')).join('') : '';
  } catch { text = ''; }
  if (typeof text !== 'string' || !text.trim()) throw new AiError('AI không trả lời nội dung nào. Bấm lại lần nữa, bài vẫn còn nguyên.');
  return text;
}

export async function translateAndAnalyze(
  apiKey: string,
  model: string,
  selectedText: string
): Promise<GeminiTranslationResult> {
  const prompt = `Bạn là trợ lý học IELTS cho người tư duy logic (khối A). Hãy phân tích đoạn tiếng Anh sau:
"${selectedText}"

Trả về JSON thuần (không markdown) với đúng 3 khóa:
- "translation": Nghĩa tiếng Việt sát ngữ cảnh, tự nhiên.
- "structureAnalysis": Phân tích cấu trúc câu theo ký hiệu logic (ví dụ: [S] + [V] + [O], mệnh đề quan hệ, cụm giới từ, thì sử dụng). Nếu chỉ là 1 từ/cụm từ ngắn, ghi rõ từ loại và vai trò ngữ pháp.
- "vocabNotes": Giải thích ngắn gọn từ khóa/collocation ăn điểm IELTS (nếu có).`;

  const raw = await callGemini(apiKey, model, prompt, true);
  try {
    const parsed = JSON.parse(raw);
    return {
      translation: parsed.translation || raw,
      structureAnalysis: parsed.structureAnalysis || 'Không có phân tích cấu trúc.',
      vocabNotes: parsed.vocabNotes || '',
    };
  } catch {
    return {
      translation: raw,
      structureAnalysis: 'Không thể tách JSON tự động.',
      vocabNotes: '',
    };
  }
}

export type WritingTaskType = 'task1' | 'task2';

function detectWritingTaskType(taskPrompt: string, explicit?: WritingTaskType): WritingTaskType {
  if (explicit) return explicit;
  if (/task\s*1|chart|graph|table|diagram|process|map|150\s*words/i.test(taskPrompt)) {
    return 'task1';
  }
  return 'task2';
}

export async function gradeIeltsWriting(
  apiKey: string,
  model: string,
  taskPrompt: string,
  essay: string,
  taskType?: WritingTaskType
): Promise<string> {
  const resolvedType = detectWritingTaskType(taskPrompt, taskType);
  const wordCount = essay.trim() ? essay.trim().split(/\s+/).length : 0;
  const minWords = resolvedType === 'task1' ? 150 : 250;

  const rubricGuide =
    resolvedType === 'task1'
      ? `ĐÂY LÀ IELTS ACADEMIC WRITING TASK 1 (tối thiểu 150 từ, hiện tại: ${wordCount} từ).
Chấm chặt theo tiêu chí Task 1:
- **Task Achievement (TA)**: Có viết đoạn Overview tổng quan xu hướng chính không? (Thiếu Overview → TA tối đa 5.0). Có chọn đúng số liệu/đặc điểm nổi bật và so sánh logic không? Có lỡ đưa ý kiến cá nhân không?
- **Coherence & Cohesion (CC)**: Chia đoạn hợp lý (Intro → Overview → Body 1 → Body 2), nhóm dữ liệu thông minh.
- **Lexical Resource (LR)**: Từ vựng miêu tả xu hướng, tỷ lệ, so sánh (soar, plateau, account for, whereas...).
- **Grammatical Range & Accuracy (GRA)**: Chia đúng thì theo mốc thời gian, câu ghép/câu phức so sánh.`
      : `ĐÂY LÀ IELTS ACADEMIC WRITING TASK 2 (tối thiểu 250 từ, hiện tại: ${wordCount} từ).
Chấm chặt theo tiêu chí Task 2:
- **Task Response (TR)**: Có trả lời ĐỦ mọi vế câu hỏi không? Lập trường (Position) có rõ ràng xuyên suốt bài không? Mỗi đoạn thân bài có đủ chuỗi logic PEEL (Point → Explain → Example) không?
- **Coherence & Cohesion (CC)**: Mạch lập luận rõ ràng kiểu khối A, không lạm dụng từ nối máy móc (Firstly, Secondly...).
- **Lexical Resource (LR)**: Collocations tự nhiên theo chủ đề, tránh lặp từ và tránh dịch word-by-word từ tiếng Việt.
- **Grammatical Range & Accuracy (GRA)**: Đa dạng câu phức (Although, Whereas, Relative Clauses, Conditionals), kiểm soát lỗi mạo từ/chia động từ.`;

  const prompt = `Bạn là giám khảo IELTS chính thức chấm bài cho học viên khối A (mục tiêu 6.5+, không kỹ năng nào dưới 6.0).
${rubricGuide}

Đề bài:
${taskPrompt || '(Không cung cấp đề bài, hãy đánh giá dựa trên nội dung bài viết)'}

Bài viết của học viên (${wordCount}/${minWords} từ):
"""
${essay}
"""

Hãy trình bày kết quả chấm bài RÕ RÀNG, SONG NGỮ (giải thích tiếng Việt, câu sửa tiếng Anh) theo đúng 5 mục sau:
1. **BẢNG ĐIỂM ƯỚC LƯỢNG**:
   - ${resolvedType === 'task1' ? 'Task Achievement (TA)' : 'Task Response (TR)'}: X.X
   - Coherence & Cohesion (CC): X.X
   - Lexical Resource (LR): X.X
   - Grammatical Range & Accuracy (GRA): X.X
   - **OVERALL BAND: X.X** (ghi rõ 1 dòng nhận xét xem đã qua ngưỡng an toàn 6.0 chưa)
2. **PHÂN TÍCH NGẮN 4 TIÊU CHÍ** (mỗi tiêu chí 1–2 câu đi thẳng vào điểm cộng và điểm trừ).
3. **SỬA LỖI TỪNG CÂU (3–5 câu yếu nhất trong bài)**:
   Với mỗi câu, viết đúng định dạng:
   - ❌ Gốc: "..."
   - ✅ Nâng Band 6.5–7.0: "..."
   - 💡 Lý do: (ngắn gọn bằng tiếng Việt)
4. **5 COLLOCATION / PARAPHRASE NÊN LƯU VÀO SRS** (từ gốc trong bài → cụm ăn điểm IELTS + nghĩa Việt).
5. **ĐOẠN MẪU NÂNG CẤP (BAND 7.0+)**: Viết lại 1 đoạn ngắn (3–4 câu) cho phần yếu nhất trong bài để học viên học cách hành văn tự nhiên.`;

  return callGemini(apiKey, model, prompt, false);
}

export async function reviewWritingOutline(
  apiKey: string,
  model: string,
  taskPrompt: string,
  outline: string,
  taskType?: WritingTaskType
): Promise<string> {
  const resolvedType = detectWritingTaskType(taskPrompt, taskType);
  const prompt = `Bạn là huấn luyện viên IELTS Writing cho người khối A (hay bị bí ý tưởng hoặc lo lạc đề).
Loại bài: IELTS Academic Writing ${resolvedType === 'task1' ? 'Task 1' : 'Task 2'}.

Đề bài:
${taskPrompt}

Dàn ý nháp của học viên:
"""
${outline || '(Học viên đang bí ý, chưa có dàn ý — hãy gợi ý dàn ý hoàn chỉnh kiểu khối A!)'}
"""

Hãy phản hồi ngắn gọn, thực chiến bằng tiếng Việt + từ khóa tiếng Anh theo 4 mục:
1. **Kiểm tra hướng đi (Đúng đề hay có nguy cơ lạc đề?)**
2. **Dàn ý chuẩn hóa 4 đoạn (Intro / ${resolvedType === 'task1' ? 'Overview / Body 1 / Body 2' : 'Thesis / Body 1 (PEEL) / Body 2 (PEEL) / Conclusion'})** — ngắn gọn bằng gạch đầu dòng.
3. **2 Ví dụ thực tế dễ viết** (nếu phù hợp có thể liên hệ sức khỏe, ngành thực phẩm, công việc, giáo dục/du học).
4. **6 Collocations tiếng Anh (kèm nghĩa Việt)** dùng thẳng vào bài này để kéo Lexical Resource lên 6.5+.`;

  return callGemini(apiKey, model, prompt, false);
}

export async function suggestLessonFocus(
  apiKey: string,
  model: string,
  docName: string,
  skill: string,
  stage: number
): Promise<string> {
  const prompt = `Bạn là huấn luyện viên IELTS cho người tư duy logic (khối A), mục tiêu Aptis B1 -> IELTS 6.5 trong 10 tháng (90 phút/tối).
Học viên chuẩn bị học tài liệu: "${docName}" (Kỹ năng: ${skill}, Giai đoạn: ${stage}/4).

Hãy gợi ý ngắn gọn bằng tiếng Việt (tối đa 5 gạch đầu dòng):
1. Trọng tâm cần đạt được trong buổi học này.
2. Phương pháp tiếp cận theo tư duy logic / công thức cho tài liệu này.
3. Các bẫy hoặc lỗi sai phổ biến cần tránh.
4. Đầu ra cụ thể cần lưu vào SRS 1-3-7-14-30 ngày hoặc Error Log sau khi học xong.`;

  return callGemini(apiKey, model, prompt, false);
}

export interface GeneratedQuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export async function generateInteractiveQuiz(
  apiKey: string,
  model: string,
  docName: string,
  skill: string,
  stage: number,
  count = 5
): Promise<GeneratedQuizQuestion[]> {
  const prompt = `Bạn là giáo viên IELTS tạo bài tập thực hành cho học viên mục tiêu 6.5 (tư duy logic).
Tài liệu đang học: "${docName}" (Kỹ năng: ${skill}, Giai đoạn: ${stage}/4).

Hãy tạo đúng ${count} câu hỏi trắc nghiệm tiếng Anh sát với nội dung tài liệu và kỹ năng trên để học viên làm bài trực tiếp.
Trả về JSON array thuần (không markdown), mỗi phần tử có đúng 4 khóa:
- "question": Câu hỏi hoặc câu điền khuyết bằng tiếng Anh (nếu là Reading/Writing/Listening, đưa ngữ cảnh ngắn 1-2 câu).
- "options": Mảng đúng 4 đáp án lựa chọn ["A...", "B...", "C...", "D..."].
- "correctIndex": Số nguyên 0, 1, 2 hoặc 3 chỉ đáp án đúng.
- "explanation": Giải thích ngắn gọn bằng tiếng Việt theo tư duy logic/công thức.`;

  const raw = await callGemini(apiKey, model, prompt, true);
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed)) throw new Error('Gemini không trả về mảng câu hỏi hợp lệ.');
  return parsed;
}
