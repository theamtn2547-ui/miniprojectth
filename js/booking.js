// แก้ไขไฟล์ js/booking.js (เฉพาะบรรทัดบนสุด)
import { db } from './firebase.js';
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  doc,
  query,
  orderBy,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.10.0/firebase-firestore.js";

/* --- Render bookings list (ดึงจาก Firebase) --- */
async function renderBookings() {
  const list = document.getElementById('booking-list');
  if (!list) return;

  list.innerHTML = '<p style="text-align:center;">กำลังโหลดข้อมูล...</p>';

  try {
    // ดึงข้อมูลจาก Collection "cafe_bookings" เรียงตามเวลาล่าสุด
    const q = query(collection(db, "cafe_bookings"), orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      list.innerHTML = `
        <div class="empty-state">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/>
            <rect x="9" y="3" width="6" height="4" rx="1"/>
            <path d="M9 14l2 2 4-4"/>
          </svg>
          <p>ยังไม่มีรายการจองในระบบ</p>
        </div>`;
      return;
    }

    let html = '';
    querySnapshot.forEach((docSnap) => {
      const b = docSnap.data();
      const id = docSnap.id; // ใช้ ID จาก Firebase

      const badgeClass = b.status === 'confirmed' ? 'badge-confirmed'
        : b.status === 'cancelled' ? 'badge-cancelled'
          : 'badge-pending';
      const statusText = b.status === 'confirmed' ? 'ยืนยัน'
        : b.status === 'cancelled' ? 'ยกเลิก'
          : 'รอดำเนินการ';

      const actions = b.status !== 'cancelled' ? `
        <button class="btn btn-sm btn-outline" onclick="confirmBooking('${id}')">✓ ยืนยัน</button>
        <button class="btn btn-sm btn-danger" onclick="openCancelModal('${id}')">✕ ยกเลิก</button>
      ` : '';

      html += `
        <div class="booking-item fade-up visible">
          <div class="booking-info">
            <h4>${escapeHTML(b.name)}</h4>
            <p>📞 ${escapeHTML(b.phone)} &nbsp;|&nbsp; 📅 ${b.date} &nbsp;|&nbsp; ⏰ ${b.time} &nbsp;|&nbsp; 👥 ${b.guests} คน</p>
          </div>
          <div class="booking-actions">
            <span class="badge ${badgeClass}">${statusText}</span>
            ${actions}
          </div>
        </div>`;
    });
    list.innerHTML = html;
  } catch (e) {
    console.error("Error loading bookings: ", e);
    list.innerHTML = '<p>เกิดข้อผิดพลาดในการโหลดข้อมูล</p>';
  }
}

/* --- Add booking (ส่งไป Firebase) --- */
async function addBooking(e) {
  e.preventDefault();
  const form = e.target;
  const name = form.bk_name.value.trim();
  const phone = form.bk_phone.value.trim();
  const date = form.bk_date.value;
  const time = form.bk_time.value;
  const guests = form.bk_guests.value;

  if (!name || !phone || !date || !time || !guests) {
    alert('กรุณากรอกข้อมูลให้ครบ'); // ใช้ alert แทน showToast ชั่วคราวถ้ายังไม่มีฟังก์ชัน
    return;
  }

  try {
    // บันทึกลง Firebase
    await addDoc(collection(db, "cafe_bookings"), {
      name,
      phone,
      date,
      time,
      guests,
      status: 'pending',
      createdAt: serverTimestamp()
    });

    form.reset();
    renderBookings(); // โหลดรายการใหม่
    alert('จองคิวเรียบร้อยแล้ว ☕ ข้อมูลถูกส่งไป Firebase แล้วครับ!');
  } catch (e) {
    console.error("Error adding booking: ", e);
    alert('เกิดข้อผิดพลาดในการส่งข้อมูล');
  }
}

/* --- Confirm & Cancel (Update ใน Firebase) --- */
window.confirmBooking = async function (id) {
  try {
    const docRef = doc(db, "cafe_bookings", id);
    await updateDoc(docRef, { status: 'confirmed' });
    renderBookings();
  } catch (e) { console.error(e); }
};

window.confirmCancel = async function () {
  if (!window.cancelTargetId) return;
  try {
    const docRef = doc(db, "cafe_bookings", window.cancelTargetId);
    await updateDoc(docRef, { status: 'cancelled' });
    renderBookings();
    closeCancelModal();
  } catch (e) { console.error(e); }
};

// ฟังก์ชัน Modal (เรียกใช้ผ่าน Window เพื่อให้ปุ่มใน HTML มองเห็น)
window.openCancelModal = function (id) {
  window.cancelTargetId = id;
  document.getElementById('cancel-modal').classList.add('open');
};
window.closeCancelModal = function () {
  document.getElementById('cancel-modal').classList.remove('open');
};

function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/* --- Init --- */
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('booking-form');
  if (form) {
    form.addEventListener('submit', addBooking);
  }
  renderBookings();
});