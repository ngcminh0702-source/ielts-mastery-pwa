# IELTS Mastery PWA — Lộ trình nâng cấp 18 Trạm (Aptis B1 → IELTS 6.5 trong 9 tháng)

- **Học viên mục tiêu**: Người khối A đã đi làm (ngành Thực phẩm), học để tự tin giao tiếp & đi du học.
- **Mục tiêu**: IELTS 6.5 Academic (không kỹ năng nào dưới 6.0) trong **9 tháng (36 tuần)**.
- **3 điểm nghẽn cần xử lý**: Thiếu từ vựng · Nghe không kịp · Bí ý tưởng diễn đạt.
- **Nguyên tắc nội dung**: Học lý thuyết song ngữ Anh–Việt trước → Thực hành phản xạ → Áp dụng đề IELTS thật phân tầng.

## Tiến độ 18 Trạm

### Khối A — Nền tảng Lý thuyết, Audio thật & AI Chấm bài (Trạm 1–4)
- [x] **Trạm 1**: Chuẩn hóa lộ trình 9 tháng (36 tuần) + cơ chế Thẻ Lý Thuyết Song Ngữ (`theoryCard`) học trước làm sau trong `DuolingoLessonRunner`.
- [x] **Trạm 2**: Nâng cấp Trình phát Audio thật (`SmartAudioPlayer`: MP3/WAV, chọn file từ máy, dán URL, fallback TTS, tua lùi 3s/5s, tốc độ 0.75x–1.25x, chế độ Shadowing) cho cả Bài học và Phòng thi.
- [x] **Trạm 3**: Nâng cấp AI Giám khảo Writing (tách chuẩn chấm Task 1 & Task 2, sửa từng câu lỗi → câu nâng band 6.5–7.0, AI gợi ý/chấm dàn ý trước khi viết).
- [x] **Trạm 4**: Xây dựng Kho Lý thuyết IELTS Writing & Speaking kiểu khối A (6 dạng Task 1 + 5 dạng Task 2 + Ma trận 5 góc nhìn chống bí ý tưởng + Speaking Part 1–2–3, lồng ghép ví dụ ngành Thực phẩm / Công việc / Du học).

### Khối B — Nâng cấp nội dung 36 Tuần theo chuẩn Theory-First (Trạm 5–10)
- [x] **Trạm 5**: Viết lại chuẩn mẫu Tháng 1 (Tuần 1–4) — Tầng 1 (B1 → 4.5–5.0) với đầy đủ `theoryCard` song ngữ + bài tập sát IELTS.
- [x] **Trạm 6**: Nâng cấp Tháng 2 (Tuần 5–8) — Tầng 1 hoàn thiện (5.0).
- [x] **Trạm 7**: Nâng cấp Tháng 3–4 (Tuần 9–16) — Tầng 2 (5.0 → 5.5): Complete IELTS & Collins Reading/Listening + Paraphrase.
- [x] **Trạm 8**: Nâng cấp Tháng 5 (Tuần 17–20) — Tầng 2 hoàn thiện (5.5 → 6.0): Collins Writing/Speaking + đề kỹ năng.
- [x] **Trạm 9**: Nâng cấp Tháng 6–7 (Tuần 21–28) — Tầng 3 (6.0 → 6.5): IELTS Advantage + Simon 24 + Official Cambridge Guide.
- [x] **Trạm 10**: Xây mới Tháng 8–9 (Tuần 29–36) — Tầng 4 (6.5+): Nước rút thực chiến & rà soát lỗ hổng.

### Khối C — Ngân hàng 100 Đề IELTS luyện tự do (Trạm 11–17)
- [x] **Trạm 11**: Nâng cấp kiến trúc Ngân hàng 100 Đề trong `ExamRoomView` (bộ lọc Kỹ năng / Band / Chủ đề / Chưa làm, Thi thật vs Luyện tập, lazy-loading).
- [x] **Trạm 12**: Nạp Đề 01–20 (Reading Tầng 1–2, band 4.5–5.5).
- [x] **Trạm 13**: Nạp Đề 21–35 (Reading Tầng 3–4, band 6.0–6.5+).
- [x] **Trạm 14**: Nạp Đề 36–55 (Listening Tầng 1–4, 20 đề, hỗ trợ MP3 thật + transcript song ngữ).
- [x] **Trạm 15**: Nạp Đề 56–80 (Writing, 25 đề: 12 Task 1 + 13 Task 2 kèm dàn ý & bài mẫu 6.5–7.0).
- [x] **Trạm 16**: Nạp Đề 81–100 (Speaking Full 3 Parts, 20 đề kèm khung ý tưởng & mẫu nghe).
- [x] **Trạm 17**: Công cụ Gắn Audio MP3 hàng loạt + tối ưu PWA cache & code splitting.

### Khối D — Hoàn thiện (Trạm 18)
- [x] **Trạm 18**: Kiểm thử tổng thể (`tsc`, `vite build`, mobile/desktop, Supabase, Error Log, SRS), dọn lỗi và hoàn tất.
