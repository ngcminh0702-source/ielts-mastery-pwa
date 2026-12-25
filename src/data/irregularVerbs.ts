/** Mỗi dòng: nguyên mẫu, quá khứ, quá khứ phân từ, nghĩa. Dấu / là hai dạng đều đúng. Dấu * là động từ hay gặp nhất, dấu ~ là từ hiếm. */
const RAW = `
abide~|abided/abode|abided/abode|chịu đựng, tuân theo
alight~|alighted/alit|alighted/alit|xuống xe, đậu xuống
arise|arose|arisen|nảy sinh, phát sinh
awake|awoke|awoken|tỉnh giấc
babysit|babysat|babysat|trông trẻ
backbite~|backbit|backbitten|nói xấu sau lưng
backslide~|backslid|backslid|tái phạm, sa ngã lại
be*|was/were|been|thì, là, ở
bear|bore|borne|chịu đựng, mang
beat|beat|beaten|đánh, đánh bại
become*|became|become|trở thành
befall~|befell|befallen|xảy đến với
beget~|begot|begotten|gây ra, sinh ra
begin*|began|begun|bắt đầu
behold~|beheld|beheld|ngắm nhìn
bend|bent|bent|bẻ cong, cúi
bereave~|bereaved/bereft|bereaved/bereft|làm mất đi người thân
beseech~|besought/beseeched|besought/beseeched|cầu xin
beset~|beset|beset|bao vây, đeo bám
bespeak~|bespoke|bespoken|cho thấy, chứng tỏ
bestrew~|bestrewed|bestrewn/bestrewed|rải, vãi
bestride~|bestrode|bestridden|đứng giạng chân hai bên
bet|bet|bet|cá cược
betake~|betook|betaken|dấn mình vào, đi đến
bethink~|bethought|bethought|nhớ ra, nghĩ lại
bid|bid/bade|bid/bidden|đấu giá, trả giá
bide~|bided/bode|bided|chờ thời cơ
bind|bound|bound|buộc, ràng buộc
bite|bit|bitten|cắn
bleed|bled|bled|chảy máu
blow|blew|blown|thổi
bottle-feed~|bottle-fed|bottle-fed|cho bú bình
break*|broke|broken|làm vỡ, làm hỏng
breastfeed|breastfed|breastfed|cho bú sữa mẹ
breed|bred|bred|nhân giống, sinh sản
bring*|brought|brought|mang đến
broadcast|broadcast|broadcast|phát sóng
browbeat~|browbeat|browbeaten|dọa nạt, ép buộc
build*|built|built|xây dựng
burn|burned/burnt|burned/burnt|đốt, cháy
burst|burst|burst|nổ, vỡ tung
bust~|busted/bust|busted/bust|làm vỡ, bắt quả tang
buy*|bought|bought|mua
cast|cast|cast|ném, tuyển vai
catch*|caught|caught|bắt, bắt kịp
chide~|chided/chid|chided/chidden|mắng, quở trách
choose*|chose|chosen|chọn
cleave~|cleaved/cleft/clove|cleaved/cleft/cloven|chẻ, bổ đôi
cling|clung|clung|bám chặt
clothe~|clothed/clad|clothed/clad|mặc quần áo cho
co-write~|co-wrote|co-written|viết chung
come*|came|come|đến
cost*|cost|cost|có giá là
countersink~|countersank|countersunk|khoét lỗ cho đầu đinh vít chìm
creep|crept|crept|bò, lẻn
crossbreed~|crossbred|crossbred|lai giống
cut*|cut|cut|cắt
daydream~|daydreamed/daydreamt|daydreamed/daydreamt|mơ mộng
deal*|dealt|dealt|giải quyết, xử lý
deep-freeze~|deep-froze|deep-frozen|đông lạnh sâu
dig|dug|dug|đào
dive|dived/dove|dived|lặn, lao xuống
do*|did|done|làm
draw*|drew|drawn|vẽ, kéo
dream|dreamed/dreamt|dreamed/dreamt|mơ
drink*|drank|drunk|uống
drive*|drove|driven|lái xe
dwell|dwelt/dwelled|dwelt/dwelled|cư ngụ
eat*|ate|eaten|ăn
fall*|fell|fallen|ngã, giảm
feed|fed|fed|cho ăn
feel*|felt|felt|cảm thấy
fight|fought|fought|chiến đấu, cãi nhau
find*|found|found|tìm thấy
fit|fitted/fit|fitted/fit|vừa vặn, lắp
flee|fled|fled|chạy trốn
fling~|flung|flung|quăng, ném mạnh
floodlight~|floodlit|floodlit|chiếu đèn pha
fly*|flew|flown|bay
forbear~|forbore|forborne|nhịn, kiềm chế
forbid|forbade|forbidden|cấm
force-feed~|force-fed|force-fed|ép ăn
forecast|forecast/forecasted|forecast/forecasted|dự báo
foreknow~|foreknew|foreknown|biết trước
forerun~|foreran|forerun|đi trước, báo trước
foresee|foresaw|foreseen|thấy trước
foretell|foretold|foretold|tiên đoán
forget*|forgot|forgotten|quên
forgive|forgave|forgiven|tha thứ
forgo~|forwent|forgone|từ bỏ, bỏ qua
forsake~|forsook|forsaken|ruồng bỏ
forswear~|forswore|forsworn|thề từ bỏ
freeze|froze|frozen|đóng băng
gainsay~|gainsaid|gainsaid|chối cãi, phủ nhận
get*|got|got/gotten|có được, trở nên
ghostwrite~|ghostwrote|ghostwritten|viết thuê
gild~|gilded/gilt|gilded/gilt|mạ vàng
gird~|girded/girt|girded/girt|thắt, bao quanh
give*|gave|given|cho, đưa
go*|went|gone|đi
grind|ground|ground|xay, nghiền
grow*|grew|grown|lớn lên, trồng, tăng
hamstring~|hamstrung|hamstrung|làm tê liệt, cản trở
hand-feed~|hand-fed|hand-fed|cho ăn bằng tay
handwrite~|handwrote|handwritten|viết tay
hang|hung|hung|treo
have*|had|had|có
hear*|heard|heard|nghe thấy
heave~|heaved/hove|heaved/hove|nâng vật nặng
hew~|hewed|hewn/hewed|đẽo, chặt
hide|hid|hidden|giấu, trốn
hit|hit|hit|đánh, đạt tới
hold*|held|held|cầm, tổ chức
hurt|hurt|hurt|làm đau
inbreed~|inbred|inbred|giao phối cận huyết
inlay~|inlaid|inlaid|khảm, cẩn
input|input/inputted|input/inputted|nhập dữ liệu
inset~|inset|inset|lồng vào, ghép vào
interbreed~|interbred|interbred|lai giống với nhau
intercut~|intercut|intercut|cắt cảnh xen kẽ
interweave~|interwove|interwoven|đan xen
jerry-build~|jerry-built|jerry-built|xây cẩu thả
joyride~|joyrode|joyridden|lái xe trộm đi chơi
keep*|kept|kept|giữ
kneel|knelt/kneeled|knelt/kneeled|quỳ
knit|knitted/knit|knitted/knit|đan len
know*|knew|known|biết
lade~|laded|laden/laded|chất hàng lên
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
lip-read~|lip-read|lip-read|đọc khẩu hình
lose*|lost|lost|mất, thua
make*|made|made|làm ra, khiến
mean*|meant|meant|có nghĩa là
meet*|met|met|gặp
miscast~|miscast|miscast|chọn sai vai diễn
misdeal~|misdealt|misdealt|chia bài sai
misdo~|misdid|misdone|làm sai
mishear|misheard|misheard|nghe nhầm
mishit~|mishit|mishit|đánh bóng hỏng
mislay~|mislaid|mislaid|để lạc mất
mislead|misled|misled|làm cho hiểu sai
misread|misread|misread|đọc nhầm, hiểu sai
misspeak~|misspoke|misspoken|nói nhầm
misspell|misspelled/misspelt|misspelled/misspelt|viết sai chính tả
misspend~|misspent|misspent|tiêu phí
mistake|mistook|mistaken|nhầm lẫn
misteach~|mistaught|mistaught|dạy sai
misunderstand|misunderstood|misunderstood|hiểu lầm
miswrite~|miswrote|miswritten|viết sai
mow|mowed|mown/mowed|cắt cỏ
offset|offset|offset|bù lại
outbid|outbid|outbid|trả giá cao hơn
outbreed~|outbred|outbred|sinh sản nhanh hơn
outdo|outdid|outdone|làm giỏi hơn, vượt
outdraw~|outdrew|outdrawn|thu hút hơn
outdrink~|outdrank|outdrunk|uống nhiều hơn
outdrive~|outdrove|outdriven|lái giỏi hơn
outfight~|outfought|outfought|đánh thắng
outfly~|outflew|outflown|bay xa hơn, nhanh hơn
outgrow|outgrew|outgrown|lớn vượt, không còn hợp
outleap~|outleaped/outleapt|outleaped/outleapt|nhảy xa hơn
outride~|outrode|outridden|cưỡi nhanh hơn
outrun|outran|outrun|chạy nhanh hơn
outsell|outsold|outsold|bán chạy hơn
outshine~|outshone|outshone|tỏa sáng hơn, lấn át
outshoot~|outshot|outshot|bắn giỏi hơn
outsing~|outsang|outsung|hát hay hơn
outsit~|outsat|outsat|ngồi lâu hơn
outsleep~|outslept|outslept|ngủ lâu hơn
outspeak~|outspoke|outspoken|nói hay hơn, nói thẳng
outspend|outspent|outspent|chi nhiều hơn
outspread~|outspread|outspread|trải rộng ra
outswear~|outswore|outsworn|chửi thề nhiều hơn
outswim~|outswam|outswum|bơi giỏi hơn
outthink~|outthought|outthought|nghĩ nhanh hơn
outthrow~|outthrew|outthrown|ném xa hơn
outwear~|outwore|outworn|bền hơn, dùng lâu hơn
outwrite~|outwrote|outwritten|viết hay hơn
overbear~|overbore|overborne|áp đảo
overbid~|overbid|overbid|trả giá quá cao
overbuild~|overbuilt|overbuilt|xây quá nhiều
overbuy~|overbought|overbought|mua quá nhiều
overcast~|overcast|overcast|phủ mây, làm u ám
overcome|overcame|overcome|vượt qua
overdo|overdid|overdone|làm quá mức
overdraw|overdrew|overdrawn|rút quá số tiền có
overdrink~|overdrank|overdrunk|uống quá nhiều
overdrive~|overdrove|overdriven|bắt làm quá sức
overeat|overate|overeaten|ăn quá nhiều
overfeed~|overfed|overfed|cho ăn quá nhiều
overfly~|overflew|overflown|bay qua phía trên
overgrow~|overgrew|overgrown|mọc um tùm
overhang~|overhung|overhung|nhô ra phía trên
overhear|overheard|overheard|nghe lỏm, tình cờ nghe
overlay~|overlaid|overlaid|phủ lên
overleap~|overleaped/overleapt|overleaped/overleapt|nhảy qua
overlie~|overlay|overlain|nằm phủ lên trên
overpay|overpaid|overpaid|trả quá nhiều tiền
override|overrode|overridden|gạt bỏ, có quyền cao hơn
overrun|overran|overrun|tràn ngập, vượt thời gian
oversee|oversaw|overseen|giám sát
oversell~|oversold|oversold|bán quá số có, thổi phồng
oversew~|oversewed|oversewn/oversewed|may vắt mép
overshoot~|overshot|overshot|vượt quá đích
oversleep|overslept|overslept|ngủ quên
oversow~|oversowed|oversown/oversowed|gieo quá dày
overspend|overspent|overspent|tiêu quá tay
overspread~|overspread|overspread|lan phủ khắp
overtake|overtook|overtaken|vượt lên, vượt xe
overthink|overthought|overthought|nghĩ quá nhiều
overthrow|overthrew|overthrown|lật đổ
overwind~|overwound|overwound|lên dây quá chặt
overwrite|overwrote|overwritten|ghi đè
partake~|partook|partaken|tham gia, dùng bữa
pay*|paid|paid|trả tiền
plead|pleaded/pled|pleaded/pled|cầu xin, biện hộ
precut~|precut|precut|cắt sẵn
prepay~|prepaid|prepaid|trả trước
preset~|preset|preset|cài đặt sẵn
preshrink~|preshrank|preshrunk|làm co trước
proofread|proofread|proofread|đọc soát lỗi
prove|proved|proved/proven|chứng minh
put*|put|put|đặt, để
quick-freeze~|quick-froze|quick-frozen|làm đông nhanh
quit|quit|quit|bỏ, nghỉ
read*|read|read|đọc
reawake~|reawoke|reawoken|tỉnh lại
rebind~|rebound|rebound|đóng lại bìa, buộc lại
rebroadcast~|rebroadcast|rebroadcast|phát sóng lại
rebuild|rebuilt|rebuilt|xây lại
recast~|recast|recast|viết lại, thay vai
redo|redid|redone|làm lại
redraw~|redrew|redrawn|vẽ lại
regrow~|regrew|regrown|mọc lại
rehear~|reheard|reheard|xét xử lại
relay~|relaid|relaid|lát lại, đặt lại
relearn|relearned/relearnt|relearned/relearnt|học lại
relight~|relit/relighted|relit/relighted|thắp lại
remake|remade|remade|làm lại (phim)
rend~|rent|rent|xé toạc
repay|repaid|repaid|trả nợ, đền đáp
reread|reread|reread|đọc lại
rerun~|reran|rerun|chiếu lại, chạy lại
resell|resold|resold|bán lại
resend|resent|resent|gửi lại
reset|reset|reset|đặt lại
resew~|resewed|resewn/resewed|may lại
reshoot~|reshot|reshot|quay lại cảnh
resit|resat|resat|thi lại
restring~|restrung|restrung|căng dây lại
retake|retook|retaken|thi lại, chiếm lại
reteach~|retaught|retaught|dạy lại
retell|retold|retold|kể lại
rethink|rethought|rethought|suy nghĩ lại
reweave~|rewove|rewoven|dệt lại
rewind|rewound|rewound|tua lại
rewrite|rewrote|rewritten|viết lại
rid|rid|rid|giải thoát khỏi
ride|rode|ridden|cưỡi, đi xe
ring|rang|rung|reo, gọi điện
rise*|rose|risen|tăng lên, mọc
rive~|rived|riven|chia cắt, xé
run*|ran|run|chạy, điều hành
saw|sawed|sawn/sawed|cưa
say*|said|said|nói
see*|saw|seen|nhìn thấy
seek|sought|sought|tìm kiếm
sell*|sold|sold|bán
send*|sent|sent|gửi
set*|set|set|đặt, thiết lập
sew|sewed|sewn/sewed|may vá
shake|shook|shaken|lắc, rung
shear~|sheared|shorn/sheared|xén lông cừu
shed|shed|shed|rụng, trút bỏ
shine|shone|shone|chiếu sáng
shoe~|shod/shoed|shod/shoed|đóng móng ngựa
shoot|shot|shot|bắn, quay phim
show*|showed|shown/showed|cho thấy
shred~|shredded/shred|shredded/shred|cắt vụn
shrink|shrank|shrunk|co lại
shut|shut|shut|đóng
sight-read~|sight-read|sight-read|nhìn bản nhạc chơi luôn
simulcast~|simulcast|simulcast|phát đồng thời
sing|sang|sung|hát
sink|sank|sunk|chìm
sit*|sat|sat|ngồi
slay~|slew|slain|giết
sleep*|slept|slept|ngủ
slide|slid|slid|trượt
sling~|slung|slung|quàng, ném
slink~|slunk|slunk|lẻn đi
slit|slit|slit|rạch, xẻ
smell|smelled/smelt|smelled/smelt|ngửi, có mùi
smite~|smote|smitten|đánh mạnh
sneak|sneaked/snuck|sneaked/snuck|lén, lẻn
sow|sowed|sown/sowed|gieo hạt
speak*|spoke|spoken|nói
speed|sped/speeded|sped/speeded|tăng tốc
spell|spelled/spelt|spelled/spelt|đánh vần
spellbind~|spellbound|spellbound|làm mê mẩn
spend*|spent|spent|chi tiêu, dành thời gian
spill|spilled/spilt|spilled/spilt|làm đổ
spin|spun|spun|quay tròn
spit|spat/spit|spat/spit|nhổ, khạc
split|split|split|chia, tách
spoil|spoiled/spoilt|spoiled/spoilt|làm hỏng, chiều hư
spoon-feed~|spoon-fed|spoon-fed|đút ăn, mớm sẵn
spotlight~|spotlit/spotlighted|spotlit/spotlighted|làm nổi bật
spread*|spread|spread|lan rộng, trải
spring|sprang|sprung|bật lên
stand*|stood|stood|đứng
stave~|staved/stove|staved/stove|đục thủng, ngăn chặn
steal|stole|stolen|ăn trộm
stick|stuck|stuck|dán, mắc kẹt
sting|stung|stung|chích, đốt
stink|stank/stunk|stunk|bốc mùi hôi
strew~|strewed|strewn/strewed|rải, vãi
stride|strode|stridden|sải bước
strike|struck|struck|đánh, đình công
string~|strung|strung|xâu chuỗi, căng dây
strive|strove/strived|striven/strived|cố gắng, phấn đấu
sublet~|sublet|sublet|cho thuê lại
sunburn~|sunburned/sunburnt|sunburned/sunburnt|cháy nắng
swear|swore|sworn|thề, chửi thề
sweat|sweated/sweat|sweated/sweat|đổ mồ hôi
sweep|swept|swept|quét
swell|swelled|swollen/swelled|sưng lên
swim*|swam|swum|bơi
swing|swung|swung|đu đưa
take*|took|taken|lấy, mất (thời gian)
teach*|taught|taught|dạy
tear|tore|torn|xé
telecast~|telecast|telecast|phát trên truyền hình
tell*|told|told|kể, bảo
test-drive~|test-drove|test-driven|lái thử
think*|thought|thought|nghĩ
thrive|thrived/throve|thrived/thriven|phát triển mạnh
throw*|threw|thrown|ném
thrust|thrust|thrust|đẩy mạnh, ấn
tread|trod|trodden/trod|giẫm, bước lên
typecast~|typecast|typecast|giao mãi một kiểu vai
typeset~|typeset|typeset|sắp chữ in
unbend~|unbent|unbent|duỗi thẳng, thả lỏng
unbind~|unbound|unbound|cởi trói, tháo
underbid~|underbid|underbid|bỏ thầu thấp hơn
undercut|undercut|undercut|bán rẻ hơn, làm yếu đi
underfeed~|underfed|underfed|cho ăn thiếu
undergo|underwent|undergone|trải qua
underlay~|underlaid|underlaid|lót bên dưới
underlie|underlay|underlain|là nền tảng của
underpay|underpaid|underpaid|trả lương thấp
undersell~|undersold|undersold|bán rẻ hơn
undershoot~|undershot|undershot|không tới đích
underspend|underspent|underspent|chi ít hơn dự kiến
understand*|understood|understood|hiểu
undertake|undertook|undertaken|đảm nhận, thực hiện
underwrite~|underwrote|underwritten|bảo lãnh, bảo hiểm
undo|undid|undone|hoàn tác, tháo ra
unfreeze~|unfroze|unfrozen|rã đông, mở băng
unlearn|unlearned/unlearnt|unlearned/unlearnt|bỏ thói quen đã học
unmake~|unmade|unmade|phá bỏ
unsay~|unsaid|unsaid|rút lại lời
unstick~|unstuck|unstuck|gỡ ra
unstring~|unstrung|unstrung|tháo dây
unweave~|unwove|unwoven|tháo sợi dệt
unwind|unwound|unwound|thư giãn, tháo cuộn
uphold|upheld|upheld|giữ vững, tán thành
upset|upset|upset|làm buồn
wake*|woke|woken|thức dậy
waylay~|waylaid|waylaid|chặn đường
wear*|wore|worn|mặc, đeo
weave|wove|woven|dệt, đan
wed~|wedded/wed|wedded/wed|kết hôn
weep|wept|wept|khóc
wet~|wet/wetted|wet/wetted|làm ướt
win*|won|won|thắng
wind|wound|wound|quấn, uốn khúc
withdraw|withdrew|withdrawn|rút lui, rút tiền
withhold|withheld|withheld|giữ lại, không đưa
withstand|withstood|withstood|chịu được
wring|wrung|wrung|vắt
write*|wrote|written|viết
`;

export type VerbGroup = 'same' | 'two' | 'back' | 'three';
export interface IrregularVerb { base: string; past: string; pp: string; meaning: string; common: boolean; rare: boolean; group: VerbGroup }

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
  const base = w.replace(/[*~]/, '');
  // Hai dạng đều đúng (learned/learnt) thì xếp nhóm theo dạng đầu.
  return { base, past, pp, meaning, common: w.endsWith('*'), rare: w.endsWith('~'), group: groupOf(base, first(past), first(pp)) };
});

const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/-/g, '').trim();
/** go: goes, going. Gõ dạng nào cũng ra đúng động từ. */
const formsOf = (v: IrregularVerb): string[] => {
  const b = v.base;
  const s = b === 'be' ? ['am', 'is', 'are'] : b === 'have' ? ['has'] : /(s|sh|ch|x|o)$/.test(b) ? [`${b}es`] : /[^aeiou]y$/.test(b) ? [`${b.slice(0, -1)}ies`] : [`${b}s`];
  const ing = b === 'be' ? 'being' : /ie$/.test(b) ? `${b.slice(0, -2)}ying` : /[eo]e$/.test(b) ? `${b}ing` : /e$/.test(b) ? `${b.slice(0, -1)}ing` : /^(.*[^aeiou])?(qu)?[aeiou][^aeiouwy]$/.test(b) ? `${b}${b[b.length - 1]}ing` : `${b}ing`;
  return [b, ...v.past.split('/'), ...v.pp.split('/'), ...s, ing].map(plain);
};

const weight = (v: IrregularVerb): number => (v.common ? 0 : v.rare ? 2 : 1);

/** Tìm theo mọi dạng của từ hoặc theo nghĩa tiếng Việt, gõ không dấu cũng được. Khớp đúng cả từ thì lên đầu, từ hiếm xuống cuối. */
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
  return list.map((v) => ({ v, r: rank(v) })).filter((x) => x.r < 9).sort((a, b) => a.r - b.r || weight(a.v) - weight(b.v)).map((x) => x.v);
}

/** Giọng máy đọc quá khứ của read thành "riid", và wind thành "gió", nên phải viết theo âm. */
export const sayVerb = (v: IrregularVerb): string => {
  if (v.base === 'wind') return 'wined, wownd, wownd';
  const red = (s: string) => (/read$/.test(v.base) && v.base === v.past && !/spread$/.test(v.base) ? s.replace(/-?read$/, ' red').trim() : s);
  return [v.base, red(v.past), red(v.pp)].map((s) => s.replace(/\//g, ' or ')).join(', ');
};
