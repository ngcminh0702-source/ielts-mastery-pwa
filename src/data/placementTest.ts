/** Bài kiểm tra đầu vào, tự soạn. Mỗi khối ngữ pháp 5 câu lấy theo chủ điểm của các tuần tương ứng. */
export interface PlacementChoice { id: string; q: string; options: string[]; answer: string; topic: string }
export interface GrammarBlock { fromWeek: number; toWeek: number; label: string; items: PlacementChoice[] }

export const GRAMMAR_BLOCKS: GrammarBlock[] = [
  { fromWeek: 1, toWeek: 4, label: 'Thì, động từ khuyết thiếu, mạo từ, câu điều kiện', items: [
    { id: 'g1', topic: 'hiện tại đơn', q: 'My sister ___ in a hospital near our house.', options: ['work', 'works', 'is work', 'working'], answer: 'works' },
    { id: 'g2', topic: 'hiện tại hoàn thành và quá khứ đơn', q: 'We ___ to this city in 2019.', options: ['have moved', 'move', 'moved', 'were moving'], answer: 'moved' },
    { id: 'g3', topic: 'động từ khuyết thiếu', q: 'You ___ wear a uniform. It is your choice.', options: ["mustn't", "don't have to", "can't", "shouldn't have"], answer: "don't have to" },
    { id: 'g4', topic: 'danh từ đếm được và không đếm được', q: 'There is not ___ information on their website.', options: ['many', 'a few', 'several', 'much'], answer: 'much' },
    { id: 'g5', topic: 'câu điều kiện loại 2', q: 'If I ___ more free time, I would learn to swim.', options: ['had', 'have', 'will have', 'would have'], answer: 'had' },
  ] },
  { fromWeek: 5, toWeek: 8, label: 'Mệnh đề quan hệ, so sánh, V-ing và to V, câu bị động', items: [
    { id: 'g6', topic: 'mệnh đề quan hệ', q: 'The man ___ car was stolen called the police.', options: ['who', 'which', 'whose', 'whom'], answer: 'whose' },
    { id: 'g7', topic: 'so sánh', q: 'The new road is ___ than the old one.', options: ['more safe', 'safest', 'the safer', 'much safer'], answer: 'much safer' },
    { id: 'g8', topic: 'although và despite', q: '___ the heavy rain, the match went ahead.', options: ['Despite', 'Although', 'Because', 'However'], answer: 'Despite' },
    { id: 'g9', topic: 'V-ing và to V', q: 'She stopped ___ coffee last year because it kept her awake.', options: ['to drink', 'drinking', 'drink', 'to drinking'], answer: 'drinking' },
    { id: 'g10', topic: 'câu bị động', q: 'The bridge ___ by the end of the 1990s.', options: ['had built', 'was building', 'had been built', 'has built'], answer: 'had been built' },
  ] },
  { fromWeek: 9, toWeek: 12, label: 'Mệnh đề danh ngữ, tường thuật, bị động tường thuật', items: [
    { id: 'g11', topic: 'mệnh đề danh ngữ', q: 'It is still unclear ___ the plan will reduce traffic.', options: ['that', 'what', 'whether', 'which'], answer: 'whether' },
    { id: 'g12', topic: 'câu tường thuật', q: 'The teacher asked us where ___ the data.', options: ['had we found', 'did we find', 'we have find', 'we had found'], answer: 'we had found' },
    { id: 'g13', topic: 'bị động tường thuật', q: 'The painting is believed ___ in the 1600s.', options: ['to have been made', 'having made', 'that was made', 'to be making'], answer: 'to have been made' },
    { id: 'g14', topic: 'have something done', q: 'We need to have the roof ___ before winter.', options: ['repair', 'repaired', 'to repair', 'repairing'], answer: 'repaired' },
    { id: 'g15', topic: 'giới từ và which', q: 'The speed ___ the ice is melting has surprised scientists.', options: ['which', 'in that', 'at which', 'of what'], answer: 'at which' },
  ] },
  { fromWeek: 13, toWeek: 16, label: 'Đảo ngữ, mệnh đề phân từ, câu chẻ, danh hóa', items: [
    { id: 'g16', topic: 'đảo ngữ với câu điều kiện', q: '___ the results earlier, we would have changed the design.', options: ['Had we known', 'If we knew', 'Have we known', 'We had known'], answer: 'Had we known' },
    { id: 'g17', topic: 'đảo ngữ phủ định', q: 'Rarely ___ such a quick change in public opinion.', options: ['we have seen', 'we saw', 'have we seen', 'did we saw'], answer: 'have we seen' },
    { id: 'g18', topic: 'mệnh đề phân từ', q: '___ from recycled glass, the bottles cost less to produce.', options: ['Making', 'Having made', 'To make', 'Made'], answer: 'Made' },
    { id: 'g19', topic: 'câu chẻ', q: 'It was the lack of funding ___ ended the project.', options: ['what', 'that', 'where', 'who'], answer: 'that' },
    { id: 'g20', topic: 'danh hóa', q: 'The ___ of the old factory led to 200 job losses.', options: ['closure', 'close', 'closely', 'closed'], answer: 'closure' },
  ] },
];

export const PLACEMENT_READING = {
  title: 'A library without silence',
  paragraphs: [
    'When the town library in Merrow lost a third of its budget, most residents expected it to close. Instead, the staff decided to change what the building was for. The rows of rarely used reference books on the ground floor were moved into storage, and the empty space was divided into small rooms that local people could book free of charge.',
    'At first, the rooms were used mainly by students preparing for examinations. Within a year, however, the most frequent visitors were people over sixty, who came to weekly classes in everything from mobile phone skills to furniture repair. The teachers were not paid. They were other residents with something useful to share, and many had been students in an earlier class themselves.',
    'Not everyone was pleased. Some long-standing members complained that the building had become too noisy for reading, and a small group stopped coming altogether. The staff responded by keeping the top floor silent and by opening it an hour earlier than the rest of the library. Borrowing, which had been falling for a decade, has since risen slightly. The manager is careful not to claim that the classes caused this, but she believes that people who come for one reason often leave with a book for another.',
  ],
  items: [
    { id: 'r1', topic: 'đọc hiểu', q: 'The library reduced its services because its budget was cut.', options: ['TRUE', 'FALSE', 'NOT GIVEN'], answer: 'FALSE' },
    { id: 'r2', topic: 'đọc hiểu', q: 'People had to pay to use the new rooms.', options: ['TRUE', 'FALSE', 'NOT GIVEN'], answer: 'FALSE' },
    { id: 'r3', topic: 'đọc hiểu', q: 'Some of the teachers used to attend classes at the library.', options: ['TRUE', 'FALSE', 'NOT GIVEN'], answer: 'TRUE' },
    { id: 'r4', topic: 'đọc hiểu', q: 'The members who stopped coming later returned.', options: ['TRUE', 'FALSE', 'NOT GIVEN'], answer: 'NOT GIVEN' },
    { id: 'r5', topic: 'đọc hiểu', q: 'How did the staff deal with complaints about noise?', options: ['They limited the number of classes.', 'They kept one floor quiet.', 'They moved the books to another building.'], answer: 'They kept one floor quiet.' },
    { id: 'r6', topic: 'đọc hiểu', q: 'What does the manager say about the rise in borrowing?', options: ['It is certainly the result of the classes.', 'It is too small to matter.', 'It may be connected with people visiting for other reasons.'], answer: 'It may be connected with people visiting for other reasons.' },
  ] as PlacementChoice[],
};
