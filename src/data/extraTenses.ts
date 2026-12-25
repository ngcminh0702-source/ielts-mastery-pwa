import type { SectionTheoryCard } from './duolingoPath';

/** Ba thì bộ bài gốc chưa dạy: quá khứ tiếp diễn, hiện tại hoàn thành tiếp diễn, quá khứ hoàn thành. Khóa là "tuần-ngày". */
export interface TenseDay { card: SectionTheoryCard; items: unknown[][] }

export const EXTRA_TENSES: Record<string, TenseDay> = {
  '1-4': {
    card: {
      title: 'Past continuous: was or were + V-ing',
      bilingualSummary: { en: '', vi: 'Quá khứ đơn là một chấm trên trục thời gian, quá khứ tiếp diễn là một đoạn thẳng. Việc đang kéo dài thì dùng was/were + V-ing, việc xen vào giữa thì dùng quá khứ đơn.' },
      formulas: [
        { label: 'In progress at a past time', pattern: 'S + was / were + V-ing', exampleEn: 'At 8 p.m. yesterday, we were having dinner.', exampleVi: 'Lúc 8 giờ tối qua, cả nhà đang ăn tối.' },
        { label: 'A short action interrupts a long one', pattern: 'While + long action, short action  |  When + short action, long action', exampleEn: 'While I was walking home, it started to rain.', exampleVi: 'Đang đi bộ về nhà thì trời bắt đầu mưa.' },
        { label: 'One after another: past simple only', pattern: 'S + V2, and then + S + V2', exampleEn: 'She closed the door and turned off the light.', exampleVi: 'Cô ấy đóng cửa rồi tắt đèn. Hai việc nối tiếp, không việc nào đang kéo dài.' },
      ],
      examTraps: ['Động từ chỉ trạng thái như know, want, like, believe không chia tiếp diễn: I knew him, không nói I was knowing him.', 'Kể chuyện ở Speaking Part 2: tả bối cảnh bằng quá khứ tiếp diễn, sự việc chính bằng quá khứ đơn.'],
    },
    items: [
      ['mc', 'I ___ a film when the lights went out.', ['watched', 'was watching', 'am watching', 'have watched'], 1, 'Đang xem (đoạn thẳng) thì đèn tắt (chấm) nên dùng was watching.'],
      ['mc', 'While they were driving to work, they ___ an accident.', ['were seeing', 'see', 'saw', 'have seen'], 2, 'Nhìn thấy tai nạn là việc ngắn xen vào nên dùng quá khứ đơn saw.'],
      ['gap', 'At nine o\'clock last night, my sister ___ (study) for a test.', ['was studying'], 'Tại một giờ cụ thể trong quá khứ, việc đang diễn ra: was studying.'],
      ['gap', 'The children ___ (play) in the garden when it began to snow.', ['were playing'], 'Children là số nhiều nên dùng were playing.'],
      ['mc', 'He opened the window and ___ out.', ['was looking', 'looked', 'looks', 'has looked'], 1, 'Hai việc nối tiếp nhau nên cả hai dùng quá khứ đơn.'],
      ['mc', 'Which sentence is correct?', ['I was knowing the answer.', 'I knew the answer.', 'I were knowing the answer.', 'I am knew the answer.'], 1, 'Know là động từ trạng thái, không chia tiếp diễn.'],
      ['gap', 'What ___ you doing when I called?', ['were'], 'You đi với were: What were you doing...?'],
      ['gap', 'Somebody ___ (steal) his bike while he was shopping.', ['stole'], 'Lấy trộm là việc ngắn xảy ra trong lúc đang mua sắm: stole.'],
      ['order', 'We were waiting for the bus when we met our teacher.', 'S + was/were + V-ing + when + S + V2', ['When we met our teacher we were waiting for the bus.']],
      ['order', 'She was cooking while her brother was cleaning the kitchen.', 'Hai việc kéo dài cùng lúc: cả hai vế dùng was/were + V-ing', ['While her brother was cleaning the kitchen she was cooking.']],
    ],
  },
  '1-5': {
    card: {
      title: 'Present perfect continuous: have or has been + V-ing',
      bilingualSummary: { en: '', vi: 'Hiện tại hoàn thành đếm kết quả (đã làm được bao nhiêu). Hiện tại hoàn thành tiếp diễn nhìn vào quá trình (đã làm suốt bao lâu và thường vẫn đang làm).' },
      formulas: [
        { label: 'How long: still going on', pattern: 'S + have / has been + V-ing + for / since', exampleEn: 'I have been learning English for six months.', exampleVi: 'Mình học tiếng Anh được sáu tháng rồi, vẫn đang học.' },
        { label: 'How many: the result', pattern: 'S + have / has + V3 + number', exampleEn: 'I have learned 900 words.', exampleVi: 'Mình đã học được 900 từ. Đếm được thì dùng dạng đơn.' },
        { label: 'State verbs stay simple', pattern: 'know, be, have, like, believe: have / has + V3', exampleEn: 'We have known each other since 2015.', exampleVi: 'Bọn mình quen nhau từ năm 2015.' },
      ],
      examTraps: ['Có for hoặc since kéo tới bây giờ thì không dùng hiện tại tiếp diễn: I am living here for two years là sai.', 'Speaking Part 1 hay hỏi How long have you been...? Trả lời cùng thì: I have been working there for a year.'],
    },
    items: [
      ['mc', 'She ___ for this company since 2019.', ['works', 'is working', 'has been working', 'was working'], 2, 'Since 2019 kéo tới bây giờ nên dùng has been working.'],
      ['mc', 'I have ___ three emails this morning.', ['been writing', 'written', 'wrote', 'writing'], 1, 'Đếm được ba email là kết quả nên dùng have written.'],
      ['gap', 'It ___ (rain) since six o\'clock, and it still has not stopped.', ['has been raining'], 'Mưa từ sáu giờ tới giờ chưa tạnh: has been raining.'],
      ['gap', 'How long have you ___ waiting here?', ['been'], 'How long have you been + V-ing.'],
      ['mc', 'Which sentence is correct?', ['I am living here for two years.', 'I have been living here for two years.', 'I live here since two years.', 'I was live here for two years.'], 1, 'For two years tới bây giờ dùng have been living.'],
      ['mc', 'We ___ each other for ten years.', ['have been knowing', 'are knowing', 'have known', 'know'], 2, 'Know là động từ trạng thái nên dùng have known.'],
      ['gap', 'My eyes hurt because I have been ___ (look) at a screen all day.', ['looking'], 'Quá trình kéo dài cả ngày để lại kết quả bây giờ: have been looking.'],
      ['gap', 'He has ___ (write) two hundred pages so far.', ['written'], 'Có số trang cụ thể, đếm được kết quả nên dùng has written.'],
      ['order', 'They have been building the new bridge for three years.', 'S + have been + V-ing + O + for + khoảng thời gian', ['For three years they have been building the new bridge.']],
      ['order', 'How long has your brother been studying in Canada?', 'How long + has + S + been + V-ing + nơi chốn'],
    ],
  },
  '2-6': {
    card: {
      title: 'Past perfect: had + V3',
      bilingualSummary: { en: '', vi: 'Khi kể hai việc đều đã qua, việc xảy ra trước dùng had + V3, việc sau dùng quá khứ đơn. Nghĩ như trục số: had + V3 là điểm nằm bên trái.' },
      formulas: [
        { label: 'Two past actions', pattern: 'S + had + V3 (first) + before / when / by the time + S + V2 (second)', exampleEn: 'The train had left before we reached the station.', exampleVi: 'Tàu đã chạy trước khi bọn mình tới ga.' },
        { label: 'After + the first action', pattern: 'After + S + had + V3, S + V2', exampleEn: 'After he had finished the report, he went home.', exampleVi: 'Viết xong báo cáo rồi anh ấy về nhà.' },
        { label: 'By + a past time', pattern: 'By + past time, S + had + V3', exampleEn: 'By 2010, the city had built two metro lines.', exampleVi: 'Tới năm 2010, thành phố đã xây xong hai tuyến metro. Câu này dùng được trong Task 1.' },
      ],
      examTraps: ['Chỉ có một việc trong quá khứ thì dùng quá khứ đơn, đừng dùng had cho "sang": Yesterday I went to school.', 'By + mốc quá khứ dùng had + V3; by + mốc tương lai dùng will have + V3.'],
    },
    items: [
      ['mc', 'When I got to the cinema, the film ___ .', ['already started', 'had already started', 'has already started', 'was already start'], 1, 'Phim bắt đầu trước lúc tới rạp nên dùng had already started.'],
      ['mc', 'After she had read the letter, she ___ her mother.', ['had called', 'calls', 'called', 'has called'], 2, 'Gọi điện là việc sau nên dùng quá khứ đơn called.'],
      ['gap', 'By 2015, the population had ___ (reach) five million.', ['reached'], 'By + mốc quá khứ đi với had + V3: had reached.'],
      ['gap', 'We were late because we ___ (miss) the bus.', ['had missed'], 'Lỡ xe xảy ra trước, đến muộn là kết quả: had missed.'],
      ['mc', 'Which sentence is correct?', ['Yesterday I had gone to the market.', 'Yesterday I went to the market.', 'Yesterday I have gone to the market.', 'Yesterday I go to the market.'], 1, 'Chỉ có một việc và có mốc yesterday nên dùng quá khứ đơn.'],
      ['mc', 'He did not want to eat because he had already ___ lunch.', ['has', 'have', 'had', 'having'], 2, 'Had + V3 của have là had: he had already had lunch.'],
      ['gap', 'She recognised me although we ___ (never, meet) before.', ['had never met'], 'Trước lúc nhận ra thì chưa từng gặp: had never met.'],
      ['gap', 'By the time the police arrived, the thief had ___ (go).', ['gone'], 'V3 của go là gone: had gone.'],
      ['order', 'The match had finished by the time we turned on the television.', 'S + had + V3 + by the time + S + V2', ['By the time we turned on the television the match had finished.']],
      ['order', 'She passed the exam because she had prepared well.', 'S + V2 + because + S + had + V3 (việc trước)', ['Because she had prepared well she passed the exam.']],
    ],
  },
};
