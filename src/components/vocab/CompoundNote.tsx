import React from 'react';

/** Ba quy tắc đọc từ ghép, mở ra xem khi cần. */
export const CompoundNote: React.FC = () => (
  <details className="mt-7">
    <summary className="inline-flex min-h-11 items-center font-semibold text-brand">Compound nouns: 1-minute guide</summary>
    <ol className="mt-1 max-w-prose list-decimal space-y-3 pl-5 leading-relaxed">
      <li><b>Hiểu từ phía sau.</b> Từ cuối là nghĩa chính, từ trước nói rõ loại nào: <b>bus stop</b> là một loại <i>stop</i>, còn <b>shoe shop</b> là một loại <i>shop</i>. Tiếng Việt nói ngược lại nên dễ dịch nhầm.</li>
      <li><b>Coi cả cụm là một từ khi nghe.</b> Thường nhấn mạnh từ đầu: <b>BUS stop</b>, <b>CREDIT card</b>. Khi từ đầu là tính từ thì hay nhấn từ sau: <b>part-time JOB</b>.</li>
      <li><b>Viết đúng dạng.</b> Có từ viết rời (<b>car park</b>), có từ viết liền (<b>bathroom</b>), có từ dùng gạch nối (<b>part-time</b>). Số nhiều thêm vào từ cuối: <b>bus stops</b>. Trong bài nghe, thiếu <b>s</b> là mất điểm.</li>
    </ol>
  </details>
);
