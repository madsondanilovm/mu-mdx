import type en from './en';

export default {
  'master.saved': 'Master Reset đang có',
  'master.total': 'Tổng số đã làm: {count}',
  'master.need': 'Cần {resets} lần reset, cấp {level}, {zen} zen và không có PK. Số reset, cấp và điểm trở về ban đầu. Đồ, phép thuật, lớp và Master Level vẫn giữ.',
  'master.now': 'Số reset của bạn: {resets} trên {max}',
  'master.do': 'Thực hiện Master Reset',
  'master.sure': 'Bạn chắc chứ? Không thể hoàn tác.',
  'master.price': '1 Master Reset = 1 món đồ tự chọn với 1 dòng, 2 = 2 dòng, 3 = 3 dòng (tối đa). May mắn cũng tính là một dòng.',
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
