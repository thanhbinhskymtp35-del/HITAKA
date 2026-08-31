# 🌐 HƯỚNG DẪN CHẠY TÊN MIỀN HITAKA.COM.VN TRỰC TIẾP TỪ MÁY TÍNH CÁ NHÂN

> **Mục tiêu:** Giúp bạn đưa dự án Hitaka đang chạy Docker trên máy tính cá nhân ra ngoài Internet thông qua tên miền chính thức **`hitaka.com.vn`** (và **`admin.hitaka.com.vn`**) để bất kỳ ai, ở bất kỳ đâu cũng có thể truy cập được bằng điện thoại hoặc máy tính khác — **Hoàn toàn miễn phí, có sẵn chứng chỉ bảo mật HTTPS (ổ khóa xanh) và không cần mở cổng modem Wi-Fi**.

---

## 🧭 VÌ SAO NÊN DÙNG CLOUDFLARE TUNNEL THAY VÌ MỞ PORT MODEM?

Khi mới sở hữu tên miền, người chưa có kinh nghiệm thường nghĩ đến việc trỏ IP mạng nhà vào tên miền. Tuy nhiên, cách đó **gần như 100% sẽ thất bại hoặc rất rủi ro** vì:
1. ❌ **Nhà mạng Việt Nam (Viettel, VNPT, FPT)** mặc định chặn các cổng Web (cổng 80 và 443) đối với gói cước gia đình.
2. ❌ **Địa chỉ IP mạng nhà là IP động:** Mỗi lần reset modem hoặc sau vài ngày, IP sẽ tự đổi, website lập tức bị gián đoạn.
3. ❌ **Bảo mật kém:** Lộ địa chỉ IP thật của nhà riêng ra ngoài Internet rất dễ bị hacker quét mã độc hoặc tấn công DDoS.

👉 **Giải pháp tối ưu và hiện đại nhất hiện nay: Cloudflare Tunnel (Miễn phí 100%)**
- **Không cần mở port modem:** Máy tính của bạn sẽ chủ động tạo một đường hầm bảo mật (Tunnel) mã hóa ra máy chủ Cloudflare toàn cầu.
- **Bỏ qua giới hạn nhà mạng:** Hoạt động ổn định trên mọi mạng Wi-Fi, 4G, mạng văn phòng.
- **Có sẵn chứng chỉ SSL/HTTPS (ổ khóa xanh):** Tự động bảo mật cho cả `hitaka.com.vn` và `admin.hitaka.com.vn`.
- **Dễ dàng chuyển đổi sau này:** Khi sau này bạn thuê VPS chính thức, chỉ cần đổi lại IP là xong, không ảnh hưởng gì.

---

## 📋 TỔNG QUAN CÁC BƯỚC THỰC HIỆN

```
[BƯỚC 1] Xác thực hồ sơ tên miền .VN tại P.A Việt Nam (Bắt buộc theo luật)
   │
[BƯỚC 2] Tạo tài khoản Cloudflare & Chuyển NameServer từ P.A Việt Nam sang Cloudflare
   │
[BƯỚC 3] Tạo Cloudflare Tunnel trên trang quản lý Cloudflare Zero Trust
   │
[BƯỚC 4] Dán mã Token vào file .env trên máy tính & Bấm start.bat
   │
[BƯỚC 5] Nghiệm thu & Mở kiểm tra bằng 4G điện thoại
```

---

## 🚀 CHI TIẾT TỪNG BƯỚC THỰC HIỆN

---

### 🔴 BƯỚC 1: Hoàn tất hồ sơ tên miền tại P.A Việt Nam (BẮT BUỘC)

Theo quy định của **VNNIC (Bộ Thông tin & Truyền thông)**, mọi tên miền `.vn` và `.com.vn` bắt buộc phải nộp hồ sơ định danh chủ thể.

1. Mở hộp thư Gmail của bạn, tìm email có tiêu đề:  
   👉 **`P.A Việt Nam - THÔNG BÁO QUAN TRỌNG - Thông báo bổ sung hồ sơ dịch vụ`**
2. Bấm vào đường link trong email để chuyển đến trang nộp hồ sơ của P.A Việt Nam (hoặc truy cập: [https://support.pavietnam.vn](https://support.pavietnam.vn)).
3. Thực hiện xác thực danh tính điện tử:
   - Chụp/Tải lên ảnh 2 mặt Căn cước công dân (CCCD) của chủ thể đăng ký tên miền.
   - Ký bản khai điện tử (eKYC) theo hướng dẫn trên màn hình.
4. *Lưu ý: Bước này cần làm sớm để tên miền không bị tạm khóa trạng thái.*

---

### 🟡 BƯỚC 2: Tạo tài khoản Cloudflare & Trỏ NameServer từ P.A Việt Nam

Cloudflare là hệ thống phân giải tên miền và bảo mật lớn nhất thế giới, cung cấp gói sử dụng cá nhân **hoàn toàn miễn phí ($0)**.

#### 1. Đăng ký tài khoản Cloudflare:
- Truy cập: [https://dash.cloudflare.com/sign-up](https://dash.cloudflare.com/sign-up)
- Nhập Email và Mật khẩu của bạn để tạo tài khoản $\rightarrow$ Xác nhận email nếu được yêu cầu.

#### 2. Thêm tên miền `hitaka.com.vn`:
- Tại trang chủ Cloudflare Dashboard, bấm nút **"Add a site"** (Thêm trang web).
- Nhập tên miền: `hitaka.com.vn` rồi bấm **Continue**.
- Cuộn xuống dưới cùng và chọn gói **Free ($0 / Free Plan)** $\rightarrow$ Bấm **Continue**.
- Cloudflare sẽ quét các bản ghi hiện tại $\rightarrow$ Bấm **Continue**.

#### 3. Lấy 2 địa chỉ NameServer của Cloudflare:
- Cloudflare sẽ hiển thị bảng thông báo hướng dẫn đổi NameServer, bao gồm 2 dòng NameServer của bạn (Ví dụ dạng):
  - `dns1.cloudflare.com` *(Tên thực tế có thể là: alina.ns.cloudflare.com, walt.ns.cloudflare.com,...)*
  - `dns2.cloudflare.com`
- Hãy giữ nguyên màn hình này hoặc copy lại 2 dòng NameServer này.

#### 4. Đổi NameServer trên trang P.A Việt Nam:
- Mở email: **"Tai khoan quan tri Domain"** hoặc **"Chào mừng Quý khách - Thông tin tài khoản khách hàng tại P.A Việt Nam"**.
- Đăng nhập vào trang quản lý dịch vụ của P.A Việt Nam:
  🔗 [https://support.pavietnam.vn](https://support.pavietnam.vn) (hoặc trang [https://dotvndns.vn](https://dotvndns.vn)).
- Vào mục: **Quản lý dịch vụ** $\rightarrow$ Chọn tên miền **`hitaka.com.vn`**.
- Tìm mục **Thay đổi NameServer (DNS Server)**:
  - Xóa các NameServer mặc định của P.A Việt Nam (như `ns1.pavietnam.vn`, `ns2.pavietnam.vn`).
  - Nhập vào 2 NameServer mà Cloudflare đã cấp ở bước trên.
  - Bấm **Lưu thay đổi / Cập nhật**.
- Quay lại trang Cloudflare, bấm nút **"Check nameservers now"** (Kiểm tra nameserver).  
  *(Thời gian cập nhật NameServer thường mất từ 5 đến 30 phút. Khi xong, Cloudflare sẽ gửi email thông báo: "Status: Active").*

---

### 🟢 BƯỚC 3: Tạo Cloudflare Tunnel trên trang Cloudflare

Sau khi tên miền ở trạng thái **Active** trên Cloudflare:

1. Ở thanh menu bên trái màn hình Cloudflare, bấm vào mục:  
   👉 **Zero Trust** (Lần đầu vào sẽ yêu cầu đặt tên nhóm, bạn chỉ cần gõ chữ bất kỳ ví dụ: `hitaka-team` rồi bấm chọn gói **Free $0**).
2. Trong trang Zero Trust, nhìn thanh menu bên trái, chọn:  
   👉 **Networks** $\rightarrow$ **Tunnels**.
3. Bấm nút **"Add a tunnel"** (hoặc **Create a tunnel**):
   - Chọn loại: **Cloudflared** $\rightarrow$ Bấm **Next**.
   - Đặt tên cho Tunnel: `hitaka-local` $\rightarrow$ Bấm **Save tunnel**.
4. Tại màn hình **Install and run a connector**:
   - Nhìn vào phần chọn hệ điều hành, chọn tab **Docker**.
   - Bạn sẽ nhìn thấy một đoạn lệnh Docker mẫu có chứa mã Token dạng:
     ```bash
     docker run cloudflare/cloudflared:latest tunnel --no-autoupdate run --token eyJhIjoi...chuoi_token_rat_dai...
     ```
   - 👉 **Bạn chỉ cần sao chép (copy) chuỗi ký tự Token phía sau chữ `--token`** (Chuỗi ký tự dài bắt đầu bằng chữ `ey...`). Hãy lưu lại mã Token này để dùng cho Bước 4.
   - Bấm nút **Next** ở góc dưới bên phải.

5. Tại màn hình **Public Hostname Page (Khai báo địa chỉ web)**:
   Bạn cần tạo **2 đường dẫn** (1 cho khách hàng, 1 cho quản trị):

   #### Cấu hình 1: Cho Website Khách Hàng (`hitaka.com.vn`)
   - **Subdomain:** Để trống
   - **Domain:** Chọn `hitaka.com.vn`
   - **Path:** Để trống
   - **Type:** Chọn `HTTP`
   - **URL:** Gõ `nginx:80`
   - Bấm **Save hostname**.

   #### Cấu hình 2: Cho Trang Quản Trị Admin (`admin.hitaka.com.vn`)
   - Bấm tiếp **Add a public hostname**:
   - **Subdomain:** Gõ `admin`
   - **Domain:** Chọn `hitaka.com.vn`
   - **Path:** Để trống
   - **Type:** Chọn `HTTP`
   - **URL:** Gõ `nginx:8080`
   - Bấm **Save hostname**.

---

### 🔵 BƯỚC 4: Kích hoạt trên máy tính của bạn

Hệ thống Docker Hitaka trên máy tính của bạn đã được lập trình sẵn để tự động nhận diện Cloudflare Tunnel:

1. Mở file [`.env`](file:///d:/HITAKA_TEMP/.env) trong thư mục `D:\HITAKA_TEMP`.
2. Tìm đến dòng cuối cùng:
   ```env
   CLOUDFLARE_TUNNEL_TOKEN=
   ```
3. Dán chuỗi mã Token bạn vừa copy ở Bước 3 vào sau dấu `=`.  
   *Ví dụ minh họa:*
   ```env
   CLOUDFLARE_TUNNEL_TOKEN=eyJhIjoiYWJjZGVmMTIzNDU2Nzg5MCIsInQiOiI...
   ```
4. Lưu file `.env` lại (nhấn `Ctrl + S`).
5. Nhấp đúp chuột vào file:  
   👉 **[`start.bat`](file:///d:/HITAKA_TEMP/start.bat)**

Hệ thống sẽ thông báo:  
`[*] Phat hien cau hinh Cloudflare Tunnel! He thong se kich hoat ket noi ten mien hitaka.com.vn...`  
Và tự động tải dịch vụ Cloudflare Tunnel ngầm bên trong Docker!

---

### 🏁 BƯỚC 5: Nghiệm thu & Kiểm tra từ mọi nơi!

Bây giờ bạn có thể thử nghiệm:

1. **Lấy điện thoại thông minh của bạn**, tắt Wi-Fi đi và bật **4G / 5G**.
2. Mở trình duyệt (Safari / Chrome) và gõ:
   - 🛒 **Website Khách hàng:** `https://hitaka.com.vn`
   - ⚙️ **Trang Quản trị Admin:** `https://admin.hitaka.com.vn`
3. Bạn sẽ thấy:
   - Website tải mượt mà ngay trên điện thoại.
   - Có biểu tượng **ổ khóa xanh HTTPS bảo mật** được Cloudflare cấp tự động.
   - Bạn có thể gửi link này cho đối tác, khách hàng hoặc đồng nghiệp truy cập thử nghiệm từ bất cứ đâu trên thế giới!

---

## ⚠️ NHỮNG LƯU Ý QUAN TRỌNG KHI CHẠY TRÊN MÁY TÍNH CÁ NHÂN:

1. **Máy tính phải luôn bật và cắm điện:**  
   Nếu bạn tắt máy tính (Shutdown) hoặc gập laptop lại, website sẽ tạm ngừng hoạt động.
2. **Cài đặt không cho máy tính tự ngủ (Sleep):**
   - Vào Windows `Settings` $\rightarrow$ `System` $\rightarrow$ `Power & sleep`.
   - Chỉnh mục `When plugged in, turn off after` thành `Never` (Không bao giờ tắt khi cắm sạc) để website luôn sẵn sàng.
3. **Khi bạn muốn tạm tắt:**  
   Chỉ cần nhấp đúp file **[`stop.bat`](file:///d:/HITAKA_TEMP/stop.bat)**. Khi nào muốn bật lại chỉ cần nhấp đúp **[`start.bat`](file:///d:/HITAKA_TEMP/start.bat)**.
4. **Khi bạn sẵn sàng lên VPS chính thức:**  
   Sau này khi công ty muốn website hoạt động 24/7 chuyên nghiệp không cần mở laptop, bạn chỉ cần thuê 1 gói VPS (~100k/tháng), copy toàn bộ thư mục này lên VPS và khởi chạy — toàn bộ dữ liệu bạn đã nhập sẽ được giữ nguyên 100%!
