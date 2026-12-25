// ใส่เลขรุ่นของการ build ต่อท้ายลิงก์ใบความรู้ เบราว์เซอร์จะโหลดไฟล์ใหม่ทันทีหลังอัปเดต (ไม่ใช้สำเนาเก่าที่จำไว้ 10 นาที)
/* global __BUILD_ID__ */
const BUILD = typeof __BUILD_ID__ !== 'undefined' ? __BUILD_ID__ : '';

export function sheetUrl(src) {
  if (!BUILD || !src || /^https?:/.test(src)) return src;
  const [path, hash] = src.split('#');
  return `${path}${path.includes('?') ? '&' : '?'}v=${BUILD}${hash !== undefined ? `#${hash}` : ''}`;
}
