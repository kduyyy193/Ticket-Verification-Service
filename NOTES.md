NOTES

Tổng quan: 
* Backend (Express, port 3001): API + Postgres (vé, event, user) + Redis (cache kết quả quét).
* Frontend (Next.js, port 3000): Đăng nhập admin/staff -> xem danh sách vé -> phát vé mới -> revoke. Next proxy /api/* sang Express.


* 5 Bugs High Priority*

1. jwt.decode thay vì verify
File: server/src/routes/verify.ts
Sai: decode không check secret, forge JWT với ticketId thật là vào được.
Sửa: jwt.verify(JWT_SECRET), bỏ legacyVerify và try/catch vô dụng.

2. Cache lưu valid true
File: server/src/services/tickets.ts — verifyTicket
Sai: lần quét sau đọc Redis, vẫn valid dù DB đã used.
Sửa: không set cache khi success, chỉ cache fail (unknown, revoked, already_used).

3. Race verify + revoke không xóa cache
File: server/src/services/tickets.ts
Sai: select rồi update tách -> hai scanner cùng pass; revoke không del cache.
Sửa: một UPDATE ... WHERE status = 'active' AND token = $2 RETURNING; revokeTicket gọi cache.del(verify:token).

4. Webhook không idempotent
File: server/src/routes/tickets.ts, findTicketByExternalOrderId
Sai: retry cùng externalOrderId -> nhiều vé.
Sửa: có order id rồi trả 200 + ticket cũ, chưa có mới insert 201.

5. Path traversal /api/files
File: server/src/routes/files.ts
Sai: readFile('./uploads/' + file), ../ đọc file ngoài uploads.
Sửa: chặn / \ .., basename + resolve, relative phải nằm trong uploadsDir.


Một số lỗi low priority: 
- N+1 query list tickets — chậm admin, không phá business verify
- Không auto load .env — khó chạy local, không phải bug production logic
- 500 trả err.stack — lộ thông tin, ít gặp hơn verify giả
- Webhook không HMAC — cần spec provider, không đoán bừa
- Test stub — chất lượng CI, không sửa hành vi app
- CORS mở, cookie không secure, tiền kiểu float, code chết (legacyVerify, …)
