# Tiếng Anh 8 – Học mỗi ngày

Ứng dụng web (PWA) giúp học sinh lớp 8 tự học theo SGK **Tiếng Anh 8 – Global Success**, mỗi ngày 15–30 phút.

- **104 ngày** = 12 Unit × 8 phần (Getting Started, A Closer Look 1, A Closer Look 2, Communication, Skills 1, Skills 2, Looking Back, Project) + 4 Review × 2 ngày (Language, Skills), đúng thứ tự trong sách.
- Mỗi ngày học một phần của sách:
  - cụm từ và nghĩa;
  - dịch câu;
  - viết;
  - nói (có ghi âm);
  - nghe hoặc đọc rồi trả lời câu hỏi.
- Các ngày đặc biệt:
  - A Closer Look 1 có bài phát âm.
  - A Closer Look 2 có ngữ pháp.
  - Skills 2 có khung viết như sách.
  - Looking Back có bài ôn.
  - Project có danh sách "Now I can".
- Chủ đề, ngữ pháp, âm, Everyday English và dạng bài bám sát sách. Ví dụ, hội thoại và bài đọc đều tự viết, không chép từ sách.
- Tiến độ lưu trong trình duyệt (khoá `e8gs_…`), không cần tài khoản.

## Chạy thử

```bash
npm run serve        # mở http://localhost:8080
```

Hoặc mở thẳng `index.html` trong trình duyệt.

## Soạn và sửa nội dung

Nội dung nằm ở `content/`:

- `units.json` là danh sách 16 Unit/Review theo thứ tự sách.
- `u01.json` … `u12.json` và `r1.json` … `r4.json` là nội dung từng Unit/Review.

Sau khi sửa nội dung, chạy:

```bash
npm run data         # kiểm tra theo định mức rồi sinh data.js
npm run tts:jobs     # cập nhật audio/tts-jobs.json (danh sách file audio cần tạo)
npm test             # chạy bộ test (cần Playwright + Chromium)
```

`scripts/validate.js` kiểm tra các quy định sau:

- đúng thứ tự phần trong sách;
- đủ 6 cụm từ, câu dịch và 3 câu hỏi nghe;
- bài nghe 90–130 từ, bài đọc 120–170 từ;
- bài phát âm, ngữ pháp, khung viết, Looking Back và "Now I can" đủ phần.

Trong transcript, nhãn `Tên:` ở đầu dòng chỉ dùng cho người nói. Nếu cần tiêu đề, viết thành một dòng riêng kết thúc bằng dấu chấm.

Thiết kế chi tiết: `docs/superpowers/specs/2026-12-12-tieng-anh-8-design.md`.

## Âm thanh: giọng đọc của máy trước, file mp3 là tùy chọn

App đọc bằng giọng có sẵn trên máy (Web Speech API) cho mọi phần: cụm từ, từ phát âm, flashcard và nút **Đọc cả đoạn** ở bài nghe. Nút này đọc từng câu, bỏ nhãn `Tên:` và đổi giọng hoặc cao độ theo người nói. File mp3 chỉ được dùng khi trình duyệt không đọc được giọng nói. Thông báo "không đọc được giọng nói" cũng chỉ hiện trong trường hợp đó. Vì vậy không bắt buộc phải tạo audio.

## (Tùy chọn) Tạo audio bằng giọng đọc có sẵn của Windows

Cần:

- Windows 10/11 và Windows PowerShell 5.1 (không dùng được `pwsh` 7).
- ffmpeg (`winget install Gyan.FFmpeg`).
- Giọng tiếng Anh (Settings > Time & language > Speech).

```powershell
powershell -ExecutionPolicy Bypass -File scripts\tts-windows.ps1              # tạo các file còn thiếu
powershell -ExecutionPolicy Bypass -File scripts\tts-windows.ps1 -Force       # tạo lại tất cả
powershell -ExecutionPolicy Bypass -File scripts\tts-windows.ps1 -Only u2-    # chỉ các file có "u2-" trong tên
powershell -ExecutionPolicy Bypass -File scripts\tts-windows.ps1 -ListVoices  # xem các giọng đang có
```

Script đọc `audio/tts-jobs.json` và ghi file mp3 vào `audio/`. Nếu máy có Node, script tự chạy lại `node scripts/build-data.js` để app nhận audio mới.

## Triển khai

- **Web:** mỗi lần push lên `main`, workflow `.github/workflows/pages.yml` build vào `www/` và triển khai lên GitHub Pages. Cần bật một lần trong Settings > Pages > Source: GitHub Actions.
- **Android (Capacitor):** `npm run sync`, rồi `npm run apk` (Windows, cần Android SDK).
