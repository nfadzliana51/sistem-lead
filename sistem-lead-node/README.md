# Sistem Pengurusan Lead

Antara muka HTML dan CSS. JavaScript menghantar borang ke pelayan Node.js, yang menyimpan rekod dalam MySQL melalui [MySQL2](https://github.com/sidorares/node-mysql2/blob/master/website/docs/documentation/prepared-statements.mdx). No. lead disimpan sebagai teks untuk mengekalkan sifar di hadapan dan menerima nombor telefon atau nombor rujukan.

## Jalankan pada Windows

1. Sediakan Node.js 22 atau lebih baharu (termasuk npm) dan pelayan MySQL. Buka PowerShell dalam folder yang mengandungi fail ini.
2. Import skema menggunakan akaun pentadbir MySQL. Jika anda sudah mengimport skema versi terdahulu, aplikasi ini boleh terus menggunakan jadual dan data yang sama.

   ```powershell
   mysql -u root -p --execute="SOURCE database.sql"
   ```

3. Jika akaun `lead_app` belum wujud, buka konsol pentadbir dengan `mysql -u root -p`. Gantikan kata laluan contoh dan jalankan arahan ini.

   ```sql
   CREATE USER 'lead_app'@'127.0.0.1' IDENTIFIED BY 'GANTI_DENGAN_KATA_LALUAN_SENDIRI';
   GRANT SELECT, INSERT ON sistem_lead.leads TO 'lead_app'@'127.0.0.1';
   ```

4. Kembali ke PowerShell dan jalankan aplikasi.

   ```powershell
   npm.cmd install
   $env:LEAD_DB_PASSWORD = Read-Host "Kata laluan MySQL" -MaskInput
   npm.cmd start
   ```

   Pilihan `-MaskInput` memerlukan PowerShell 7. Dalam Windows PowerShell 5.1, gugurkan pilihan itu jika anda boleh memasukkan kata laluan tanpa paparan bertopeng.

5. Buka [Pengurusan Lead](http://127.0.0.1:8000/). Daftar satu lead percubaan dan semak sama ada ia muncul dalam senarai.

Tetapan lalai MySQL menggunakan `127.0.0.1`, port `3306` dan pengguna `lead_app`. Ubah melalui `LEAD_DB_HOST`, `LEAD_DB_PORT` atau `LEAD_DB_USER` jika perlu. Aplikasi ini berjalan setempat dan boleh dibuka melalui pelayar pada komputer yang sama.
