// Authentication and API service adapter for KruNok AI Academy
import { COURSE, KEYS, LEGACY_KEYS, API_CONFIG } from '../data/courseData.js';
import { storage } from './storageService.js';

export function isValidUser(u) {
  if (!u || typeof u.displayName !== 'string' || u.displayName.trim().length < 2) {
    return false;
  }
  // User role can be STUDENT, TEACHER, or ADMIN
  const role = u.role || (u.mode === 'demo' ? 'STUDENT' : 'STUDENT');
  if (role === 'TEACHER' || role === 'ADMIN') {
    return true;
  }
  // Students must belong to one of the course classrooms
  return COURSE.classrooms.includes(u.classroom);
}

export const demoAuth = {
  async getUser() {
    LEGACY_KEYS.forEach(k => storage.remove(k));
    const u = storage.get(KEYS.user, null);
    return isValidUser(u) ? u : null;
  },
  async signIn({ displayName, classroom, role = 'STUDENT' }) {
    const user = {
      id: 'demo-' + Math.random().toString(36).slice(2, 9),
      userId: 'USR-DEMO-' + Math.random().toString(36).slice(2, 7),
      displayName: displayName.trim(),
      email: `${displayName.trim().toLowerCase().replace(/\s+/g, '')}@student.pcccr.ac.th`,
      classroom,
      role: role.toUpperCase(),
      status: 'ACTIVE',
      mode: 'demo',
      joinedAt: new Date().toISOString(),
      signedIn: true
    };
    if (!storage.set(KEYS.user, user)) throw new Error('STORAGE_BLOCKED');
    return user;
  },
  async signOut(user) {
    const next = {
      ...user,
      signedIn: false
    };
    storage.set(KEYS.user, next);
    return next;
  }
};

export const sheetsAuth = {
  async getUser() {
    LEGACY_KEYS.forEach(k => storage.remove(k));
    const u = storage.get(KEYS.user, null);
    if (!isValidUser(u)) return null;
    // ผู้ใช้ที่ login ก่อนมี session token ต้องเข้าระบบใหม่หนึ่งครั้ง
    if (!u.sessionToken) return null;
    if (u) {
      const cleanName = u.name ? u.name.trim() : (u.displayName || '').replace(/^(นาย|นางสาว|นาง|เด็กชาย|เด็กหญิง|ด\.ช\.|ด\.ญ\.|ครู)\s*/, '').split(/\s+/)[0];
      if (cleanName && u.displayName !== cleanName) {
        u.displayName = cleanName;
        storage.set(KEYS.user, u);
      }
    }
    return u;
  },

  async signIn({ username, password }) {
    const uClean = String(username || '').trim();
    const pClean = String(password || '').trim();

    if (!uClean || !pClean) {
      throw new Error('กรุณากรอกรหัสประจำตัว (Username) และรหัสผ่าน (Password)');
    }
    if (!API_CONFIG.gasEndpoint) {
      throw new Error('ยังไม่ได้กำหนด GAS Web App URL');
    }

    // ตรวจรหัสผ่านที่เซิร์ฟเวอร์เท่านั้น — ห้ามดึงชีต Users มาเทียบในเบราว์เซอร์
    let data = null;
    try {
      const res = await fetch(API_CONFIG.gasEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'login', username: uClean, password: pClean })
      });
      data = res.ok ? JSON.parse(await res.text()) : null;
    } catch (e) {
      data = null;
    }
    if (!data) {
      throw new Error('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้ง');
    }
    if (!data.success || !data.user || !data.user.sessionToken) {
      throw new Error(data.error || 'เข้าสู่ระบบไม่สำเร็จ');
    }

    const loggedUser = { ...data.user, signedIn: true };
    if (!storage.set(KEYS.user, loggedUser)) {
      throw new Error('STORAGE_BLOCKED');
    }
    return loggedUser;
  },

  async signOut(user) {
    const next = {
      ...user,
      signedIn: false
    };
    storage.set(KEYS.user, next);
    return next;
  }
};

export const AUTH_ADAPTERS = {
  sheets: sheetsAuth,
  demo: demoAuth
};

export const auth = AUTH_ADAPTERS[API_CONFIG.authProvider] || sheetsAuth;

export const api = {
  isDemo: () => API_CONFIG.dataMode === 'demo' || !API_CONFIG.gasEndpoint,

  gasBody(action, payload = {}) {
    const user = storage.get(KEYS.user, null);
    return JSON.stringify({
      action,
      sessionToken: user?.sessionToken || undefined,
      idToken: user?.idToken || (user?.mode === 'demo' ? `DEMO_MOCK_TOKEN:${user.id}:${user.email || 'demo@pcccr.ac.th'}:${user.displayName}` : ''),
      ...payload
    });
  },

  async callGas(action, payload = {}) {
    if (!API_CONFIG.gasEndpoint) {
      throw new Error('ยังไม่ได้กำหนด GAS Web App URL');
    }
    const user = storage.get(KEYS.user, null);
    const res = await fetch(API_CONFIG.gasEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      },
      body: api.gasBody(action, payload)
    });

    if (!res.ok) {
      throw new Error(`Google Apps Script Server Error: ${res.statusText}`);
    }
    const data = await res.json();
    if (data && data.error === 'SESSION_EXPIRED') {
      // ให้รีเฟรชครั้งหน้าพาไปหน้า login; ความก้าวหน้ายังอยู่ใน localStorage
      if (user) storage.set(KEYS.user, { ...user, signedIn: false });
      throw new Error('หมดเวลาการเข้าสู่ระบบ กรุณาออกจากระบบแล้วเข้าสู่ระบบใหม่');
    }
    return data;
  },

  async loadProgress() {
    return storage.get(KEYS.progress, null);
  },

  async saveProgress(p) {
    return storage.set(KEYS.progress, p);
  },

  async clearProgress() {
    storage.remove(KEYS.progress);
  },

  /** ส่งความก้าวหน้าทั้งก้อนไปรวมกับข้อมูลบนเซิร์ฟเวอร์ แล้วคืนก้อนที่รวมแล้ว (null ในโหมด demo) */
  async syncProgress(progress, overallPercent) {
    if (api.isDemo()) return null;
    const resp = await api.callGas('progress/sync', { progress, overallPercent });
    if (!resp || !resp.success) throw new Error(resp?.error || 'ซิงก์ความก้าวหน้าไม่สำเร็จ');
    return resp.progress;
  },

  /** ส่งความก้าวหน้าที่ค้างแบบไม่รอคำตอบ (ใช้ตอนออกจากระบบ) เบราว์เซอร์ส่งให้แม้เปลี่ยนหน้าไปแล้ว */
  sendProgressInBackground(progress, overallPercent) {
    if (api.isDemo()) return;
    const body = api.gasBody('progress/sync', { progress, overallPercent });
    const blob = new Blob([body], { type: 'text/plain;charset=utf-8' });
    if (navigator.sendBeacon && navigator.sendBeacon(API_CONFIG.gasEndpoint, blob)) return;
    fetch(API_CONFIG.gasEndpoint, { method: 'POST', body, keepalive: true, mode: 'no-cors' }).catch(() => {});
  },

  /**
   * ส่งและตรวจข้อสอบ (Server-Side Quiz Grading)
   * เมื่ออยู่ในโหมด Production: ส่งไปยัง Google Apps Script ให้ตรวจคะแนนที่เซิร์ฟเวอร์
   * เมื่ออยู่ในโหมด Demo: จำลองการตรวจฝั่งไคลเอนต์ด้วยรูปแบบผลลัพธ์เดียวกัน
   */
  async submitQuiz(unitId, answers, durationSeconds, attemptId, leaveCount = 0) {
    if (!api.isDemo()) {
      const resp = await api.callGas('quiz/submit', {
        unitId,
        answers,
        durationSeconds,
        attemptId,
        leaveCount
      });
      if (!resp || !resp.success) {
        throw new Error(api.quizError(resp, 'บันทึกคะแนนข้อสอบไม่สำเร็จ'));
      }
      return resp.result;
    }

    // เว็บไม่มีเฉลยแล้ว (กันทุจริต) จึงตรวจคะแนนได้เฉพาะที่เซิร์ฟเวอร์
    throw new Error('โหมดสาธิตตรวจคะแนนแบบทดสอบไม่ได้ ต้องเชื่อมต่อเซิร์ฟเวอร์');
  },

  /** ข้อความ error ของแบบทดสอบให้อ่านเข้าใจ: ตัดรหัสนำหน้า และบอกเมื่อ Apps Script ยังเป็นฉบับเก่า */
  quizError(r, fallback) {
    const e = String(r?.error || fallback);
    if (/Unknown API action: quiz\//.test(e)) return 'เซิร์ฟเวอร์ (Apps Script) ยังเป็น Code.gs ฉบับเก่า ครูต้องวาง Code.gs และ QuizKeys ใหม่แล้ว Deploy เป็น New version ก่อน';
    return e.replace(/^QUIZ_[A-Z_]+: /, '');
  },

  /** กติกาแบบทดสอบ: เปิดอยู่ไหม ใช้ไปกี่ครั้ง จำกัดกี่ครั้ง/กี่นาที (null ในโหมดสาธิต) */
  async quizStatus() {
    if (api.isDemo()) return null;
    const r = await api.callGas('quiz/status', {});
    if (!r || !r.success) throw new Error(api.quizError(r, 'โหลดสถานะแบบทดสอบไม่สำเร็จ'));
    return r;
  },

  /** เริ่มทำแบบทดสอบ: เซิร์ฟเวอร์จดเวลาเริ่มและออกรหัสการทำครั้งนี้ */
  async startQuiz(unitId) {
    if (api.isDemo()) throw new Error('โหมดสาธิตทำแบบทดสอบไม่ได้ ต้องเชื่อมต่อเซิร์ฟเวอร์');
    const r = await api.callGas('quiz/start', { unitId });
    if (!r || !r.success) throw new Error(api.quizError(r, 'เริ่มทำแบบทดสอบไม่สำเร็จ'));
    return r;
  },

  /** ครูเปิด/ปิดแบบทดสอบรายหน่วย คืนสถานะใหม่ */
  async setQuizOpen(unitId, open) {
    const r = await api.callGas('quiz/setOpen', { unitId, open });
    if (!r || !r.success) throw new Error(api.quizError(r, 'เปลี่ยนสถานะแบบทดสอบไม่สำเร็จ'));
    return r;
  },

  /**
   * บันทึกคะแนนกิจกรรม Lab
   */
  async saveActivity(unitId, actId, score, max) {
    if (!api.isDemo()) {
      return api.callGas('activity/submit', { unitId, actId, score, max });
    }
    return { success: true };
  },

  /**
   * คะแนนรายหน่วยของนักเรียนทุกห้อง สำหรับหน้า Leaderboard
   * โหมดสาธิตคืน null ให้หน้าใช้ข้อมูลจำลองแทน
   */
  async getLeaderboard(unitId) {
    if (api.isDemo()) return null;
    return api.callGas('leaderboard/get', { unitId });
  },

  /** สถิติการเข้าเรียนของนักเรียนทั้งหมด (ไม่ระบุตัวตน) โหมดสาธิตคืน null */
  async getVisitSummary() {
    if (api.isDemo()) return null;
    return api.callGas('visits/summary', {});
  },

  /**
   * ข้อมูลแดชบอร์ดครู: นักเรียนทุกคน (Users) + ความก้าวหน้า + ประวัติสอบ + ผลประเมินโครงงาน
   * โหมดสาธิตคืน null ให้หน้าใช้ข้อมูลจำลองแทน
   */
  async getTeacherOverview() {
    if (api.isDemo()) return null;
    return api.callGas('teacher/overview', {});
  },

  /**
   * ครูประเมินโครงงานและให้ข้อเสนอแนะ
   */
  async assessStudentProject(assessmentData) {
    if (!api.isDemo()) {
      return api.callGas('teacher/assessProject', assessmentData);
    }
    return { success: true, assessmentId: 'ASM-DEMO-' + Date.now() };
  }
};
