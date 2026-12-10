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

async function callGemini(apiKey: string, model: string, prompt: string, jsonMode = false): Promise<string> {
  if (!apiKey.trim()) {
    throw new Error('Chưa cấu hình Gemini API Key trong phần Cài đặt.');
  }
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model || 'gemini-4-hydrogen'
  )}:generateContent?key=${encodeURIComponent(apiKey.trim())}`;

  const body: Record<string, unknown> = {
    contents: [{ parts: [{ text: prompt }] }],
  };
  if (jsonMode) {
    body.generationConfig = { responseMimeType: 'application/json' };
  }

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API lỗi (${res.status}): ${errText}`);
  }
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Gemini không trả về nội dung.');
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

export async function gradeIeltsWriting(
  apiKey: string,
  model: string,
  taskPrompt: string,
  essay: string
): Promise<string> {
  const prompt = `Bạn là giám khảo IELTS chấm bài cho học viên mục tiêu 6.5+ (tư duy logic, rõ ràng).
Đề bài: ${taskPrompt || '(Không cung cấp đề bài, hãy đánh giá dựa trên nội dung bài viết)'}

Bài viết của học viên:
"""
${essay}
"""

Hãy nhận xét ngắn gọn, đi thẳng vào vấn đề bằng tiếng Việt theo 4 tiêu chí:
1. **Task Response / Achievement** (ước lượng band)
2. **Coherence & Cohesion** (ước lượng band)
3. **Lexical Resource** (ước lượng band)
4. **Grammatical Range & Accuracy** (ước lượng band)
5. **Band tổng ước lượng** & **3 lỗi cần sửa ngay kèm câu viết lại nâng band 7.0+**.`;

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
  stage: number
): Promise<GeneratedQuizQuestion[]> {
  const prompt = `Bạn là giáo viên IELTS tạo bài tập thực hành cho học viên mục tiêu 6.5 (tư duy logic).
Tài liệu đang học: "${docName}" (Kỹ năng: ${skill}, Giai đoạn: ${stage}/4).

Hãy tạo đúng 10 câu hỏi trắc nghiệm tiếng Anh sát với nội dung tài liệu và kỹ năng trên để học viên làm bài trực tiếp (đủ 30 phút luyện tập).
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
