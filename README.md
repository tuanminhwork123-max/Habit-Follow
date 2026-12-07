<div align="center">

# ✅ HabitFlow

**Theo dõi thói quen & thời khóa biểu — chạy 100% offline, không tài khoản, không quảng cáo.**

*An offline habit tracker & weekly timetable that runs entirely in your browser.*

![HTML](https://img.shields.io/badge/HTML-E34F26?logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![No dependencies](https://img.shields.io/badge/dependencies-0-success)
![Offline](https://img.shields.io/badge/offline-100%25-blueviolet)

</div>

---

## ✨ Giới thiệu

HabitFlow là ứng dụng web một trang (single-page app) viết bằng **HTML, CSS và JavaScript thuần**, không cần cài đặt, không cần server, không cần Internet. Toàn bộ dữ liệu được lưu trong `localStorage` của trình duyệt ngay trên máy bạn.

Ứng dụng kết hợp **theo dõi thói quen**, **thời khóa biểu kiểu Google Calendar**, **nhật ký**, **Pomodoro** và **gamification (XP, cấp độ, huy hiệu)** trong một giao diện gọn gàng, hỗ trợ sáng/tối và Tiếng Việt/English.

## 🖼️ Giao diện

| 🗓️ Thời khóa biểu (Tuần) | ☀️ Hôm nay |
| :---: | :---: |
| ![Thời khóa biểu](screenshots/timetable.png) | ![Hôm nay](screenshots/today.png) |

| 📊 Thống kê & Bản đồ nhiệt | 🏆 Phần thưởng & Huy hiệu |
| :---: | :---: |
| ![Thống kê](screenshots/stats.png) | ![Phần thưởng](screenshots/rewards.png) |

## 🚀 Bắt đầu nhanh

```bash
git clone https://github.com/tuanminhwork123-max/Habit-Follow.git
cd Habit-Follow
```

- **Windows:** nhấp đúp `HabitFlow.bat` → app mở trong cửa sổ riêng (Microsoft Edge, chế độ app).
- **Tạo shortcut ra Desktop:** chuột phải `TaoShortcut.ps1` → *Run with PowerShell*.
- **Mọi hệ điều hành:** mở `index.html` bằng Chrome / Edge / Firefox.

Không cần `npm install`, không cần build.

## 🧩 Tính năng

| Trang | Chức năng |
|---|---|
| 🗓️ **Thời khóa biểu** | Lịch học / lịch làm lặp lại hằng tuần hoặc 2 tuần/lần · xem **Ngày / Tuần / Tháng / Danh sách** · kéo-thả để tạo, di chuyển, đổi thời lượng · sửa/xóa *chỉ buổi này / các buổi sau / tất cả* · lọc theo loại kèm tổng giờ mỗi tuần · tùy chỉnh khung giờ, độ cao hàng, ngày đầu tuần, ẩn cuối tuần · xuất **.ics** sang Google Calendar |
| ☀️ **Hôm nay** | Thói quen theo lịch, vòng tiến độ, chuỗi 🔥, thẻ *Lịch hôm nay* (đánh dấu lịch đang diễn ra), xem/sửa ngày trước |
| 📋 **Thói quen** | Thêm / sửa / sắp xếp / lưu trữ / xóa · biểu tượng, màu, ngày lặp, danh mục, mục tiêu · không giới hạn số lượng |
| 📊 **Thống kê** | Tỉ lệ 7/30 ngày, chuỗi hiện tại & dài nhất, bản đồ nhiệt 52 tuần, biểu đồ 14 ngày & theo thứ |
| 📝 **Nhật ký** | Cảm xúc + ghi chú mỗi ngày, tự động lưu |
| ⏱️ **Tập trung** | Pomodoro (tập trung / nghỉ ngắn / nghỉ dài), tùy chỉnh thời lượng, âm báo |
| 🏆 **Phần thưởng** | XP, cấp độ, cấp bậc, nhiệm vụ hằng ngày, huy hiệu, cửa hàng màu chủ đạo & danh hiệu |
| ⚙️ **Cài đặt** | Tên, ngôn ngữ, giao diện sáng/tối, âm thanh, sao lưu / khôi phục JSON |

### ⌨️ Phím tắt (Thời khóa biểu)

| Phím | Tác dụng |
|---|---|
| `N` | Tạo lịch mới |
| `T` | Về hôm nay |
| `←` / `→` | Trang trước / sau |
| `D` / `W` / `M` / `L` | Xem Ngày / Tuần / Tháng / Danh sách |
| `Esc` | Đóng hộp thoại |

## 💾 Dữ liệu & quyền riêng tư

- Dữ liệu nằm trong `localStorage` (khóa `habitflow_v1`) — **không có bất kỳ request mạng nào**.
- Vào **Cài đặt → Sao lưu** để xuất file `.json`; dùng **Khôi phục từ file** khi đổi máy/trình duyệt.
- Xóa dữ liệu duyệt web sẽ xóa dữ liệu app — hãy sao lưu định kỳ.

## 📁 Cấu trúc

```
HabitFlow/
├── index.html       # khung trang
├── style.css        # giao diện (sáng/tối, responsive)
├── app.js           # logic chính: thói quen, thống kê, nhật ký, pomodoro, phần thưởng
├── timetable.js     # mô-đun thời khóa biểu
├── habitflow.ico    # biểu tượng app
├── HabitFlow.bat    # mở app dạng cửa sổ riêng (Windows)
├── TaoShortcut.ps1  # tạo shortcut ra Desktop (Windows)
└── screenshots/     # ảnh minh họa giao diện
```

Mở thẳng một trang qua hash: `index.html#timetable`, `#stats`, `#focus`, `#rewards`…

## 🛠️ Công nghệ

- Vanilla JavaScript (ES2020), không framework, không thư viện ngoài
- CSS Grid / Flexbox, CSS variables, `color-mix()` cho theme
- Pointer Events cho kéo-thả, Web Audio API cho âm báo
