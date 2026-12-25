/** Mỗi dòng: nguyên mẫu, quá khứ, quá khứ phân từ, nghĩa. Dấu / là hai dạng đều đúng. Dấu * là động từ hay gặp nhất. */
const RAW = `
arise|arose|arisen|nảy sinh, phát sinh
awake|awoke|awoken|tỉnh giấc
be*|was/were|been|thì, là, ở
bear|bore|borne|chịu đựng, mang
beat|beat|beaten|đánh, đánh bại
become*|became|become|trở thành
begin*|began|begun|bắt đầu
bend|bent|bent|bẻ cong, cúi
bet|bet|bet|cá cược
bind|bound|bound|buộc, ràng buộc
bite|bit|bitten|cắn
bleed|bled|bled|chảy máu
blow|blew|blown|thổi
break*|broke|broken|làm vỡ, làm hỏng
breed|bred|bred|nhân giống, sinh sản
bring*|brought|brought|mang đến
broadcast|broadcast|broadcast|phát sóng
build*|built|built|xây dựng
burn|burned/burnt|burned/burnt|đốt, cháy
burst|burst|burst|nổ, vỡ tung
buy*|bought|bought|mua
catch*|caught|caught|bắt, bắt kịp
choose*|chose|chosen|chọn
cling|clung|clung|bám chặt
come*|came|come|đến
cost*|cost|cost|có giá là
creep|crept|crept|bò, lẻn
cut*|cut|cut|cắt
deal*|dealt|dealt|giải quyết, xử lý
dig|dug|dug|đào
do*|did|done|làm
draw*|drew|drawn|vẽ, kéo
dream|dreamed/dreamt|dreamed/dreamt|mơ
drink*|drank|drunk|uống
drive*|drove|driven|lái xe
eat*|ate|eaten|ăn
fall*|fell|fallen|ngã, giảm
feed|fed|fed|cho ăn
feel*|felt|felt|cảm thấy
fight|fought|fought|chiến đấu, cãi nhau
find*|found|found|tìm thấy
flee|fled|fled|chạy trốn
fly*|flew|flown|bay
forbid|forbade|forbidden|cấm
forecast|forecast/forecasted|forecast/forecasted|dự báo
foresee|foresaw|foreseen|thấy trước
forget*|forgot|forgotten|quên
forgive|forgave|forgiven|tha thứ
freeze|froze|frozen|đóng băng
get*|got|got/gotten|có được, trở nên
give*|gave|given|cho, đưa
go*|went|gone|đi
grind|ground|ground|xay, nghiền
grow*|grew|grown|lớn lên, trồng, tăng
hang|hung|hung|treo
have*|had|had|có
hear*|heard|heard|nghe thấy
hide|hid|hidden|giấu, trốn
hit|hit|hit|đánh, đạt tới
hold*|held|held|cầm, tổ chức
hurt|hurt|hurt|làm đau
keep*|kept|kept|giữ
kneel|knelt/kneeled|knelt/kneeled|quỳ
know*|knew|known|biết
lay|laid|laid|đặt, để, đẻ trứng
lead*|led|led|dẫn dắt, dẫn đến
lean|leaned/leant|leaned/leant|dựa, nghiêng
leap|leaped/leapt|leaped/leapt|nhảy
learn*|learned/learnt|learned/learnt|học
leave*|left|left|rời đi, để lại
lend|lent|lent|cho mượn
let*|let|let|để cho
lie|lay|lain|nằm
light|lit/lighted|lit/lighted|thắp sáng
lose*|lost|lost|mất, thua
make*|made|made|làm ra, khiến
mean*|meant|meant|có nghĩa là
meet*|met|met|gặp
mislead|misled|misled|làm cho hiểu sai
mistake|mistook|mistaken|nhầm lẫn
misunderstand|misunderstood|misunderstood|hiểu lầm
overcome|overcame|overcome|vượt qua
oversleep|overslept|overslept|ngủ quên
pay*|paid|paid|trả tiền
prove|proved|proved/proven|chứng minh
put*|put|put|đặt, để
quit|quit|quit|bỏ, nghỉ
read*|read|read|đọc
ride|rode|ridden|cưỡi, đi xe
ring|rang|rung|reo, gọi điện
rise*|rose|risen|tăng lên, mọc
run*|ran|run|chạy, điều hành
say*|said|said|nói
see*|saw|seen|nhìn thấy
seek|sought|sought|tìm kiếm
sell*|sold|sold|bán
send*|sent|sent|gửi
set*|set|set|đặt, thiết lập
sew|sewed|sewn/sewed|may vá
shake|shook|shaken|lắc, rung
shine|shone|shone|chiếu sáng
shoot|shot|shot|bắn, quay phim
show*|showed|shown/showed|cho thấy
shrink|shrank|shrunk|co lại
shut|shut|shut|đóng
sing|sang|sung|hát
sink|sank|sunk|chìm
sit*|sat|sat|ngồi
sleep*|slept|slept|ngủ
slide|slid|slid|trượt
smell|smelled/smelt|smelled/smelt|ngửi, có mùi
sow|sowed|sown/sowed|gieo hạt
speak*|spoke|spoken|nói
speed|sped/speeded|sped/speeded|tăng tốc
spell|spelled/spelt|spelled/spelt|đánh vần
spend*|spent|spent|chi tiêu, dành thời gian
spill|spilled/spilt|spilled/spilt|làm đổ
spin|spun|spun|quay tròn
split|split|split|chia, tách
spoil|spoiled/spoilt|spoiled/spoilt|làm hỏng, chiều hư
spread*|spread|spread|lan rộng, trải
spring|sprang|sprung|bật lên
stand*|stood|stood|đứng
steal|stole|stolen|ăn trộm
stick|stuck|stuck|dán, mắc kẹt
sting|stung|stung|chích, đốt
strike|struck|struck|đánh, đình công
strive|strove/strived|striven/strived|cố gắng, phấn đấu
swear|swore|sworn|thề, chửi thề
sweep|swept|swept|quét
swell|swelled|swollen/swelled|sưng lên
swim*|swam|swum|bơi
swing|swung|swung|đu đưa
take*|took|taken|lấy, mất (thời gian)
teach*|taught|taught|dạy
tear|tore|torn|xé
tell*|told|told|kể, bảo
think*|thought|thought|nghĩ
throw*|threw|thrown|ném
undergo|underwent|undergone|trải qua
understand*|understood|understood|hiểu
undertake|undertook|undertaken|đảm nhận, thực hiện
upset|upset|upset|làm buồn
wake*|woke|woken|thức dậy
wear*|wore|worn|mặc, đeo
weave|wove|woven|dệt, đan
weep|wept|wept|khóc
win*|won|won|thắng
withdraw|withdrew|withdrawn|rút lui, rút tiền
withstand|withstood|withstood|chịu được
write*|wrote|written|viết
`;

export type VerbGroup = 'same' | 'two' | 'back' | 'three';
export interface IrregularVerb { base: string; past: string; pp: string; meaning: string; common: boolean; group: VerbGroup }

export const GROUPS: Record<VerbGroup, string> = {
  same: 'All the same: cut, cut, cut',
  two: 'Last two the same: buy, bought, bought',
  back: 'First and last the same: come, came, come',
  three: 'All different: go, went, gone',
};
const first = (s: string) => s.split('/')[0];
const groupOf = (a: string, b: string, c: string): VerbGroup => (a === b && b === c ? 'same' : b === c ? 'two' : a === c ? 'back' : 'three');

export const IRREGULAR_VERBS: IrregularVerb[] = RAW.trim().split('\n').map((line) => {
  const [w, past, pp, meaning] = line.trim().split('|');
  const base = w.replace('*', '');
  // Hai dạng đều đúng (learned/learnt) thì xếp nhóm theo dạng đầu.
  return { base, past, pp, meaning, common: w.endsWith('*'), group: groupOf(base, first(past), first(pp)) };
});

const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').trim();
/** go: goes, going. Gõ dạng nào cũng ra đúng động từ. */
const formsOf = (v: IrregularVerb): string[] => {
  const b = v.base;
  const s = b === 'be' ? ['am', 'is', 'are'] : b === 'have' ? ['has'] : /(s|sh|ch|x|o)$/.test(b) ? [`${b}es`] : /[^aeiou]y$/.test(b) ? [`${b.slice(0, -1)}ies`] : [`${b}s`];
  const ing = b === 'be' ? 'being' : b === 'lie' ? 'lying' : /ee$/.test(b) ? `${b}ing` : /e$/.test(b) ? `${b.slice(0, -1)}ing` : /^(.*[^aeiou])?(qu)?[aeiou][^aeiouwy]$/.test(b) ? `${b}${b[b.length - 1]}ing` : `${b}ing`;
  return [b, ...v.past.split('/'), ...v.pp.split('/'), ...s, ing];
};

/** Tìm theo mọi dạng của từ hoặc theo nghĩa tiếng Việt, gõ không dấu cũng được. Khớp đúng cả từ thì lên đầu. */
export function searchVerbs(query: string, list: IrregularVerb[] = IRREGULAR_VERBS): IrregularVerb[] {
  const q = plain(query);
  if (!q) return list;
  const rank = (v: IrregularVerb): number => {
    const forms = formsOf(v);
    if (forms.includes(q)) return 0;
    if (forms.some((f) => f.startsWith(q))) return 1;
    // Gõ có dấu thì phải đúng dấu: "bán" không ra "bắn".
    const accented = /[^\u0000-\u007f]/.test(query);
    const hay = accented ? v.meaning.toLowerCase().normalize('NFC') : plain(v.meaning);
    const needle = accented ? query.trim().toLowerCase().normalize('NFC') : q;
    return ` ${hay.replace(/[(),]/g, ' ')} `.replace(/\s+/g, ' ').includes(` ${needle} `) ? 2 : 9;
  };
  return list.map((v) => ({ v, r: rank(v) })).filter((x) => x.r < 9).sort((a, b) => a.r - b.r).map((x) => x.v);
}

/** Giọng máy đọc quá khứ của read thành "riid", nên phải viết theo âm. */
export const sayVerb = (v: IrregularVerb): string => (v.base === 'read' ? 'read, red, red' : [v.base, v.past, v.pp].map((s) => s.replace('/', ' or ')).join(', '));
