import type en from './en';

export default {
  'master.saved': 'Master Reset đang có',
  'master.total': 'Tổng số đã làm: {count}',
  'master.need': 'Cứ 50 lần reset được 1 Master Reset. Lần tiếp theo cần tổng cộng {resets} reset, cấp {level}, {zen} zen và không có PK. Bạn trở về cấp 1, nhưng số reset, điểm, vật phẩm, phép, lớp nhân vật và Master Level được giữ nguyên.',
  'master.now': 'Số reset của bạn: {resets} trên {max}',
  'master.do': 'Thực hiện Master Reset',
  'master.sure': 'Bạn chắc chứ? Không thể hoàn tác.',
  'master.price': 'Mỗi tùy chọn tốn 1, 2 hoặc 3 Master Reset tùy sức mạnh vật phẩm, tối đa 3 tùy chọn. May mắn cũng tính là tùy chọn.',
  'master.power': 'Mỗi Master Reset đã làm, dù đã dùng hay chưa, giúp nhân vật mạnh thêm 1% vĩnh viễn về sát thương, máu và khiên, tối đa 50%. Thưởng hiện tại của bạn: {count}%.',
  'master.gate': 'Trong MD Shop, đồ +10 ~ +13 tốt nhất, đồ excellent và cánh cấp 2 chỉ bán bằng xu cho người đã làm từ 1 đến 3 Master Reset.',
  'master.wings': 'Cánh cấp 3 giá {count} Master Reset, tối đa 3 dòng.',
  'master.item': 'Vũ khí, giáp, khiên và cánh là +15, nhẫn và dây chuyền là +4.',
  'master.pick': 'Chọn một món đồ và các dòng của nó',
  'master.luck': 'May mắn',
  'master.claim': 'Đổi với {count}',
  'master.short': 'Bạn chưa đủ Master Reset',
  'master.ok': 'Xong! Món đồ đã ở trong túi của bạn.',
  'master.bag': 'Túi đồ đã đầy. Hãy dọn chỗ rồi thử lại.',
  'master.failed': 'Không thành công. Kiểm tra điều kiện, đóng các cửa sổ khác rồi thử lại.',
} satisfies Partial<Record<keyof typeof en, string>>;
