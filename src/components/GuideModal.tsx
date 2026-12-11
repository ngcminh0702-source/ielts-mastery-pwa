import React from 'react';
import { BookOpen, Clock, Compass, Sparkles, X } from 'lucide-react';

export const GuideModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 text-slate-100 shadow-2xl p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold flex items-center gap-2">
            <Compass className="w-5 h-5 text-indigo-400" />
            Cách sử dụng App &amp; Chiến thuật Khối A (B1 → IELTS 6.5)
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* How to use */}
        <div className="rounded-xl bg-indigo-500/10 border border-indigo-500/25 p-4 space-y-2.5">
          <div className="text-xs font-bold uppercase text-indigo-400 flex items-center gap-1.5">
            <Clock className="w-4 h-4" />
            Quy trình 3 bước mỗi tối (Không cần tự bấm giờ)
          </div>
          <ul className="space-y-1.5 text-xs sm:text-sm text-slate-200">
            <li>
              <strong>1. Tự động tính giờ học:</strong> App tự nhận biết khi bạn bấm, gõ, đọc bài trên màn hình để cộng vào mục tiêu <strong>90 phút/tối</strong>. Nếu bạn rời màn hình quá 90 giây, đồng hồ tự tạm dừng.
            </li>
            <li>
              <strong>2. Học theo Bản đồ Duolingo:</strong> Bấm vào nút tròn đang phát sáng (<strong>HỌC NGAY</strong>) để làm bài trực tiếp từng câu một (ghép từ, điền khuyết, nghe, trắc nghiệm). Nếu hôm nay bận chưa học xong, bài đó tự động dồn sang ngày mai — không bị mất bài.
            </li>
            <li>
              <strong>3. Bôi đen là dịch &amp; lưu SRS:</strong> Quét chọn bất kỳ từ/câu tiếng Anh nào trên app để AI dịch sát ngữ cảnh, phân tích cấu trúc <code>S-V-O</code> và đẩy thẳng vào kho ôn tập <strong>1-3-7-14-30 ngày</strong>.
            </li>
          </ul>
        </div>

        {/* Khối A method per skill */}
        <div className="space-y-2.5">
          <div className="text-xs font-bold uppercase text-emerald-400 flex items-center gap-1.5">
            <BookOpen className="w-4 h-4" />
            Cách học từng phần hiệu quả cho người tư duy Logic (Khối A)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-800/70 border border-slate-700 space-y-1">
              <div className="font-bold text-indigo-300">1. Grammar = Công thức Toán học</div>
              <p className="text-slate-300">
                Không học vẹt định nghĩa dài dòng. Nhớ đúng khung biến số: <code>[S] + [V] + [O]</code>, trục thời gian của 6 thì cốt lõi, và 3 công thức ăn điểm (Điều kiện, Đảo ngữ, Rút gọn).
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-800/70 border border-slate-700 space-y-1">
              <div className="font-bold text-cyan-300">2. Vocab &amp; Phrasal = Cây Động từ gốc</div>
              <p className="text-slate-300">
                Gom cụm động từ theo gốc (<code>PUT</code>, <code>TAKE</code>, <code>GET</code>) và ôn theo chu kỳ 1-3-7-14-30 ngày để não giữ từ vựng dài hạn thay vì nhồi 1 lần rồi quên.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-800/70 border border-slate-700 space-y-1">
              <div className="font-bold text-amber-300">3. Reading = Soi tập hợp &amp; Lượng từ</div>
              <p className="text-slate-300">
                Không dịch cả bài. Tìm từ khóa cứng (năm, tên riêng) → đối chiếu câu chứa đáp án → kiểm tra bẫy lượng từ (<code>some ≠ all</code>, <code>may ≠ always</code>) để phân biệt FALSE vs NOT GIVEN.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-800/70 border border-slate-700 space-y-1">
              <div className="font-bold text-emerald-300">4. Listening = Bẫy Tự sửa (Self-correction)</div>
              <p className="text-slate-300">
                Đừng chốt đáp án ngay giây đầu tiên khi nghe thấy số/tên. Luôn đợi hết câu xem người nói có đổi ý (<code>oh wait, actually...</code>) không, rồi ghi lỗi hay sai vào Error Log.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-800/70 border border-slate-700 space-y-1">
              <div className="font-bold text-rose-300">5. Writing = Lập trình đoạn PEEL</div>
              <p className="text-slate-300">
                Mỗi đoạn thân bài viết đúng 4 bước: <strong>P</strong>oint (Luận điểm) → <strong>E</strong>xplain (Nhân quả A → B) → <strong>E</strong>xample → <strong>L</strong>ink. Dùng Idea Matrix 24 chủ đề Simon để không bao giờ bí ý.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-800/70 border border-slate-700 space-y-1">
              <div className="font-bold text-purple-300">6. Speaking = Công thức 3 câu</div>
              <p className="text-slate-300">
                Trả lời theo đúng 3 nhịp: <strong>1. Trả lời thẳng</strong> → <strong>2. Lý do (Because...)</strong> → <strong>3. Ví dụ thực tế</strong>. Dùng nút thu âm trong app để nghe lại lỗi phát âm âm cuối.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-800">
          <div className="text-xs text-slate-400 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-400" />
            Mẹo: Nhập Gemini API Key &amp; Supabase trong tab Cài đặt để đồng bộ iPhone/Máy tính.
          </div>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
          >
            Đã hiểu, bắt đầu học!
          </button>
        </div>
      </div>
    </div>
  );
};
