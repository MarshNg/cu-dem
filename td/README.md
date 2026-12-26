# Từ điển của Thư viện Cú Đêm

Mỗi file là một phần của từ điển, chia theo thứ tiếng và chữ cái đầu. Dữ liệu là `cuTD(tên, {f, d})`: `f` nối dạng chữ trong sách với dạng gốc, `d` chứa nghĩa. Riêng tiếng Việt có gần đủ từ điển; các tiếng khác chỉ giữ những chữ có trong sách của thư viện và trong phần giải nghĩa.

| File | Nguồn | Giấy phép |
|---|---|---|
| `en-*` | Từ điển Anh Việt, [Free Vietnamese Dictionary Project](https://www.informatik.uni-leipzig.de/~duc/Dict/), Hồ Ngọc Đức | GPL v2 |
| `vi-*` | Từ điển tiếng Việt, Free Vietnamese Dictionary Project, Hồ Ngọc Đức | GPL v2 hoặc mới hơn |
| `de-*`, `it-*` | [Wiktionary](https://en.wiktionary.org/) tiếng Anh, qua Kaikki và wiktionary-to-yomitan | CC BY-SA 4.0 |
| `grc-*` | Nghĩa ngắn của [Logeion](https://github.com/helmadik/shortdefs) và Perseus; Liddell và Scott, *An Intermediate Greek-English Lexicon*, 1889 | CC BY-SA 3.0 US |
| `fa-*` | F. Steingass, *A Comprehensive Persian-English Dictionary*, 1892, qua [steingass-scraper](https://github.com/theodore-s-beers/steingass-scraper) | Sách hết bản quyền, dữ liệu MIT |

Text of Liddell and Scott provided by Perseus Digital Library, with funding from The Annenberg CPB/Project. Original version available for viewing and download at http://www.perseus.tufts.edu/hopper/.

Bản gói sẵn của các từ điển Anh Việt, Việt, Đức và Ý lấy từ [yomilens-dictionaries](https://github.com/MarshNg/yomilens-dictionaries). Ở đó có cả dữ liệu gốc của từ điển Anh Việt.

Dạng gốc của chữ Hy Lạp do [Morpheus](https://github.com/perseids-tools/morpheus) phân tích (MPL 2.0), chữ trong Khải Huyền có thêm [MorphGNT](https://github.com/morphgnt/sblgnt) (CC BY-SA 3.0). Quy tắc chia chữ tiếng Anh và tiếng Đức lấy từ [YomiLens](https://github.com/MarshNg/Yomilens) (MIT).

Đã thay đổi so với nguồn: đổi định dạng, chỉ giữ phần nói trên, bớt ví dụ khi có quá nhiều, giữ tối đa mười nghĩa mỗi mục Liddell và Scott, bỏ các mục địa danh cấp xã trong từ điển tiếng Việt, và dịch tên loại từ cùng cách chia sang tiếng Việt. Việc nối dạng chữ với dạng gốc làm tự động, nên có thể sai ở vài chữ.

Mỗi phần dữ liệu ở đây giữ nguyên giấy phép của nguồn.
