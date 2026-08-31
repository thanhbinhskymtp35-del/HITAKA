# 💻 HƯỚNG DẪN KHỞI CHẠY HỆ THỐNG HITAKA TRÊN MÁY TÍNH KHÁC
> **Mục tiêu:** Giúp bạn mang toàn bộ dự án sang bất kỳ máy tính nào (laptop đồng nghiệp, máy sếp, máy văn phòng, máy demo...) và khởi chạy nhanh chóng chỉ bằng **1 cú nhấp chuột**, mà không cần cài đặt môi trường lập trình thủ công.

---

## 🌟 Điểm Tuyệt Vời Của Bản Đóng Gói Này:

Trên máy tính mới, bạn **HOÀN TOÀN KHÔNG CẦN CÀI**:
- ❌ Không cần cài Visual Studio hay .NET SDK
- ❌ Không cần cài Node.js hay npm
- ❌ Không cần cài PostgreSQL hay cấu hình database
- ❌ Không cần cài đặt Nginx hay Web server

👉 **Máy tính mới CHỈ CẦN DUY NHẤT 1 THỨ:** Cài đặt phần mềm **Docker Desktop**.

---

## 🚀 HƯỚNG DẪN CHI TIẾT TỪNG BƯỚC

### BƯỚC 1: Cài đặt Docker Desktop trên máy tính mới (Chỉ làm 1 lần)
1. Tải phần mềm **Docker Desktop** (miễn phí):
   🔗 [https://www.docker.com/products/docker-desktop/](https://www.docker.com/products/docker-desktop/)
2. Cài đặt file vừa tải về (bấm Next theo mặc định).
3. Sau khi cài xong, mở ứng dụng **Docker Desktop** lên. Chờ khoảng 30 giây để biểu tượng chú cá voi ở góc dưới bên trái chuyển sang **màu xanh lá cây** (trạng thái Engine running) là sẵn sàng.

---

### BƯỚC 2: Chuyển thư mục code sang máy tính mới
Bạn có thể dùng **USB**, nén file **.ZIP**, hoặc tải qua **Google Drive / Git**:
- Sao chép toàn bộ thư mục dự án `HITAKA_TEMP` vào ổ đĩa của máy tính mới (ví dụ để ở `D:\HITAKA_TEMP` hoặc `C:\HITAKA_TEMP`).

> 💡 **Mẹo để copy nhanh và nhẹ (giảm từ vài GB xuống chỉ còn vài chục MB):**
> Trước khi copy hoặc nén zip, bạn có thể xóa các thư mục tạm sau (nếu có):
> - `src/Hitaka.Web.Client/node_modules`
> - `src/Hitaka.Web.Admin/node_modules`
> - Các thư mục `bin` và `obj` trong các project .NET
> *(Khi chạy trên máy mới, Docker sẽ tự động cài đặt và build lại sạch sẽ bên trong container mà không cần các thư mục này).*

---

### BƯỚC 3: Khởi chạy bằng 1 cú nhấp chuột (1-Click Run)
Vào thư mục `HITAKA_TEMP` trên máy tính mới, bạn sẽ thấy các file tiện ích đã được tạo sẵn:

1. **Nhấp đúp chuột (Double click)** vào file:
   👉 **`start.bat`**

2. Màn hình màu đen sẽ xuất hiện và tự động làm hết mọi việc:
   - Tự động kiểm tra Docker Desktop.
   - Tự động khởi tạo file cấu hình `.env`.
   - Tự động tải Database PostgreSQL, build API .NET 8, build Web Client và Admin.
   - Tự động chạy hệ thống ngầm.
   - **Tự động mở trình duyệt web lên ngay lập tức!**

*(Lần đầu tiên chạy sẽ mất khoảng 1 đến 2 phút để Docker tải image và biên dịch. Từ các lần sau, hệ thống sẽ bật lên chỉ trong vòng 3 đến 5 giây).*

---

## 🌐 CÁC ĐỊA CHỈ TRUY CẬP TRÊN MÁY TÍNH MỚI:

Sau khi chạy xong, bạn có thể vào trình duyệt bất kỳ (Chrome, Edge, Cốc Cốc):

| Trang web | Địa chỉ truy cập | Mô tả |
| :--- | :--- | :--- |
| **Website Khách Hàng** | [http://localhost](http://localhost) | Giao diện công khai, tìm kiếm sản phẩm, tin tức, giới thiệu, liên hệ |
| **Trang Quản Trị Admin** | [http://localhost:8080](http://localhost:8080) | Thêm/sửa/xóa sản phẩm, tin tức, xem thông báo liên hệ realtime |
| **Swagger API Docs** | [http://localhost/swagger](http://localhost/swagger) | Xem danh sách các API backend |

---

## 📱 CÁCH CHO CÁC MÁY TÍNH / ĐIỆN THOẠI KHÁC TRONG CÙNG WI-FI TRUY CẬP

Nếu bạn muốn các máy tính khác trong phòng hoặc điện thoại thông minh cùng mạng Wi-Fi truy cập vào để xem thử nghiệm:

1. Trên máy đang chạy dự án, mở cửa sổ `Command Prompt` (cmd), gõ lệnh:
   ```cmd
   ipconfig
   ```
2. Tìm dòng **`IPv4 Address`** (Ví dụ máy bạn có địa chỉ là: `192.168.1.15`).
3. Bây giờ, bất kỳ ai cùng kết nối vào mạng Wi-Fi đó có thể mở trình duyệt trên điện thoại/laptop của họ và gõ:
   - Vào Website khách hàng: `http://192.168.1.15`
   - Vào Trang Admin: `http://192.168.1.15:8080`

---

## 🛑 CÁCH DỪNG HỆ THỐNG KHI KHÔNG DÙNG NỮA:

Khi bạn muốn tắt hệ thống để giải phóng RAM cho máy tính:
- Nhấp đúp chuột vào file:
  👉 **`stop.bat`**

> 🔒 **Dữ liệu có bị mất không?**
> **HOÀN TOÀN KHÔNG!** Toàn bộ dữ liệu sản phẩm, tin tức, các phản hồi khách hàng bạn đã nhập đều được lưu an toàn trong Docker Volume trên ổ cứng. Lần sau bạn chỉ cần bấm lại `start.bat` là mọi dữ liệu vẫn còn nguyên 100%.

---

## 🔍 XEM LOG NẾU CẦN KIỂM TRA LỖI:
- Nhấp đúp chuột vào file:
  👉 **`view-logs.bat`**
- Cửa sổ sẽ hiển thị toàn bộ hoạt động của hệ thống theo thời gian thực (nhấn phím `Ctrl + C` để thoát).
