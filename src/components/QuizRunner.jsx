import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { quizPassPercent } from '../data/courseData.js';
import { api } from '../services/apiService.js';
import { Icon, AIraBot, GlassCard, Button, Badge, ProgressBar, ProgressRing } from './UIPrimitives.jsx';
import { Celebrate, Feedback, CodeBlock, fmtDuration, scrollToEl, thaiDateTime, shuffle } from './UIHelpers.jsx';

const LETTERS = ["ก", "ข", "ค", "ง"];
// answers that are code or output (no Thai letters) get the code font
const CODE_LIKE = /^[^\u0E00-\u0E7F]+$/;
const LEVEL_TONE = {
  "ความรู้ความเข้าใจ": "",
  "การประยุกต์ใช้": "cyan",
  "การวิเคราะห์": "demo"
};
function QuizRunner({
  unitId,
  questions,
  lessonTitle,
  onGoLesson
}) {
  const {
    progress,
    recordQuiz,
    notify
  } = useApp();
  const attempts = progress[unitId].quizAttempts;
  const [phase, setPhase] = useState("intro");
  const [order, setOrder] = useState([]);
  const [i, setI] = useState(0);
  const [ans, setAns] = useState({});
  const [startAt, setStartAt] = useState(0);
  const [result, setResult] = useState(null);
  const [warn, setWarn] = useState(false);
  const [sending, setSending] = useState(false);
  const [rules, setRules] = useState(null); // กติกาจากเซิร์ฟเวอร์: จำกัดครั้ง/เวลา และครูเปิดอยู่ไหม
  const [starting, setStarting] = useState(false);
  const [left, setLeft] = useState(0); // วินาทีที่เหลือ
  const attemptRef = useRef(null);
  const leavesRef = useRef(0); // ครั้งที่ออกจากหน้าแบบทดสอบ (ย่อจอ สลับแท็บ หรือสลับแอป)
  const deadlineRef = useRef(0);
  const submitRef = useRef(null);
  const topRef = useRef(null);
  const passPct = quizPassPercent(unitId);
  const need = Math.ceil(passPct / 100 * questions.length);
  const best = attempts.reduce((b, a) => !b || a.percent > b.percent ? a : b, null);
  const toTop = () => setTimeout(() => scrollToEl(topRef.current), 30);
  const loadRules = () => api.quizStatus().then(setRules).catch(() => {});
  useEffect(() => { loadRules(); }, []);
  useEffect(() => {
    if (phase !== "run") return;
    let away = false; // blur กับ hidden มักมาคู่กัน นับครั้งเดียวต่อการออกหนึ่งครั้ง
    const leave = () => { if (!away) { away = true; leavesRef.current += 1; } };
    const back = () => { if (document.visibilityState === "visible" && document.hasFocus()) away = false; };
    const onVis = () => (document.hidden ? leave() : back());
    window.addEventListener("blur", leave);
    window.addEventListener("focus", back);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.removeEventListener("blur", leave);
      window.removeEventListener("focus", back);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [phase]);
  const u = rules?.units?.[unitId];
  const maxTries = rules?.maxAttempts || 0;
  const triesLeft = !u || rules.unlimited ? Infinity : Math.max(0, maxTries - u.used);
  const closed = !!u && !u.open && !rules.unlimited;
  const canStart = !closed && triesLeft > 0;
  const start = async () => {
    if (starting) return;
    setStarting(true);
    let r;
    try {
      r = await api.startQuiz(unitId);
    } catch (err) {
      notify({ type: "error", title: "เริ่มทำแบบทดสอบไม่ได้", message: err.message });
      loadRules();
      return;
    } finally {
      setStarting(false);
    }
    attemptRef.current = r.attemptId;
    // นับถอยหลังจากเวลาที่เซิร์ฟเวอร์ให้ ไม่อิงนาฬิกาเครื่อง; เซิร์ฟเวอร์ตรวจเวลาซ้ำตอนส่งอยู่แล้ว
    deadlineRef.current = Date.now() + r.timeLimitSec * 1000;
    leavesRef.current = 0;
    setLeft(r.timeLimitSec);
    setOrder(shuffle(questions).map(q => ({
      ...q,
      opts: shuffle(q.options)
    })));
    setAns({});
    setI(0);
    setStartAt(Date.now());
    setResult(null);
    setWarn(false);
    setPhase("run");
    toTop();
  };
  const unanswered = order.map((q, k) => ans[q.id] ? -1 : k).filter(k => k >= 0);
  const submit = async (timeUp = false) => {
    if (unanswered.length && !timeUp) {
      setWarn(true);
      return;
    }
    if (sending) return; // กันกดซ้ำ: แต่ละครั้งสร้าง attemptId ใหม่ จะได้คะแนนซ้ำในชีต
    setSending(true);
    const durationSec = Math.round((Date.now() - startAt) / 1000);
    const attemptId = attemptRef.current;
    try {
      const r = await api.submitQuiz(unitId, ans, durationSec, attemptId, leavesRef.current);
      const quizRes = {
        correct: r.score,
        total: r.maxScore,
        percent: r.percentage,
        passed: r.passed,
        durationSec,
        attemptId: r.attemptId
      };
      recordQuiz(unitId, quizRes);
      loadRules();
      setResult({
        ...quizRes,
        answers: ans,
        breakdown: r.breakdown
      });
      setPhase("result");
      toTop();
      notify(r.passed ? {
        type: "success",
        bot: "cheer",
        title: `ผ่านแบบทดสอบ! ${r.score}/${r.maxScore} คะแนน`,
        message: "AIra บันทึกคะแนนลงความก้าวหน้าแล้ว"
      } : {
        type: "info",
        title: `ได้ ${r.score}/${r.maxScore} คะแนน`,
        message: `ต้องได้อย่างน้อย ${need} ข้อจึงผ่าน ทบทวนแล้วลองใหม่ได้เลย`
      });
    } catch (err) {
      notify({
        type: "error",
        title: "เกิดข้อผิดพลาดในการส่งข้อสอบ",
        message: err.message || "กรุณาลองใหม่อีกครั้ง"
      });
    } finally {
      setSending(false);
    }
  };
  submitRef.current = submit;
  useEffect(() => {
    if (phase !== "run") return undefined;
    let fired = false;
    const tick = () => {
      const s = Math.max(0, Math.ceil((deadlineRef.current - Date.now()) / 1000));
      setLeft(s);
      if (s === 0 && !fired) {
        fired = true;
        notify({ type: "info", title: "หมดเวลา", message: "ระบบส่งคำตอบที่ทำไว้ให้อัตโนมัติ ข้อที่ยังไม่ตอบนับเป็นผิด" });
        submitRef.current(true);
      }
    };
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [phase]);
  if (phase === "intro") {
    const gap = best ? Math.max(0, need - best.correct) : need;
    const status = closed
      ? "ครูยังไม่เปิดให้ทำแบบทดสอบหน่วยนี้"
      : triesLeft === 0
        ? `ทำครบ ${maxTries} ครั้งแล้ว${best ? ` คะแนนที่นับ ${best.correct}/${best.total}` : ""}`
        : !best
      ? "ยังไม่เคยทำ เริ่มทำได้เลย"
      : best.passed
        ? `ผ่านแล้ว ดีที่สุด ${best.correct}/${best.total} คะแนน`
        : `ดีที่สุด ${best.correct}/${best.total} คะแนน ต้องถูกเพิ่มอีก ${gap} ข้อจึงผ่าน`;
    const steps = [
      ["openBook", "อ่านโจทย์ทีละข้อ", "เลือกคำตอบที่ถูกที่สุดเพียง 1 ตัวเลือก ข้อที่มีโค้ดให้อ่านโค้ดให้ครบก่อนตอบ"],
      ["grid", "ย้อนไปแก้ได้", "กด ข้อก่อนหน้า / ข้อถัดไป หรือกดเลขข้อด้านล่าง เพื่อกลับไปเปลี่ยนคำตอบ"],
      ["check", "ตอบครบแล้วกดส่ง", rules ? `ตอบครบทุกข้อจึงกดส่งได้ มีเวลา ${rules.timeLimitMin} นาที หมดเวลาระบบส่งให้อัตโนมัติ ข้อที่ยังไม่ตอบนับเป็นผิด` : "ต้องตอบครบทุกข้อจึงกด ส่งคำตอบ ได้ ระบบบอกว่าข้อไหนยังไม่ได้ตอบ"],
      ["sparkle", "ดูผลและทบทวน", rules && !rules.unlimited ? `เห็นคะแนน ข้อที่ตอบผิด และหัวข้อที่ควรทบทวน ทำได้ ${maxTries} ครั้ง คะแนนที่นับคือครั้งที่ดีที่สุด` : "เห็นคะแนน ข้อที่ตอบผิด และหัวข้อที่ควรทบทวน คะแนนที่นับคือครั้งที่ดีที่สุด"]
    ];
    return (
      <div className="act qz-intro" ref={topRef}>
        <div className="qz-hero">
          <span className="qz-hero-ic"><Icon name="target" size={30} /></span>
          <div className="qz-hero-t">
            <h3>พร้อมทำแบบทดสอบแล้วหรือยัง</h3>
            <p>แบบทดสอบนี้วัดความเข้าใจเนื้อหาทั้งหน่วย ตอบถูกอย่างน้อย <b>{need} จาก {questions.length} ข้อ</b> ({passPct}%) จึงผ่าน</p>
            <span className={"qz-status" + (best && best.passed && canStart ? " ok" : "")}>
              <Icon name={closed ? "lock" : best && best.passed ? "check" : "clock"} size={16} />{status}
            </span>
          </div>
          <Button className="btn-glow qz-start" icon="play" onClick={start} disabled={!canStart || starting}>
            {starting ? "กำลังเริ่ม…" : attempts.length ? "ทำแบบทดสอบอีกครั้ง" : "เริ่มทำแบบทดสอบ"}
          </Button>
        </div>

        <div className="qz-facts">
          <div><span className="qz-fi"><Icon name="book" size={22} /></span><b>{questions.length} ข้อ</b><small>ปรนัย 4 ตัวเลือก</small></div>
          <div><span className="qz-fi"><Icon name="clock" size={22} /></span><b>{rules ? `${rules.timeLimitMin} นาที` : "–"}</b><small>เวลาทำแบบทดสอบ</small></div>
          <div><span className="qz-fi"><Icon name="check" size={22} /></span><b>{need} ข้อขึ้นไป</b><small>เกณฑ์ผ่าน {passPct}%</small></div>
          <div><span className="qz-fi"><Icon name="refresh" size={22} /></span>
            <b>{triesLeft === Infinity ? `${u ? u.used : attempts.length} ครั้ง` : `เหลือ ${triesLeft} ครั้ง`}</b>
            <small>{triesLeft === Infinity ? (rules?.unlimited ? "ครูทำได้ไม่จำกัด" : "จำนวนครั้งที่ทำแล้ว") : `จากทั้งหมด ${maxTries} ครั้ง`}</small></div>
        </div>

        <div className="qz-howto">
          <h4>วิธีทำแบบทดสอบ</h4>
          <ol>
            {steps.map(([ic, h, t], k) => (
              <li key={h}>
                <span className="qz-step-n">{k + 1}</span>
                <span className="qz-step-ic"><Icon name={ic} size={20} /></span>
                <b>{h}</b>
                <p>{t}</p>
              </li>
            ))}
          </ol>
        </div>

        <QuizHistory attempts={attempts} best={best} />
      </div>
    );
  }
  if (phase === "run") {
    const q = order[i];
    const answeredCount = order.length - unanswered.length;
    const isLast = i === order.length - 1;
    return (
      <div className="act qz-run" ref={topRef}>
        <div className="qz-top">
          <span className="qz-count">ข้อ <b>{i + 1}</b> / {order.length}</span>
          <ProgressBar value={Math.round(answeredCount / order.length * 100)} label="จำนวนข้อที่ตอบแล้ว" />
          <span className="hint qz-answered">ตอบแล้ว {answeredCount}/{order.length}</span>
          <span className={"qz-timer mono" + (left <= 300 ? " low" : "")} role="timer" aria-label="เวลาที่เหลือ">
            <Icon name="clock" size={15} />{String(Math.floor(left / 60)).padStart(2, "0")}:{String(left % 60).padStart(2, "0")}
          </span>
          <Badge tone={LEVEL_TONE[q.level]}>{q.level}</Badge>
        </div>

        <fieldset className="qz-card" key={q.id}>
          <legend className="qz-question">
            <span className="qz-qnum" aria-hidden="true">{i + 1}</span>
            <span>{q.q}</span>
          </legend>
          {q.code && <CodeBlock code={q.code} />}
          <div className="qz-opts">
            {q.opts.map((o, k) => {
              const picked = ans[q.id] === o.id;
              return (
                <button
                  key={o.id}
                  type="button"
                  className="qz-opt"
                  aria-pressed={picked}
                  onClick={() => { setAns(s => ({ ...s, [q.id]: o.id })); setWarn(false); }}
                >
                  <span className="qz-letter">{LETTERS[k]}</span>
                  <span className={"qz-opt-text" + (CODE_LIKE.test(o.text) ? " mono" : "")}>{o.text}</span>
                  {picked && <Icon name="check" size={18} />}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="step-nav">
          <Button variant="ghost" icon="chevL" disabled={i === 0} onClick={() => setI(i - 1)}>ข้อก่อนหน้า</Button>
          {isLast
            ? <Button icon="check" className="btn-glow" disabled={sending} onClick={() => submit()}>{sending ? "กำลังส่ง…" : "ส่งคำตอบ"}</Button>
            : <Button iconRight="chevR" onClick={() => setI(i + 1)}>ข้อถัดไป</Button>}
        </div>

        <nav className="qz-jump" aria-label="ไปยังข้อ">
          <span className="hint">ไปยังข้อ</span>
          <div className="qz-dots">
            {order.map((x, k) => (
              <button
                key={x.id}
                type="button"
                className={ans[x.id] ? "done" : ""}
                aria-current={k === i ? "true" : undefined}
                aria-label={`ข้อ ${k + 1} ${ans[x.id] ? "ตอบแล้ว" : "ยังไม่ตอบ"}`}
                onClick={() => setI(k)}
              >
                {k + 1}
              </button>
            ))}
          </div>
        </nav>

        {warn && unanswered.length > 0 && (
          <div className="form-err" role="alert">
            <Icon name="alert" size={18} />
            <span>
              ยังไม่ได้ตอบ {unanswered.length} ข้อ:{" "}
              {unanswered.map(k => (
                <button key={k} type="button" className="link-btn" onClick={() => { setI(k); setWarn(false); }}>ข้อ {k + 1}</button>
              ))}{" "}
              ตอบให้ครบก่อนส่ง
            </span>
          </div>
        )}
      </div>
    );
  }
  // เว็บไม่มีเฉลย: ถูก/ผิดรายข้อมาจากเซิร์ฟเวอร์ (breakdown)
  const isWrong = q => result.breakdown?.[q.id]?.correct === false;
  const wrongNums = order.map((q, k) => isWrong(q) ? k + 1 : 0).filter(Boolean);
  // หลายบทอาจชี้ไปใบความรู้เดียวกัน: แสดงปุ่มละหนึ่งหัวข้อ
  const reviewTopics = [];
  order.filter(isWrong).forEach(q => {
    const title = lessonTitle(q.lesson);
    if (!reviewTopics.some(t => t.title === title)) reviewTopics.push({ lesson: q.lesson, title });
  });
  const missing = Math.max(need - result.correct, 1);
  return (
    <div className="act" ref={topRef}>
      <div className={"quiz-result qr-hero " + (result.passed ? "pass" : "fail")}>
        <ProgressRing value={result.percent} size={104} stroke={10} label="คะแนนแบบทดสอบ" />
        <div className="qr-hero-main">
          <span className="eyebrow">ผลแบบทดสอบ</span>
          <strong className="qr-score mono">
            {result.correct}<span> / {result.total} คะแนน</span>
          </strong>
          <div className="qr-badges">
            {result.passed
              ? <Badge tone="ok" dot>ผ่านเกณฑ์ {passPct}%</Badge>
              : <Badge tone="demo" dot>ยังไม่ผ่าน ต้องได้ {need} ข้อขึ้นไป</Badge>}
            <Badge><Icon name="clock" size={12} />ใช้เวลา {fmtDuration(result.durationSec)} นาที</Badge>
          </div>
        </div>
      </div>

      <div className={"qr-aira " + (result.passed ? "pass" : "fail")} role="status">
        <div className="qr-aira-bot">
          <AIraBot mood={result.passed ? "cheer" : "think"} float={false} title="" />
        </div>
        <div className="qr-bubble">
          <span className="qr-bubble-name">พี่ AIra</span>
          {result.passed ? (
            <>
              <strong>ยินดีด้วยนะ! ได้ {result.correct}/{result.total} คะแนน</strong>
              <p>เธอเข้าใจเนื้อหาหน่วยนี้ดีมาก พี่ภูมิใจในตัวเธอนะ</p>
            </>
          ) : (
            <>
              <strong>ได้ {result.correct}/{result.total} คะแนน พี่เป็นกำลังใจให้นะ</strong>
              <p>อีกแค่ {missing} คะแนนก็ผ่านแล้ว ลองทบทวนหัวข้อด้านล่าง แล้วกลับมาทำใหม่ได้เลย</p>
            </>
          )}
          {wrongNums.length > 0 && (
            <div className="qr-wrong">
              <span>ข้อที่ตอบผิด</span>
              <ul className="qr-chips" aria-label="ข้อที่ตอบผิด">
                {wrongNums.map(n => <li key={n}>ข้อ {n}</li>)}
              </ul>
            </div>
          )}
        </div>
      </div>

      {reviewTopics.length > 0 && (
        <div className="qr-review">
          <div className="qr-review-head">
            <Icon name="book" size={18} />
            <strong>หัวข้อที่ควรทบทวน</strong>
          </div>
          <div className="qr-review-list">
            {reviewTopics.map(t => (
              <button key={t.lesson} type="button" className="qr-review-item" onClick={() => onGoLesson(t.lesson)}>
                <span>{t.title}</span>
                <Icon name="chevR" size={16} />
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="step-nav">
        <Button className="btn-glow" icon="refresh" onClick={start} disabled={!canStart || starting}>
          {triesLeft === Infinity ? "ทำแบบทดสอบใหม่" : triesLeft > 0 ? `ทำแบบทดสอบใหม่ (เหลือ ${triesLeft} ครั้ง)` : "ทำครบจำนวนครั้งแล้ว"}
        </Button>
        <Button variant="ghost" icon="clock" onClick={() => { setPhase("intro"); toTop(); }}>ดูประวัติการทำแบบทดสอบ</Button>
      </div>
    </div>
  );
}
function QuizHistory({
  attempts,
  best
}) {
  if (!attempts.length) return (
    <div className="qz-hist qz-hist-empty">
      <Icon name="clock" size={22} />
      <span><b>ยังไม่มีประวัติการทำแบบทดสอบ</b> เมื่อทำเสร็จ คะแนน เวลาที่ใช้ และผลผ่านหรือไม่ผ่านของแต่ละครั้งจะแสดงที่นี่</span>
    </div>
  );
  const rows = attempts.map((a, k) => ({ ...a, n: k + 1 })).reverse();
  return (
    <div className="qz-hist">
      <div className="qz-hist-h">
        <h4>ประวัติการทำแบบทดสอบ</h4>
        {best && <Badge tone="ok" dot>ดีที่สุด {best.correct}/{best.total} ({best.percent}%)</Badge>}
      </div>
      <p className="qz-hist-note">เรียงจากครั้งล่าสุด แถวที่มีดาวคือคะแนนดีที่สุด</p>
      <div className="table-wrap">
        <table className="hist qz-hist-t">
          <thead><tr><th>ครั้งที่</th><th>วันเวลา</th><th>คะแนน</th><th>ร้อยละ</th><th>เวลาที่ใช้</th><th>ผล</th></tr></thead>
          <tbody>
            {rows.map(a => (
              <tr key={a.at + a.n} className={best && a.at === best.at ? "best" : ""}>
                <td>{a.n}{best && a.at === best.at && <span className="qz-star" title="คะแนนดีที่สุด">★</span>}</td>
                <td>{thaiDateTime(a.at)}</td>
                <td><b>{a.correct}</b>/{a.total}</td>
                <td>{a.percent}%</td>
                <td>{a.durationSec !== undefined ? fmtDuration(a.durationSec) : "–"}</td>
                <td><span className={"qz-pill " + (a.passed ? "ok" : "no")}>{a.passed ? "ผ่าน" : "ยังไม่ผ่าน"}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}


export {
  QuizRunner,
  QuizHistory
};
