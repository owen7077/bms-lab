// BMS Research Database and Chapter 4 v3, December 2026. Group filenames are linked with their existing permissions.
const chapters = [
 [
  "Đặng Hưng Thịnh",
  "Cơ sở vật lý và đặc tính pin",
  "Khi nối tải, điện áp đầu cực giảm vì nội trở và phân cực. Đường cong điện áp còn thay đổi theo dòng xả, nhiệt độ và mức sạc.",
  "https://drive.google.com/file/d/157VghuUJlUjb7rt2VXD6oW_UOadvCaRR/view"
 ],
 [
  "Nguyễn Đăng Khánh",
  "Kiến trúc BMS và ước lượng SoC",
  "Mạch đo gửi điện áp từng cell, dòng điện và nhiệt độ về bộ xử lý. BMS dùng các tín hiệu này để ước lượng mức sạc, cân bằng các cell và điều khiển bảo vệ.",
  "https://drive.google.com/file/d/1mDVG3t-lKPZx9FwpQxZXuxmmVKTzi8Am/view"
 ],
 [
  "Cao Triệu Phú",
  "Chẩn đoán SoH và EIS",
  "Tỉ số giữa dung lượng hiện tại và dung lượng ban đầu cho biết một khía cạnh của sức khỏe pin. Trên đồ thị Nyquist, sự thay đổi của cung trở kháng còn phụ thuộc nhiệt độ và mức sạc.",
  "https://drive.google.com/file/d/1Kfd4hdO5Iupe8DuV15v-_x5PJpOLMIx4/view"
 ],
 [
  "Lê Quốc Tuấn",
  "Mô hình hóa và mô phỏng",
  "Trong phép kiểm tra chéo tại 3,7 V, mô hình Thévenin 1RC cho RMSE sụt áp 0,53 mV. Với cùng cách kiểm tra, Rint cho 4,39 mV. Kết quả chỉ áp dụng cho các xung ngắn được khảo sát.",
  "https://docs.google.com/document/d/10qg1-DXGB7SNdPl35kLAlCNGLo5GRUwc/edit?rtpof=true&sd=true"
 ],
 [
  "Lê Tiến Quốc",
  "An toàn, ứng dụng và hướng phát triển",
  "Trên xe điện, tải thay đổi nhanh khi tăng tốc và phanh tái sinh. Trong hệ lưu trữ năng lượng (BESS), BMS còn phải theo dõi độ lệch và nhiệt độ giữa nhiều cụm pin trong thời gian dài.",
  "https://drive.google.com/file/d/1hGC6FrrUTVBCi_nEcQwbpYhnKoR2gb6-/view"
 ]
];
const references = [
 [
  "nhom",
  "Ch. 1",
  "Cơ sở vật lý và đặc tính pin",
  "Đặng Hưng Thịnh",
  "https://drive.google.com/file/d/157VghuUJlUjb7rt2VXD6oW_UOadvCaRR/view"
 ],
 [
  "nhom",
  "Ch. 2",
  "Kiến trúc BMS và ước lượng SoC",
  "Nguyễn Đăng Khánh",
  "https://drive.google.com/file/d/1mDVG3t-lKPZx9FwpQxZXuxmmVKTzi8Am/view"
 ],
 [
  "nhom",
  "Ch. 3",
  "Chẩn đoán SoH và EIS",
  "Cao Triệu Phú",
  "https://drive.google.com/file/d/1Kfd4hdO5Iupe8DuV15v-_x5PJpOLMIx4/view"
 ],
 [
  "nhom",
  "Ch. 4",
  "Mô hình hóa và mô phỏng",
  "Lê Quốc Tuấn · V3",
  "https://docs.google.com/document/d/10qg1-DXGB7SNdPl35kLAlCNGLo5GRUwc/edit?rtpof=true&sd=true"
 ],
 [
  "nhom",
  "Ch. 5",
  "An toàn, ứng dụng và hướng phát triển",
  "Lê Tiến Quốc",
  "https://drive.google.com/file/d/1hGC6FrrUTVBCi_nEcQwbpYhnKoR2gb6-/view"
 ],
 [
  "nhom",
  "DOCX",
  "Đề cương tiểu luận Vật lý 3",
  "Đề tài 90 · 5 chương",
  "https://docs.google.com/document/d/1E9ogS0mcaU2VteonJE2jK0jLTqbiBRnn/edit?rtpof=true&sd=true"
 ],
 [
  "nhom",
  "Bảng",
  "Chỉ mục nghiên cứu BMS",
  "Danh mục nguồn, phương trình và kiểm tra mô hình",
  "https://docs.google.com/spreadsheets/d/1BpuDiAqixP1nofmAVFfW0JDrpC0n-7rJKqeJ9KrEW4g/edit"
 ],
 [
  "nhom",
  "ZIP",
  "Phụ lục mô phỏng Chương 4",
  "V3 · Mã Python, tham số, biểu đồ và dữ liệu đã xử lý",
  "https://drive.google.com/file/d/1aGy86FRZZLWQHyixOrt2VXIaxdfF3Aja/view"
 ],
 [
  "ecm",
  "TL001",
  "Thiết kế hệ thống quản lý pin bằng mô hình",
  "Bergveld · 2001",
  "https://drive.google.com/file/d/1ydirPGzzvyWwrf6KDK4eYcPLaI8xrOpu/view",
  null
 ],
 [
  "soc",
  "TL002",
  "Chức năng của hệ thống quản lý pin",
  "VDE · 2021",
  "https://drive.google.com/file/d/11ABA1YH9EX7X0KVxz8ZGrogIu7_-4f67/view",
  null
 ],
 [
  "soc",
  "TL003",
  "Kiến trúc BMS trên xe điện",
  "Nexperia",
  "https://drive.google.com/file/d/1oLSwvvKN0TGN8ixDeLJfuLYakatTkE1v/view",
  null
 ],
 [
  "ecm",
  "TL004",
  "Mô hình vật lý pin Li-ion cho xe điện",
  "Kurt · 2022",
  "https://drive.google.com/file/d/15i5-mpYl3JSXo1jbaSbmFCP8Ch93qA4J/view",
  null
 ],
 [
  "pin",
  "TL005",
  "Nguyên lý, đặc tính và tiêu chuẩn pin Li-ion",
  "VDE · 2022",
  "https://drive.google.com/file/d/17ajhQWOUVfaGWpDjEEcOziraNixlNJiG/view",
  null
 ],
 [
  "pin",
  "TL006",
  "Cơ sở công nghệ pin lithium-ion",
  "Peng và cộng sự · 2026",
  "https://drive.google.com/file/d/15AaBCIp1ImcpQOhW260LlCg8jm5jbDz4/view",
  null
 ],
 [
  "soc",
  "TL007",
  "Ước lượng SoC bằng mô hình phân số phi tuyến",
  "Wang và cộng sự",
  "https://drive.google.com/file/d/1XXqD2dChjrGcF8JPPz4T3bfxZWcvpsGD/view",
  null
 ],
 [
  "soc",
  "TL008",
  "Ước lượng SoC và SoH bằng phương pháp cổ điển và học máy",
  "Carlucci · 2021",
  "https://drive.google.com/file/d/1Ih78hl410AMxeKbf7Yl6ThI51zNhtEbC/view",
  null
 ],
 [
  "soh",
  "TL009",
  "Phổ tổng trở điện hóa trong kiểm thử pin",
  "Keysight Technologies · 2023",
  "https://drive.google.com/file/d/1sD6qW7TeHdHfNIpexT3MaBkVUowRfv4Q/view",
  null
 ],
 [
  "soh",
  "TL010",
  "Ứng dụng EIS ngoài phòng thí nghiệm",
  "NXP · 2025",
  "https://drive.google.com/file/d/1HBpRvnSwZxwwQfsiPELUs6ahpSePjdWd/view",
  null
 ],
 [
  "ecm",
  "TL011",
  "Nhận dạng tham số Thévenin với Simulink",
  "Barletta và cộng sự · 2022",
  "https://drive.google.com/file/d/1eG19OeVLjMY229MVPrANOWSIVkxP2Aak/view",
  "https://doi.org/10.3390/en15176207"
 ],
 [
  "nhiet",
  "TL012",
  "Tổng quan về bảo vệ pin trước hiện tượng thoát nhiệt",
  "Qi · 2025",
  "https://drive.google.com/file/d/18dLFZd35MrO13CWS_QiOvI_GNSU5-Trb/view",
  null
 ],
 [
  "soc",
  "TL013",
  "Ước lượng SoC và SoH cho xe đạp điện",
  "Taborelli và cộng sự",
  "https://drive.google.com/file/d/1x9s60uxyrBErYWWSgW0hJtuCGPhUZid8/view",
  null
 ],
 [
  "soh",
  "TL014",
  "Cơ chế suy thoái pin lithium-ion",
  "Edge và cộng sự · 2021",
  "https://drive.google.com/file/d/1PD_BOBtprmyjI4A70Jnu8hhQ9dORWIzv/view",
  "https://doi.org/10.1039/D1CP00359C"
 ],
 [
  "nhiet",
  "TL015",
  "Mô hình hóa hiện tượng thoát nhiệt",
  "Wang và cộng sự · 2024",
  "https://drive.google.com/file/d/16ZM1kgG0AfHo3cyQz5Bo5zrrFKExBHS9/view",
  "https://doi.org/10.1016/j.xinn.2024.100624"
 ],
 [
  "pin",
  "TL016",
  "Nguyên lý hoạt động của pin lithium-ion",
  "Lê Thanh Phúc · Tài liệu tham khảo",
  "https://drive.google.com/file/d/1hVMDloC864YKA494mzJ9doEzpM7JTccR/view",
  null
 ],
 [
  "soc",
  "TL017",
  "Nguồn sai số khi đếm Coulomb",
  "Movassagh và cộng sự · 2021",
  "https://drive.google.com/file/d/1ZHIW3wIrquWwAnhIplDTnSyLKQTqQXLT/view",
  "https://doi.org/10.3390/en14144074"
 ],
 [
  "soc",
  "TL018",
  "Đường cong điện áp hở mạch và mức sạc",
  "Pillai và cộng sự · 2022",
  "https://drive.google.com/file/d/1fvxkpbZma2cF1AeGPlqBGADOtfZL8cz_/view",
  "https://doi.org/10.3390/en15186803"
 ],
 [
  "ecm",
  "TL019",
  "So sánh thực nghiệm các mạch tương đương",
  "He và cộng sự · 2011",
  "https://drive.google.com/file/d/1g-WftpX_8lBtsNQY_W2XHOrxccK5dEQX/view",
  "https://doi.org/10.3390/en4040582"
 ],
 [
  "soh",
  "TL020",
  "Ước lượng SoH từ cell đến bộ pin",
  "Su và cộng sự · 2024",
  "https://drive.google.com/file/d/18C9jyUEtR-WxrTO-FAvw64PIDZji3aY5/view",
  "https://doi.org/10.1049/enc2.12125"
 ],
 [
  "soh",
  "TL021",
  "Đánh giá SoH dựa trên dung lượng",
  "Tran, Yu và MacNeil · 2026",
  "https://drive.google.com/file/d/12hvWOvgPLw0YJjbpE1pgyGsnVnVr-RrW/view",
  "https://doi.org/10.3390/batteries12090364"
 ],
 [
  "soh",
  "TL022",
  "Nhận biết lão hóa bằng phổ tổng trở và học máy",
  "Zhang và cộng sự",
  "https://drive.google.com/file/d/1eJkGx6oHuww4_O6Ijeagbie9-ltf9zfS/view",
  "https://doi.org/10.1038/s41467-020-15235-7"
 ],
 [
  "nhiet",
  "TL023",
  "Diễn biến thoát nhiệt của pin NMC",
  "Feng và cộng sự · 2018",
  "https://drive.google.com/file/d/1t2kJaoVM9M3aGdJ72fzTjvLgvi42bsht/view",
  "https://doi.org/10.3389/fenrg.2018.00126"
 ],
 [
  "nhiet",
  "TL024",
  "An toàn chức năng của BMS cho bộ pin quy mô lớn",
  "See và cộng sự · 2022",
  "https://drive.google.com/file/d/1EAfbrpjkJrDCKPOhVfc_SpDv9XingPlx/view",
  "https://doi.org/10.1007/s40789-022-00494-0"
 ],
 [
  "ecm",
  "TL025",
  "Tổng quan mạch tương đương trong BMS xe điện",
  "Vázquez và cộng sự · 2026",
  "https://drive.google.com/file/d/1H-Bh3eQgJCc3iNnwuRQuoTpSvOn_2pei/view",
  "https://doi.org/10.3390/wevj17100533"
 ],
 [
  "ecm",
  "TL026",
  "Tham số mạch tương đương của cell mới và đã lão hóa",
  "Ahmed và cộng sự · 2015",
  "https://drive.google.com/file/d/1tCgEGgBxhww22jgHjR2burKgdnmEGdif/view",
  "https://doi.org/10.4271/2015-01-0252"
 ],
 [
  "ecm",
  "TL027",
  "Nhận dạng tham số 2RC bằng HPPC và bình phương tối thiểu",
  "Li và Zhang · 2022",
  "https://drive.google.com/file/d/1S1Nr1raCyIz_BJylsfzdutKlfwBvD2bf/view",
  null
 ],
 [
  "data",
  "TL028",
  "Bộ dữ liệu đặc tính pin công suất cao P42A",
  "Khan và cộng sự · 2025",
  "https://drive.google.com/file/d/1zQfF3HtGgl2__ohq6rnISHUumCPKJ6eG/view",
  "https://doi.org/10.1038/s41597-025-05725-y"
 ],
 [
  "data",
  "TL029",
  "Dữ liệu lão hóa M50T theo hành trình xe điện",
  "Pozzato, Allam và Onori · 2022",
  "https://drive.google.com/file/d/1QS74MHDZ1Q9cnItlncxIBVvCqruRlh1b/view",
  null
 ],
 [
  "pin",
  "TL030",
  "Thông số cell lithium-ion INR21700-P42A",
  "Molicel",
  "https://drive.google.com/file/d/1WrkKjp1lVqBF4QLCnFmddV-L1UZqpl8n/view",
  "https://www.molicel.com/product/inr-21700-p42a/"
 ],
 [
  "pin",
  "TL031",
  "Pin sơ cấp AA Li–FeS₂ · Ngoài phạm vi phân tích",
  "Ansmann · 2024",
  "https://drive.google.com/file/d/1AG3I1ulptIZpVg0e79Y54y7S_gktMwMJ/view",
  null
 ],
 [
  "pin",
  "TL032",
  "Thông số bộ pin 4S1P · 14,8 V, 2,6 Ah",
  "RS PRO",
  "https://drive.google.com/file/d/11gkveB8y12Mi7PFmVlBYevj1QiLDYcOz/view",
  null
 ],
 [
  "soc",
  "DOI",
  "Lọc Kalman mở rộng và ước lượng trạng thái",
  "Plett · 2004",
  "https://doi.org/10.1016/j.jpowsour.2004.02.033"
 ],
 [
  "soh",
  "DOI",
  "Hướng dẫn đọc phổ tổng trở điện hóa",
  "Lazanas và Prodromidis · 2023",
  "https://doi.org/10.1021/acsmeasuresciau.2c00070"
 ],
 [
  "nhiet",
  "DOI",
  "Phát hiện sớm sự cố nhiệt bằng công nghệ chẩn đoán",
  "Torres-Castro và cộng sự · 2024",
  "https://doi.org/10.1149/1945-7111/ad2440"
 ],
 [
  "nhiet",
  "DOI",
  "Cơ chế thoát nhiệt trên xe điện",
  "Feng và cộng sự · 2018",
  "https://doi.org/10.1016/j.ensm.2017.05.013"
 ],
 [
  "data",
  "DOI",
  "Kho dữ liệu gốc của nghiên cứu P42A",
  "Khan và cộng sự · Open Science Framework",
  "https://doi.org/10.17605/OSF.IO/9CEAV"
 ],
 [
  "data",
  "Web",
  "Kho dữ liệu lão hóa M50T",
  "Pozzato, Allam và Onori · Open Science Framework",
  "https://osf.io/qsabn/"
 ],
 [
  "ecm",
  "DOI",
  "Nhận dạng tham số mạch từ dữ liệu miền thời gian",
  "Blyth, Gupta và Hales · 2026",
  "https://doi.org/10.1016/j.mex.2026.103865"
 ],
 [
  "soc",
  "Web",
  "Những bước phát triển của BMS",
  "Thakur và cộng sự · 2026",
  "https://www.researchgate.net/publication/406059983_A_systematic_review_in-Modern_Developments_in_Battery_Management_System"
 ],
 [
  "nhiet",
  "Web",
  "Hiện tượng thoát nhiệt là gì?",
  "UL Research Institutes",
  "https://ul.org/research-updates/what-is-thermal-runaway/"
 ],
 [
  "data",
  "CSV",
  "Chu kỳ giả định 55 phút",
  "3.301 mốc thời gian · Bước 1 giây",
  "data/gia_dinh.csv"
 ],
 [
  "data",
  "CSV",
  "Kiểm tra chéo theo cell",
  "12 cell · 216 dự đoán giữ ngoài",
  "data/kiem_tra_cheo.csv"
 ],
 [
  "data",
  "CSV",
  "Đối chiếu theo cách chia 6/6",
  "6 cell hiệu chỉnh, 6 cell đối chiếu · 108 mẫu",
  "data/doi_chieu_12_cell.csv"
 ],
 [
  "data",
  "CSV",
  "Xung đo và dự đoán trên A10–A12",
  "3 cell · 18 mẫu",
  "data/xung_va_du_doan.csv"
 ]
];
